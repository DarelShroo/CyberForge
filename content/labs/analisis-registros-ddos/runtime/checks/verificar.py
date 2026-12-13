#!/usr/bin/env python3
"""Comprobaciones del laboratorio «Incidentes del SOC» (BRS07).

  python3 verificar.py <actividad>

Compara el informe del alumno (/root/informe/*.txt) con la verdad del
escenario (escenario.py) y, para la contramedida, recorre el ruleset nftables
ACTIVO con el evaluador del laboratorio de cortafuegos (nftsim). Imprime el
detalle; la última línea es el mensaje para el alumno. Sale con 0 si la
actividad es correcta.
"""
import ipaddress
import re
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, "/labs/analisis-registros-ddos/runtime")
sys.path.insert(0, "/labs/_common")
import escenario as E  # noqa: E402

INFORME = Path("/root/informe")


class Falla(Exception):
    pass


def lineas(nombre):
    f = INFORME / nombre
    if not f.is_file():
        raise Falla(f"No existe {f}. Crea la carpeta (mkdir -p {INFORME}) y guarda ahí el resultado.")
    out = [l.strip() for l in f.read_text(errors="replace").splitlines()]
    out = [l for l in out if l and not l.startswith("#")]
    if not out:
        raise Falla(f"{f} está vacío.")
    print(f"{f}: {len(out)} línea(s)")
    return out


def lista(xs, n=6):
    xs = sorted(xs)
    return ", ".join(xs[:n]) + (f" y {len(xs) - n} más" if len(xs) > n else "")


def ips_unicas():
    vistas, repetidas = set(), set()
    for i, l in enumerate(lineas("ips-unicas.txt"), 1):
        try:
            ip = str(ipaddress.ip_address(l))
        except ValueError:
            raise Falla(f"La línea {i} («{l[:40]}») no es solo una dirección IP: deja una IP por línea, sin puerto ni otros campos "
                        "(en la salida de tcpdump, el puerto es el quinto número: 198.51.100.81.2203).")
        (repetidas if ip in vistas else vistas).add(ip)
    if repetidas:
        raise Falla(f"Hay IP repetidas ({lista(repetidas, 3)}): el listado debe ser de IP únicas (sort -u).")
    propias = {ip for ip in vistas if ipaddress.ip_address(ip) in E.RED_PROPIA}
    if propias:
        raise Falla(f"El listado incluye {lista(propias, 3)}, de nuestra red 192.0.2.0/24 (el propio servidor, el DNS o el NTP "
                    "corporativos): no son atacantes. Quédate con los ORÍGENES del tráfico UDP que llega al servidor.")
    web = vistas & set(E.CLIENTES)
    if web:
        raise Falla(f"El listado incluye {lista(web, 3)}, que solo aparece en conexiones TCP al 443 (clientes de la web): "
                    "el ataque es por UDP.")
    falta = set(E.DDOS) - vistas
    sobra = vistas - set(E.DDOS)
    if sobra:
        raise Falla(f"Estas IP no envían UDP al servidor en la captura: {lista(sobra, 3)}.")
    if falta:
        raise Falla(f"Faltan {len(falta)} IP de origen del tráfico UDP (por ejemplo {lista(falta, 2)}). "
                    "¿Has recorrido todo el fichero y quitado bien el puerto?")
    print(f"{len(vistas)} IP únicas, todas del ataque")
    return f"Correcto: {len(vistas)} IP únicas de origen del ataque UDP, sin las de nuestra red ni los clientes legítimos."


def isp():
    esperado = E.ddos_por_as()
    ls = lineas("isp.txt")
    for l in ls:
        if re.search(r"\b(AS)?64500\b", l, re.I):
            raise Falla("El resumen incluye AS64500, que es nuestra propia red (ACME SL): ninguna IP propia debería estar en ips-unicas.txt.")
    for asn, (cc, n) in sorted(esperado.items()):
        linea = next((l for l in ls if re.search(rf"\b(AS)?{asn}\b", l, re.I)), None)
        if linea is None:
            raise Falla(f"Falta el sistema autónomo AS{asn} ({cc}) en el resumen: consulta todas las IP con whois-offline.")
        nums = {int(x) for x in re.findall(r"\b\d+\b", linea) if int(x) != asn}
        if n not in nums:
            raise Falla(f"La línea de AS{asn} («{linea[:60]}») no tiene el número correcto de IP atacantes de ese ISP. "
                        "Cuenta IP únicas por sistema autónomo (sort | uniq -c).")
        if not re.search(rf"\b{cc}\b", linea):
            raise Falla(f"La línea de AS{asn} no indica el país ({cc}): la geolocalización es parte del encargo.")
        print(f"AS{asn} {cc}: {n} IP")
    total = sum(n for _, n in esperado.values())
    return f"Correcto: {total} IP atacantes repartidas en {len(esperado)} ISP con su país; el SOC ya sabe a quién avisar."


def herramientas():
    texto = " ".join(lineas("herramientas.txt")).lower()
    for mala, por in [("x11", "«X11» es parte del User-Agent de Firefox en Linux (X11; Linux x86_64), no una herramienta"),
                      ("firefox", "Firefox es el navegador de los clientes legítimos"),
                      ("chrome", "Chrome es el navegador de los clientes legítimos"),
                      ("curl", "curl es la sonda de disponibilidad de nuestra red (192.0.2.10), que pide /health")]:
        if mala in texto:
            raise Falla(f"Sobra «{mala}»: {por}.")
    falta = [h for h in E.HERRAMIENTAS if not re.search(rf"\b{h}\b", texto)]
    if falta:
        raise Falla(f"Falta{'n' if len(falta) > 1 else ''} {len(falta)} herramienta{'s' if len(falta) > 1 else ''} ofensiva{'s' if len(falta) > 1 else ''}. "
                    "Mira el último campo entre comillas de cada línea (el User-Agent) y cuenta los distintos.")
    return "Correcto: nmap, feroxbuster, sqlmap e hydra; los navegadores y la sonda de disponibilidad no son herramientas ofensivas."


def paginas():
    log = (E.BASE / "web" / "access.log").read_text().splitlines()
    pedidas_404, legitimas = set(), set()
    for l in log:
        m = re.search(r'"[A-Z]+ ([^ ?"]+)[^"]* HTTP/[\d.]+" (\d{3})', l)
        if not m:
            continue
        ofensiva = any(h in l.lower() for h in E.HERRAMIENTAS)
        if ofensiva and m.group(2) == "404":
            pedidas_404.add(m.group(1))
        if not ofensiva:
            legitimas.add(m.group(1))
    vistas = set()
    for l in lineas("paginas.txt"):
        tok = next((t for t in re.split(r"[\s\"]+", l) if t.startswith("/")), None)
        if tok is None:
            raise Falla(f"La línea «{l[:40]}» no contiene una ruta (debe empezar por /).")
        vistas.add(tok.split("?", 1)[0])
    sobra = vistas - set(E.PAGINAS)
    for s in sorted(sobra):
        if s in pedidas_404:
            raise Falla(f"Sobra {s}: el servidor respondió 404 (no existe). Quédate con los recursos que existen (código distinto de 404).")
        if s in legitimas:
            raise Falla(f"Sobra {s}: solo lo piden clientes legítimos, ninguna herramienta ofensiva.")
        raise Falla(f"Sobra {s}: no aparece en las peticiones de las herramientas ofensivas.")
    falta = set(E.PAGINAS) - vistas
    if falta:
        raise Falla(f"Faltan {len(falta)} recurso(s) atacado(s) (por ejemplo {sorted(falta)[0]}). Recuerda quitar los parámetros (?id=…) "
                    "y no olvides los que devolvieron 401, 403 o 500: existen.")
    return f"Correcto: {len(vistas)} recursos existentes sobre los que actuaron las herramientas (inyección SQL en /productos.php, fuerza bruta en /login.php, ficheros expuestos como /config.php.bak…)."


def usuarios():
    vistos = {"ssh": set(), "ftp": set()}
    for l in lineas("usuarios.txt"):
        toks = [t for t in re.split(r"[\s,;:=|]+", l.lower()) if t]
        if not toks or toks[0] not in vistos:
            raise Falla(f"Cada línea debe empezar por el servicio (ssh o ftp) seguido de los usuarios; «{l[:40]}» no lo hace.")
        vistos[toks[0]].update(toks[1:])
    for serv in ("ssh", "ftp"):
        if "operador" in vistos[serv]:
            raise Falla(f"«operador» es el administrador legítimo, que entra desde 192.0.2.20: no es un usuario del ataque a {serv.upper()}.")
        sobra = vistos[serv] - set(E.USUARIOS[serv])
        if sobra:
            raise Falla(f"En {serv} sobra{'n' if len(sobra) > 1 else ''} {lista(sobra, 3)}: no aparece{'n' if len(sobra) > 1 else ''} en los intentos del atacante contra {serv.upper()}.")
        falta = set(E.USUARIOS[serv]) - vistos[serv]
        if falta:
            pista = ("cuenta también los «invalid user»" if serv == "ssh" else
                     "el nombre de usuario va entre corchetes en FAIL LOGIN y OK LOGIN")
            raise Falla(f"En {serv} faltan {len(falta)} usuario(s) probado(s) por el atacante ({pista}).")
        print(f"{serv}: {lista(vistos[serv], 10)}")
    return "Correcto: usuarios probados por fuerza bruta en SSH y en FTP (y el atacante acertó la contraseña de backupsvc en FTP)."


def descargas():
    esperado = {Path(p).name for p in E.DESCARGAS}
    vistas = set()
    for l in lineas("descargas.txt"):
        tok = next((t for t in re.split(r"[\s\",]+", l) if "/" in t or "." in t), l)
        vistas.add(Path(tok).name)
    if "tarifas-2027.pdf" in vistas:
        raise Falla("Sobra tarifas-2027.pdf: lo descargó el administrador legítimo (operador, desde 192.0.2.20).")
    if "shadow" in vistas:
        raise Falla("Sobra /etc/shadow: es un FAIL DOWNLOAD (intento fallido de salir del directorio), no una descarga.")
    sobra, falta = vistas - esperado, esperado - vistas
    if sobra:
        raise Falla(f"Sobra {lista(sobra, 3)}: no es un OK DOWNLOAD del atacante.")
    if falta:
        raise Falla(f"Faltan {len(falta)} fichero(s) descargado(s) por el atacante: busca las líneas OK DOWNLOAD de su IP.")
    return "Correcto: el atacante se llevó la base de datos de clientes, la configuración de la web y las nóminas (incidente con datos personales: notificación)."


def bloqueo():
    from nftsim import Ctx, Packet, Unsupported, evaluate, load_ruleset
    rs = load_ruleset()
    m = re.search(r"inet (\d+\.\d+\.\d+\.\d+)", subprocess.run(["ip", "-4", "-o", "addr", "show", "dev", "eth0"],
                                                               capture_output=True, text=True).stdout)
    yo = m.group(1) if m else "172.30.0.2"
    atacantes = sorted(set(E.DDOS) | set(E.WEB_ATACANTES), key=ipaddress.ip_address)
    con_todos = []
    for (fam, table, name), s in rs.named_sets().items():
        if fam not in ("ip", "inet") or "ipv4_addr" not in str(s.get("type")):
            continue
        rs.current_table = (fam, table)
        ctx = Ctx(rs)
        if all(ctx.contains(f"@{name}", ipaddress.ip_address(ip), "ip") for ip in atacantes):
            con_todos.append(f"{fam} {table} {name}")
    if not con_todos:
        raise Falla(f"No hay ningún conjunto nft con nombre que contenga las {len(atacantes)} IP atacantes "
                    f"({len(E.DDOS)} del DDoS y {len(E.WEB_ATACANTES)} del ataque web). Con tantas direcciones, usa un conjunto "
                    "(nft add set … ; nft add element …) en lugar de una regla por IP.")
    print("conjunto(s) con todas las IP atacantes:", ", ".join(con_todos))
    try:
        for ip in atacantes:
            for proto, port in (("udp", 40000), ("tcp", 443), ("tcp", 22), ("tcp", 21)):
                v, why = evaluate(rs, Packet("input", ip, yo, proto, dport=port))
                if v == "accept":
                    raise Falla(f"El tráfico {proto}/{port} desde {ip} sigue entrando ({why}): la regla que usa el conjunto "
                                "debe estar en una cadena de entrada (hook input) y ANTES de cualquier regla que acepte.")
        for ip in E.CLIENTES:
            v, why = evaluate(rs, Packet("input", ip, yo, "tcp", dport=443))
            if v != "accept":
                raise Falla(f"Un cliente legítimo de la web ({ip}, del mismo ISP que algunos bots) ya no puede entrar al 443 ({why}). "
                            "Bloquea las IP atacantes, no redes enteras de un ISP.")
        for ip, port in ((E.OPERADOR, 22), (E.BACKUP, 21)):
            v, why = evaluate(rs, Packet("input", ip, yo, "tcp", dport=port))
            if v != "accept":
                raise Falla(f"La administración legítima desde {ip} (tcp/{port}) queda bloqueada ({why}).")
    except Unsupported as exc:
        raise Falla(f"El ruleset contiene algo que el evaluador no interpreta: {exc}. Usa nft (no iptables) con reglas sencillas.")
    print(f"{len(atacantes)} IP atacantes descartadas; clientes y administración, permitidos")
    return "Correcto: las IP del DDoS y del ataque web se descartan en la entrada con un conjunto nft, sin cortar a los clientes legítimos."


ACTIVIDADES = {"ips-unicas": ips_unicas, "isp": isp, "herramientas": herramientas, "paginas": paginas,
               "usuarios": usuarios, "descargas": descargas, "bloqueo": bloqueo}

if __name__ == "__main__":
    try:
        print(ACTIVIDADES[sys.argv[1]]())
    except Falla as f:
        print(f)
        sys.exit(1)
