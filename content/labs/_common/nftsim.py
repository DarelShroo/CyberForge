#!/usr/bin/env python3
"""Evaluador del ruleset nftables del laboratorio «Cortafuegos de la DMZ» (BRS06).

Dentro de un único contenedor no se puede generar tráfico ENTRANTE real desde
otras redes (todo lo local llega por «lo»), ni saber si un SYN saliente se
descarta (el núcleo lo reintenta en silencio). Por eso las comprobaciones
recorren el ruleset ACTIVO (nft -j list ruleset) con paquetes de prueba, igual
que lo haría el núcleo:

  * cadenas base de las familias ip e inet enganchadas a input/output, de tipo
    filter, por orden de prioridad (accept sigue a la siguiente cadena base;
    drop/reject terminan);
  * reglas en orden, con jump/goto/return, conjuntos anónimos y con nombre
    (prefijos, rangos, concatenaciones), mapas de veredictos, ct state,
    iif/oif, l4proto, puertos, tipos ICMP y flags TCP;
  * política de la cadena cuando ninguna regla decide.

Lo que no sabe interpretar (p. ej. reglas «xt» de iptables) no se adivina:
se informa al alumno. Las comprobaciones confirman además con tráfico UDP
real (un drop en output devuelve EPERM) que la simulación coincide con el
núcleo.

Uso como módulo: load_ruleset(), Packet, evaluate().
"""
import ipaddress
import json
import socket
import subprocess

HOOK_FAMILIES = ("ip", "inet")


class Unsupported(Exception):
    """Expresión del ruleset que el evaluador no interpreta."""


# ---------------------------------------------------------------- paquetes
class Packet:
    def __init__(self, hook, saddr, daddr, proto, dport=None, sport=None,
                 state="new", iif=None, oif=None, icmp_type=None, flags=None):
        self.hook = hook                      # input | output
        self.saddr = ipaddress.ip_address(saddr)
        self.daddr = ipaddress.ip_address(daddr)
        self.proto = proto                    # tcp | udp | icmp
        self.dport, self.sport = dport, sport
        if self.sport is None and proto in ("tcp", "udp"):
            self.sport = 40000 if hook == "output" else 51515
        self.state = state                    # new | established | related | invalid
        self.iif = iif if iif is not None else ("eth0" if hook == "input" else "")
        self.oif = oif if oif is not None else ("eth0" if hook == "output" else "")
        self.icmp_type = icmp_type
        if flags is None and proto == "tcp":
            flags = {"syn"} if state == "new" else {"ack"}
        self.flags = set(flags or ())

    def describe(self):
        if self.proto == "icmp":
            what = f"icmp {self.icmp_type}"
        else:
            what = f"{self.proto}/{self.dport}"
        return f"{self.saddr} → {self.daddr} {what} ({self.state})"


# ------------------------------------------------------------ valores
ICMP_TYPES = {
    "echo-reply": 0, "destination-unreachable": 3, "source-quench": 4, "redirect": 5,
    "echo-request": 8, "router-advertisement": 9, "router-solicitation": 10,
    "time-exceeded": 11, "parameter-problem": 12, "timestamp-request": 13,
    "timestamp-reply": 14, "info-request": 15, "info-reply": 16,
    "address-mask-request": 17, "address-mask-reply": 18,
}
L4 = {"icmp": 1, "tcp": 6, "udp": 17, "ipv6-icmp": 58, "icmpv6": 58}


def to_port(v):
    if isinstance(v, int):
        return v
    if isinstance(v, str):
        if v.isdigit():
            return int(v)
        try:
            return socket.getservbyname(v)
        except OSError:
            raise Unsupported(f"servicio desconocido «{v}»")
    raise Unsupported(f"valor de puerto no reconocido: {v!r}")


def to_l4(v):
    if isinstance(v, int):
        return v
    if isinstance(v, str) and v in L4:
        return L4[v]
    raise Unsupported(f"protocolo no reconocido: {v!r}")


class Ctx:
    def __init__(self, ruleset):
        self.rs = ruleset

    # Un "valor" del lado derecho puede ser escalar, prefijo, rango, conjunto
    # anónimo, referencia a conjunto con nombre o concatenación.
    def contains(self, right, value, kind):
        """¿Pertenece value al lado derecho? kind: ip | port | l4 | icmp | str"""
        if isinstance(right, str) and right.startswith("@"):
            return any(self.contains(e, value, kind) for e in self.rs.set_elems(right[1:]))
        if isinstance(right, dict):
            if "set" in right:
                elems = right["set"]
                elems = elems if isinstance(elems, list) else [elems]
                return any(self.contains(e, value, kind) for e in elems)
            if "elem" in right:
                return self.contains(right["elem"].get("val"), value, kind)
            if "prefix" in right:
                if kind != "ip":
                    raise Unsupported("prefijo aplicado a algo que no es una dirección")
                net = ipaddress.ip_network(f"{right['prefix']['addr']}/{right['prefix']['len']}", strict=False)
                return value.version == net.version and value in net
            if "range" in right:
                lo, hi = right["range"]
                return self.norm(lo, kind) <= value <= self.norm(hi, kind)
            if "concat" in right:
                if not isinstance(value, tuple):
                    return False
                parts = right["concat"]
                return len(parts) == len(value) and all(
                    self.contains(p, v, k) for p, (v, k) in zip(parts, value))
            raise Unsupported(f"valor no reconocido: {json.dumps(right)}")
        if isinstance(right, list):
            return any(self.contains(e, value, kind) for e in right)
        try:
            return self.norm(right, kind) == value
        except (ValueError, TypeError):
            return False

    @staticmethod
    def norm(v, kind):
        if kind == "ip":
            return ipaddress.ip_address(v)
        if kind == "port":
            return to_port(v)
        if kind == "l4":
            return to_l4(v)
        if kind == "icmp":
            return ICMP_TYPES[v] if isinstance(v, str) else int(v)
        return v


# -------------------------------------------------------------- ruleset
class Ruleset:
    def __init__(self, data):
        self.tables, self.chains, self.rules, self.sets = set(), {}, {}, {}
        for obj in data.get("nftables", []):
            if "chain" in obj:
                c = obj["chain"]
                key = (c["family"], c["table"], c["name"])
                self.chains[key] = c
                self.rules.setdefault(key, [])
            elif "rule" in obj:
                r = obj["rule"]
                self.rules.setdefault((r["family"], r["table"], r["chain"]), []).append(r["expr"])
            elif "set" in obj or "map" in obj:
                s = obj.get("set") or obj.get("map")
                self.sets[(s["family"], s["table"], s["name"])] = s
        self.current_table = None

    def set_elems(self, name):
        fam, table = self.current_table
        s = self.sets.get((fam, table, name))
        if s is None:
            raise Unsupported(f"conjunto @{name} inexistente")
        elems = s.get("elem", [])
        return elems if isinstance(elems, list) else [elems]

    def map_lookup(self, name, value, kind, ctx):
        fam, table = self.current_table
        m = self.sets.get((fam, table, name))
        if m is None:
            raise Unsupported(f"mapa @{name} inexistente")
        for k, v in m.get("elem", []):
            if ctx.contains(k, value, kind):
                return v
        return None

    def base_chains(self, hook):
        out = []
        for key, c in self.chains.items():
            if c.get("hook") == hook and c["family"] in HOOK_FAMILIES and c.get("type", "filter") == "filter":
                prio = c.get("prio", 0)
                out.append((prio if isinstance(prio, int) else 0, key))
        return [k for _, k in sorted(out)]

    def named_sets(self):
        return self.sets


def load_ruleset(path=None):
    if path:
        data = json.load(open(path))
    else:
        out = subprocess.run(["nft", "-j", "list", "ruleset"], capture_output=True, text=True, check=True).stdout
        data = json.loads(out or '{"nftables": []}')
    return Ruleset(data)


# ------------------------------------------------------------ expresiones
def resolve(left, pkt, rs, ctx):
    """Devuelve (valor, tipo) del campo, o None si el paquete no lo tiene
    (dependencia de protocolo no cumplida: la regla no casa)."""
    if "payload" in left:
        p = left["payload"]
        proto, field = p.get("protocol"), p.get("field")
        if proto == "ip":
            if field == "saddr":
                return pkt.saddr, "ip"
            if field == "daddr":
                return pkt.daddr, "ip"
            if field == "protocol":
                return L4[pkt.proto], "l4"
        if proto == "ip6":
            return None
        if proto in ("tcp", "udp", "th"):
            if proto != "th" and pkt.proto != proto:
                return None
            if proto == "th" and pkt.proto not in ("tcp", "udp"):
                return None
            if field == "dport":
                return pkt.dport, "port"
            if field == "sport":
                return pkt.sport, "port"
            if field == "flags" and pkt.proto == "tcp":
                return frozenset(pkt.flags), "flags"
        if proto == "icmp":
            if pkt.proto != "icmp":
                return None
            if field == "type":
                return ICMP_TYPES[pkt.icmp_type], "icmp"
            if field == "code":
                return 0, "int"
        if proto in ("icmpv6", "ip6"):
            return None
        raise Unsupported(f"campo «{proto} {field}»")
    if "meta" in left:
        key = left["meta"]["key"]
        if key in ("iif", "iifname"):
            return pkt.iif, "str"
        if key in ("oif", "oifname"):
            return pkt.oif, "str"
        if key == "l4proto":
            return L4[pkt.proto], "l4"
        if key == "nfproto":
            return "ipv4", "str"
        if key == "protocol":
            return "ip", "str"
        if key in ("mark", "pkttype"):
            return (0, "int") if key == "mark" else ("unicast", "str")
        raise Unsupported(f"«meta {key}»")
    if "ct" in left:
        key = left["ct"]["key"]
        if key == "state":
            return pkt.state, "ctstate"
        if key == "direction":
            return ("reply" if pkt.state == "established" else "original"), "str"
        raise Unsupported(f"«ct {key}»")
    if "concat" in left:
        vals = []
        for part in left["concat"]:
            r = resolve(part, pkt, rs, ctx)
            if r is None:
                return None
            vals.append(r)
        return tuple(vals), "concat"
    if "&" in left:
        inner, mask = left["&"]
        r = resolve(inner, pkt, rs, ctx)
        if r is None:
            return None
        if r[1] != "flags":
            raise Unsupported("operación & sobre un campo que no son flags TCP")
        mask = set(mask if isinstance(mask, list) else [mask])
        return frozenset(r[0] & mask), "flags"
    raise Unsupported(f"expresión {json.dumps(left)}")


def compare(op, value, kind, right, ctx):
    if kind == "ctstate":
        states = set(right if isinstance(right, list) else [right])
        hit = value in states
        return (not hit) if op == "!=" else hit
    if kind == "flags":
        want = right if isinstance(right, list) else [right]
        want = set() if want == [0] else set(want)
        if op == "in":          # «tcp flags syn»: el bit está activo
            return bool(value & want)
        return (value == want) if op == "==" else (value != want)
    if kind == "str":
        names = right if isinstance(right, list) else (right.get("set") if isinstance(right, dict) and "set" in right else [right])
        def eq(n):
            n = str(n)
            return value.startswith(n[:-1]) if n.endswith("*") else value == n
        hit = any(eq(n) for n in names)
        return (not hit) if op == "!=" else hit
    if kind == "concat":
        hit = ctx.contains(right, value, "concat") if not (isinstance(right, dict) and "concat" in right) \
            else ctx.contains(right, value, "concat")
        return (not hit) if op == "!=" else hit
    if kind == "int":
        hit = ctx.contains(right, value, "int")
        return (not hit) if op == "!=" else hit
    hit = ctx.contains(right, value, kind)
    if op in ("==", "in"):
        return hit
    if op == "!=":
        return not hit
    if op in ("<", ">", "<=", ">="):
        v2 = Ctx.norm(right, kind)
        return {"<": value < v2, ">": value > v2, "<=": value <= v2, ">=": value >= v2}[op]
    raise Unsupported(f"operador «{op}»")


IGNORED = {"counter", "log", "limit", "comment", "quota", "mangle", "notrack", "set", "ct count", "meter", "flow"}


def run_chain(rs, key, pkt, ctx, depth=0):
    """Devuelve ('accept'|'drop'|'reject'|'return'|None, motivo)."""
    if depth > 16:
        raise Unsupported("demasiados saltos anidados entre cadenas")
    fam, table, _ = key
    for expr in rs.rules.get(key, []):
        rs.current_table = (fam, table)
        matched = True
        for st in expr:
            name = next(iter(st))
            body = st[name]
            if name == "match":
                r = resolve(body["left"], pkt, rs, ctx)
                if r is None or not compare(body["op"], r[0], r[1], body["right"], ctx):
                    matched = False
                    break
                continue
            if name in ("accept", "drop", "reject", "return"):
                return name, f"regla de la cadena {table}/{key[2]}"
            if name in ("jump", "goto"):
                target = (fam, table, body["target"])
                if target not in rs.chains:
                    raise Unsupported(f"salto a una cadena inexistente ({body['target']})")
                v, why = run_chain(rs, target, pkt, ctx, depth + 1)
                rs.current_table = (fam, table)
                if v in ("accept", "drop", "reject"):
                    return v, why
                if name == "goto":
                    return "return", why
                continue
            if name == "vmap":
                r = resolve(body["key"], pkt, rs, ctx)
                if r is None:
                    matched = False
                    break
                data = body["data"]
                verdict = None
                if isinstance(data, str) and data.startswith("@"):
                    verdict = rs.map_lookup(data[1:], r[0], r[1], ctx)
                else:
                    for k, v in data.get("set", []):
                        if ctx.contains(k, r[0], r[1]):
                            verdict = v
                            break
                if verdict is None:
                    matched = False
                    break
                vname = next(iter(verdict))
                if vname in ("accept", "drop", "reject", "return"):
                    return vname, f"mapa de veredictos en {table}/{key[2]}"
                if vname in ("jump", "goto"):
                    target = (fam, table, verdict[vname]["target"])
                    v, why = run_chain(rs, target, pkt, ctx, depth + 1)
                    rs.current_table = (fam, table)
                    if v in ("accept", "drop", "reject"):
                        return v, why
                    if vname == "goto":
                        return "return", why
                    continue
                raise Unsupported(f"veredicto «{vname}» en un mapa")
            if name in IGNORED:
                continue
            if name == "xt":
                raise Unsupported("reglas creadas con iptables (extensiones «xt»): escribe el cortafuegos con nft")
            raise Unsupported(f"sentencia «{name}»")
        if not matched:
            continue
    return None, None


def evaluate(rs, pkt):
    """Veredicto final ('accept' | 'drop' | 'reject') y la cadena que decide."""
    ctx = Ctx(rs)
    for key in rs.base_chains(pkt.hook):
        if pkt.hook == "input" and key[0] == "ip" and pkt.saddr.version != 4:
            continue
        v, why = run_chain(rs, key, pkt, ctx)
        if v in ("drop", "reject"):
            return v, why
        if v == "accept":
            continue
        policy = rs.chains[key].get("policy", "accept")
        if policy == "drop":
            return "drop", f"política drop de {key[1]}/{key[2]}"
    return "accept", "aceptado"


if __name__ == "__main__":
    import sys
    rs = load_ruleset(sys.argv[1] if len(sys.argv) > 1 else None)
    for hook in ("input", "output"):
        print(hook, rs.base_chains(hook))
