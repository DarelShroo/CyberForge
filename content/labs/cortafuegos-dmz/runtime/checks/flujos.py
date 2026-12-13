#!/usr/bin/env python3
"""Matriz de flujos del servidor web de la DMZ y su verificación.

  python3 flujos.py <grupo> [--ruleset fichero.json] [--quiet]

grupo: entrada | salida | iocs | todo. Cada caso es un paquete de prueba, el
resultado esperado (permitido / bloqueado) y el mensaje que verá el alumno si
el ruleset no lo cumple. Sale con 0 si todos los casos se cumplen, 1 si alguno
falla y 2 si el ruleset contiene algo que el evaluador no interpreta.
"""
import ipaddress
import re
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, "/labs/_common")
from nftsim import Packet, Unsupported, evaluate, load_ruleset  # noqa: E402

INTERNET = "203.0.113.50"
USUARIO = "10.20.10.25"
ADMIN = "10.20.99.10"
DNS = "10.20.0.53"
NTP = "10.20.0.123"
PROXY = "10.20.50.8"
FICHEROS = "10.20.0.10"
DIRECTORIO = "10.20.0.20"
IOC_FEED = Path("/root/iocs/feed-proveedor.txt")


def sh(cmd):
    return subprocess.run(cmd, shell=True, capture_output=True, text=True).stdout.strip()


def own_ip():
    m = re.search(r"inet (\d+\.\d+\.\d+\.\d+)", sh("ip -4 -o addr show dev eth0"))
    return m.group(1) if m else "172.30.0.2"


def platform_ip():
    """IP de la plataforma: el par de la conexión con el agente (la propia
    comprobación llega por ella) o, si no, el nombre «web» del DNS del laboratorio."""
    for line in sh("ss -tnH state established '( sport = :7070 )'").splitlines():
        peer = line.split()[-1]
        ip = peer.rsplit(":", 1)[0].strip("[]")
        if ip and not ip.startswith("127."):
            return ip.replace("::ffff:", "")
    out = sh("getent ahostsv4 web | awk 'NR==1{print $1}'")
    return out or None


def show(net):
    """Una red del feed tal como la escribiría el alumno (sin /32)."""
    return str(net.network_address) if net.prefixlen == net.max_prefixlen else str(net)


def feed_entries():
    """Entradas del feed de IOC: (externas a bloquear, internas = falsos positivos)."""
    ext, internas = [], []
    for raw in IOC_FEED.read_text().splitlines():
        line = raw.split("#", 1)[0].strip()
        if not line:
            continue
        net = ipaddress.ip_network(line, strict=False)
        (internas if net.subnet_of(ipaddress.ip_network("10.0.0.0/8")) else ext).append(net)
    return ext, internas


def cases(group, me, plat):
    I, O = "input", "output"
    c = []

    def add(g, pkt, want, msg):
        if group in (g, "todo"):
            c.append((pkt, want, msg))

    # ------------------------------------------------------------- entrada
    add("entrada", Packet(I, INTERNET, me, "tcp", 80), "permitido",
        "La web (HTTP, 80/tcp) no es accesible desde Internet: es el servicio que publica la DMZ.")
    add("entrada", Packet(I, INTERNET, me, "tcp", 443), "permitido",
        "La web (HTTPS, 443/tcp) no es accesible desde Internet.")
    add("entrada", Packet(I, USUARIO, me, "tcp", 443), "permitido",
        "Los empleados (10.20.10.0/24) tampoco llegan a la web por HTTPS.")
    add("entrada", Packet(I, INTERNET, me, "tcp", 22), "bloqueado",
        "SSH (22/tcp) está abierto a Internet: la administración solo desde la VLAN de administración 10.20.99.0/24.")
    add("entrada", Packet(I, USUARIO, me, "tcp", 22), "bloqueado",
        "SSH (22/tcp) se permite desde la red de usuarios: solo la VLAN de administración (10.20.99.0/24).")
    add("entrada", Packet(I, ADMIN, me, "tcp", 22), "permitido",
        "La VLAN de administración (10.20.99.0/24) no puede entrar por SSH: te quedarías sin gestión.")
    add("entrada", Packet(I, ADMIN, me, "tcp", 8080), "permitido",
        "El panel del gestor de contenidos (8080/tcp) no es accesible desde la VLAN de administración.")
    add("entrada", Packet(I, INTERNET, me, "tcp", 8080), "bloqueado",
        "El panel del gestor de contenidos (8080/tcp) está expuesto a Internet.")
    add("entrada", Packet(I, USUARIO, me, "tcp", 8080), "bloqueado",
        "El panel del gestor de contenidos (8080/tcp) es accesible desde la red de usuarios: solo administración.")
    add("entrada", Packet(I, INTERNET, me, "tcp", 3306), "bloqueado",
        "La base de datos heredada (3306/tcp) es accesible desde Internet.")
    add("entrada", Packet(I, ADMIN, me, "tcp", 3306), "bloqueado",
        "La base de datos (3306/tcp) es accesible desde la red: en la DMZ no debe publicarse a nadie (solo uso local).")
    add("entrada", Packet(I, INTERNET, me, "udp", 161), "bloqueado",
        "Un servicio no previsto (SNMP, 161/udp) recibe tráfico de Internet: falta la denegación por defecto (deny-any).")
    add("entrada", Packet(I, INTERNET, me, "tcp", 5432), "bloqueado",
        "Un puerto no previsto (5432/tcp) se permite desde Internet: falta la denegación por defecto (deny-any).")
    add("entrada", Packet(I, ADMIN, me, "icmp", icmp_type="echo-request"), "permitido",
        "La VLAN de administración no puede hacer ping al servidor (echo-request): lo necesita para la supervisión.")
    add("entrada", Packet(I, INTERNET, me, "icmp", icmp_type="echo-request"), "bloqueado",
        "Se responde al ping desde Internet: facilita descubrir la arquitectura. Solo desde administración.")
    add("entrada", Packet(I, INTERNET, me, "icmp", icmp_type="destination-unreachable", state="related"), "permitido",
        "Los ICMP de error asociados a conexiones existentes (ct state related) se descartan: rompe el descubrimiento de MTU.")
    add("entrada", Packet(I, DNS, me, "udp", 40000, sport=53, state="established"), "permitido",
        "No se aceptan las respuestas a conexiones iniciadas por el servidor (ct state established): ni el DNS funcionaría.")
    add("entrada", Packet(I, INTERNET, me, "tcp", 443, state="invalid", flags={"ack", "fin"}), "bloqueado",
        "Los paquetes inválidos (ct state invalid) llegan a la web: descártalos antes de aceptar servicios.")
    add("entrada", Packet(I, "127.0.0.1", "127.0.0.1", "tcp", 3306, iif="lo"), "permitido",
        "El tráfico local (interfaz lo) se bloquea: la web no podría hablar con su base de datos local.")
    if plat:
        add("entrada", Packet(I, plat, me, "tcp", 7070), "permitido",
            f"La consola de gestión del laboratorio ({plat}, 7070/tcp) no puede entrar: la plataforma perdería el acceso.")
    add("entrada", Packet(I, INTERNET, me, "tcp", 7070), "bloqueado",
        "El puerto de gestión del laboratorio (7070/tcp) está abierto a Internet: solo la consola de gestión.")
    add("entrada", Packet(I, ADMIN, me, "tcp", 7070), "bloqueado",
        "El puerto de gestión del laboratorio (7070/tcp) se permite desde toda la VLAN de administración: solo desde la IP de la consola.")

    # -------------------------------------------------------------- salida
    add("salida", Packet(O, me, DNS, "udp", 53), "permitido",
        f"El servidor no puede consultar al DNS corporativo ({DNS}, 53/udp).")
    add("salida", Packet(O, me, DNS, "tcp", 53), "permitido",
        f"El servidor no puede consultar al DNS corporativo por TCP ({DNS}, 53/tcp), necesario en respuestas grandes.")
    add("salida", Packet(O, me, NTP, "udp", 123), "permitido",
        f"El servidor no puede sincronizar la hora con el NTP interno ({NTP}, 123/udp).")
    add("salida", Packet(O, me, PROXY, "tcp", 3128), "permitido",
        f"El servidor no llega al proxy de actualizaciones ({PROXY}, 3128/tcp): no podría parchearse.")
    add("salida", Packet(O, me, "8.8.8.8", "udp", 53), "bloqueado",
        "El servidor puede consultar DNS externos (8.8.8.8): es la vía clásica de exfiltración. Solo el DNS corporativo.")
    add("salida", Packet(O, me, "1.1.1.1", "tcp", 853), "bloqueado",
        "El servidor puede usar DNS cifrado externo (DoT, 1.1.1.1:853): evita el control del DNS corporativo.")
    add("salida", Packet(O, me, "203.0.113.80", "tcp", 443), "bloqueado",
        "El servidor navega directamente por Internet (443/tcp): solo debe salir a través del proxy.")
    add("salida", Packet(O, me, "203.0.113.80", "tcp", 80), "bloqueado",
        "El servidor navega directamente por Internet (80/tcp): solo debe salir a través del proxy.")
    add("salida", Packet(O, me, FICHEROS, "tcp", 445), "bloqueado",
        f"Desde la DMZ se llega al servidor de ficheros interno ({FICHEROS}, 445/tcp): un atacante que comprometa la web saltaría a la red interna.")
    add("salida", Packet(O, me, DIRECTORIO, "tcp", 389), "bloqueado",
        f"Desde la DMZ se llega al directorio activo ({DIRECTORIO}, 389/tcp): bloquea el tráfico hacia la red interna.")
    add("salida", Packet(O, me, DNS, "tcp", 22), "bloqueado",
        f"Se permite cualquier puerto hacia el servidor DNS ({DNS}, p. ej. 22/tcp): filtra por puerto, no solo por IP.")
    add("salida", Packet(O, me, NTP, "udp", 53), "bloqueado",
        f"Se permite DNS hacia el servidor NTP ({NTP}): cada destino solo con su servicio.")
    add("salida", Packet(O, "127.0.0.1", "127.0.0.1", "tcp", 3306, oif="lo"), "permitido",
        "El tráfico local de salida (interfaz lo) se bloquea: la web no llegaría a su base de datos ni al DNS interno del laboratorio.")
    add("salida", Packet(O, me, INTERNET, "tcp", 51515, sport=443, state="established"), "permitido",
        "Las respuestas de la web a sus clientes se descartan (ct state established en la salida).")
    if plat:
        add("salida", Packet(O, me, plat, "tcp", 51000, sport=7070, state="established"), "permitido",
            "Las respuestas del agente a la consola de gestión se descartan (ct state established en la salida).")

    # ---------------------------------------------------------------- iocs
    if group in ("iocs", "todo") and IOC_FEED.exists():
        ext, internas = feed_entries()
        for net in ext:
            for addr in {net.network_address, net.broadcast_address}:
                add("iocs", Packet(I, str(addr), me, "tcp", 443), "bloqueado",
                    f"La dirección maliciosa {addr} (entrada {show(net)} del feed) todavía llega a la web por HTTPS: "
                    "la regla del conjunto debe ir ANTES de la que acepta la web.")
        for net in internas:
            add("iocs", Packet(O, me, str(net.network_address), "udp", 53), "permitido",
                f"Has bloqueado {show(net)}, que es nuestro DNS corporativo: es un falso positivo del feed.")
    return c


def run(group, rs, me, plat, quiet=False):
    results, failures = [], []
    for pkt, want, msg in cases(group, me, plat):
        verdict, why = evaluate(rs, pkt)
        got = "permitido" if verdict == "accept" else "bloqueado"
        ok = got == want
        results.append((ok, pkt, want, got, why))
        if not ok:
            failures.append(msg)
    if not quiet:
        for ok, pkt, want, got, why in results:
            print(f"{'ok ' if ok else 'MAL'} {pkt.describe()}: {got}" + ("" if ok else f" (debería estar {want})"))
    return failures


def main(argv):
    group = argv[1] if len(argv) > 1 else "todo"
    path = None
    if "--ruleset" in argv:
        path = argv[argv.index("--ruleset") + 1]
    quiet = "--quiet" in argv
    try:
        rs = load_ruleset(path)
        failures = run(group, rs, own_ip(), platform_ip(), quiet)
    except Unsupported as exc:
        print(f"El ruleset usa algo que la comprobación no sabe interpretar: {exc}. "
              "Usa reglas nft con IP, puertos, conjuntos, ct state e iif/oif.")
        return 2
    if failures:
        print(failures[0] + (f" (y {len(failures) - 1} problema(s) más en la lista)" if len(failures) > 1 else ""))
        return 1
    print("OK")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
