#!/usr/bin/env python3
"""Datos del laboratorio «Incidentes del SOC: DDoS por UDP y ataque a la web» (BRS07).

La tarea oficial de la unidad entrega una captura de conexiones del DDoS y los
registros de un ataque web, pero esos ficheros no están entre los materiales.
Este módulo los genera con la misma estructura y es, a la vez, la «verdad» con
la que se corrigen las actividades:

  python3 escenario.py generar      crea /srv/incidentes y whois-offline
  import escenario                  constantes con las respuestas esperadas

Todas las direcciones IP son de los rangos reservados para documentación
(RFC 5737: 192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24) y los sistemas
autónomos, de los reservados para documentación (RFC 5398: 64496-64511): no
corresponden a nadie real. La base de datos de whois es simulada.
"""
import ipaddress
import random
import struct
import sys
from datetime import datetime, timedelta
from pathlib import Path

BASE = Path("/srv/incidentes")
SERVIDOR = "192.0.2.80"          # servidor web/voz de ACME (destino del DDoS)
RED_PROPIA = ipaddress.ip_network("192.0.2.0/24")
RESOLVER = "192.0.2.53"
NTP = "192.0.2.123"
MONITOR = "192.0.2.10"           # sonda de disponibilidad (curl)
OPERADOR = "192.0.2.20"          # puesto del administrador
BACKUP = "192.0.2.30"            # servidor de copias (sube por FTP)

# Prefijo → (ASN, país, registro, nombre del AS). Simulado.
ASNS = [
    ("192.0.2.0/24", 64500, "ES", "ripencc", "ACME-SL ACME SL, ES"),
    ("198.51.100.0/25", 64501, "NL", "ripencc", "NUBEBARATA-AS Nube Barata Hosting B.V., NL"),
    ("198.51.100.128/26", 64502, "BR", "lacnic", "TELEVERDE-AS Televerde Banda Larga, BR"),
    ("198.51.100.192/26", 64503, "ES", "ripencc", "RAPIDNET-AS Rapidnet Movil, ES"),
    ("203.0.113.0/25", 64504, "VN", "apnic", "KAPPA-TELECOM Kappa Telecom JSC, VN"),
    ("203.0.113.128/25", 64505, "US", "arin", "ORBITA-DC Orbita Datacenter LLC, US"),
]

_rng = random.Random(20261208)


def _pick(net, n, exclude=()):
    hosts = [str(h) for h in ipaddress.ip_network(net).hosts() if str(h) not in exclude]
    return sorted(_rng.sample(hosts, n), key=lambda s: ipaddress.ip_address(s))


# --- Atacantes ---------------------------------------------------------------
WEB_NMAP_FEROX = "203.0.113.66"     # reconocimiento y fuerza bruta de directorios
WEB_SQLMAP_HYDRA = "198.51.100.23"  # inyección SQL, fuerza bruta web y FTP
SSH_HYDRA = "203.0.113.140"         # fuerza bruta SSH
WEB_ATACANTES = [WEB_SQLMAP_HYDRA, WEB_NMAP_FEROX, SSH_HYDRA]

# Clientes legítimos de la web (Rapidnet, ES) y bots del DDoS por AS.
CLIENTES = _pick("198.51.100.192/26", 12)
_por_as = {64501: 20, 64502: 12, 64503: 3, 64504: 18, 64505: 10}
DDOS = []
for prefix, asn, *_ in ASNS:
    if asn in _por_as:
        DDOS += _pick(prefix, _por_as[asn], exclude=set(CLIENTES) | set(WEB_ATACANTES))
DDOS = sorted(set(DDOS), key=lambda s: ipaddress.ip_address(s))


def whois(ip):
    a = ipaddress.ip_address(ip)
    for prefix, asn, cc, reg, name in ASNS:
        if a in ipaddress.ip_network(prefix):
            return prefix, asn, cc, reg, name
    return None


def ddos_por_as():
    """{asn: (país, nº de IP únicas del DDoS)}"""
    out = {}
    for ip in DDOS:
        _, asn, cc, _, _ = whois(ip)
        out[asn] = (cc, out.get(asn, (cc, 0))[1] + 1)
    return out


# --- Respuestas esperadas del ataque web --------------------------------------
HERRAMIENTAS = ["feroxbuster", "hydra", "nmap", "sqlmap"]
PAGINAS = ["/", "/admin/", "/backup/", "/config.php.bak", "/login.php",
           "/productos.php", "/robots.txt", "/uploads/"]
USUARIOS = {
    "ssh": ["admin", "oracle", "pi", "root", "test", "ubuntu"],
    "ftp": ["admin", "anonymous", "backupsvc", "ftpuser"],
}
DESCARGAS = ["/backups/clientes-2026-12.sql.gz", "/backups/nominas-2026-11.xlsx",
             "/backups/web-config.tar.gz"]

T0 = datetime(2026, 12, 8, 3, 14, 7)

# ------------------------------------------------------------------ pcap
def _csum(b):
    if len(b) % 2:
        b += b"\0"
    s = sum(struct.unpack(f"!{len(b)//2}H", b))
    s = (s >> 16) + (s & 0xFFFF)
    s += s >> 16
    return (~s) & 0xFFFF


def _ip(src, dst, proto, payload, ttl=52):
    ident = _rng.randrange(65536)
    hdr = struct.pack("!BBHHHBBH4s4s", 0x45, 0, 20 + len(payload), ident, 0x4000, ttl, proto, 0,
                      ipaddress.ip_address(src).packed, ipaddress.ip_address(dst).packed)
    hdr = hdr[:10] + struct.pack("!H", _csum(hdr)) + hdr[12:]
    return hdr + payload


def _udp(src, dst, sport, dport, data):
    return _ip(src, dst, 17, struct.pack("!HHHH", sport, dport, 8 + len(data), 0) + data)


def _tcp_syn(src, dst, sport, dport):
    seq = _rng.randrange(2**32)
    tcp = struct.pack("!HHIIBBHHH", sport, dport, seq, 0, 5 << 4, 0x02, 64240, 0, 0)
    return _ip(src, dst, 6, tcp, ttl=57)


def _icmp_unreach(src, dst, orig):
    body = struct.pack("!BBHI", 3, 3, 0, 0) + orig[:28]
    body = body[:2] + struct.pack("!H", _csum(body)) + body[4:]
    return _ip(src, dst, 1, body, ttl=64)


def generar_pcap(path):
    eth = b"\x02\x00\x00\x00\x00\x01" + b"\x02\x00\x00\x00\x00\x02" + b"\x08\x00"
    pkts = []
    t = T0
    for i in range(4200):
        t += timedelta(microseconds=_rng.randrange(200, 9000))
        r = _rng.random()
        if r < 0.80:      # DDoS UDP a puertos altos del servidor
            src = _rng.choice(DDOS)
            p = _udp(src, SERVIDOR, _rng.randrange(1024, 65535), _rng.randrange(1024, 65535),
                     bytes(_rng.randrange(256) for _ in range(_rng.choice((64, 128, 512)))))
            pkts.append((t, p))
            if _rng.random() < 0.15:
                pkts.append((t + timedelta(microseconds=40), _icmp_unreach(SERVIDOR, src, p)))
        elif r < 0.90:    # clientes legítimos de la web (TCP 443)
            pkts.append((t, _tcp_syn(_rng.choice(CLIENTES), SERVIDOR, _rng.randrange(32768, 61000), 443)))
        elif r < 0.96:    # DNS del propio servidor al resolutor corporativo y respuesta
            sp = _rng.randrange(32768, 61000)
            pkts.append((t, _udp(SERVIDOR, RESOLVER, sp, 53, b"\x12\x34" + bytes(30))))
            pkts.append((t + timedelta(microseconds=900), _udp(RESOLVER, SERVIDOR, 53, sp, b"\x12\x34" + bytes(60))))
        else:             # NTP con el servidor de hora corporativo
            pkts.append((t, _udp(SERVIDOR, NTP, 123, 123, bytes(48))))
            pkts.append((t + timedelta(microseconds=700), _udp(NTP, SERVIDOR, 123, 123, bytes(48))))
    snap = 96
    with open(path, "wb") as f:
        f.write(struct.pack("<IHHiIII", 0xA1B2C3D4, 2, 4, 0, 0, snap, 1))
        for ts, p in sorted(pkts, key=lambda x: x[0]):
            frame = eth + p
            cap = frame[:snap]
            sec = int(ts.replace(tzinfo=None).timestamp())
            f.write(struct.pack("<IIII", sec, ts.microsecond, len(cap), len(frame)) + cap)


# ------------------------------------------------------------------ registros web
UA_FF = "Mozilla/5.0 (X11; Linux x86_64; rv:128.0) Gecko/20100101 Firefox/128.0"
UA_CH = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
UA_NMAP = "Mozilla/5.0 (compatible; Nmap Scripting Engine; https://nmap.org/book/nse.html)"
UA_FEROX = "feroxbuster/2.10.4"
UA_SQLMAP = "sqlmap/1.8.11#stable (https://sqlmap.org)"
UA_HYDRA = "Mozilla/5.0 (Hydra)"
UA_CURL = "curl/7.88.1"


def _apache(ip, t, method, path, status, size, ua, ref="-"):
    ts = t.strftime("%d/%b/%Y:%H:%M:%S +0100")
    return f'{ip} - - [{ts}] "{method} {path} HTTP/1.1" {status} {size} "{ref}" "{ua}"'


def generar_web(d):
    t = T0 + timedelta(hours=7)
    lines = []

    def add(ip, method, path, status, size, ua, ref="-", gap=(1, 40)):
        nonlocal t
        t += timedelta(seconds=_rng.randrange(*gap))
        lines.append(_apache(ip, t, method, path, status, size, ua, ref))

    legit = ["/", "/index.php", "/productos.php?id=3", "/productos.php?id=7", "/css/estilo.css",
             "/img/logo.png", "/contacto.php", "/login.php"]
    for _ in range(40):
        ip = _rng.choice(CLIENTES)
        p = _rng.choice(legit)
        add(ip, "GET", p, 200, _rng.randrange(900, 24000), _rng.choice((UA_FF, UA_CH)))
        if _rng.random() < 0.3:
            add(MONITOR, "GET", "/health", 200, 2, UA_CURL)
    # Reconocimiento con nmap (NSE http-*)
    for p, st in [("/", 200), ("/nmaplowercheck1765213211", 404), ("/robots.txt", 200),
                  ("/HNAP1", 404), ("/evox/about", 404), ("/.git/HEAD", 404), ("/sdk", 404)]:
        add(WEB_NMAP_FEROX, "GET", p, st, 512 if st == 200 else 196, UA_NMAP, gap=(0, 2))
    for _ in range(6):
        add(_rng.choice(CLIENTES), "GET", _rng.choice(legit), 200, _rng.randrange(900, 24000), UA_FF)
    # Fuerza bruta de directorios con feroxbuster
    found = {"/admin/": 401, "/uploads/": 200, "/backup/": 403, "/config.php.bak": 200}
    words = ["admin", "administrator", "backup", "backups", "bak", "cgi-bin", "config", "config.php.bak",
             "db", "dev", "docs", "old", "phpmyadmin", "private", "server-status", "test", "tmp",
             "upload", "uploads", "wp-admin", "wp-login.php", ".env", ".htaccess", "api", "console"]
    for w in words:
        p = "/" + w + ("/" if "." not in w else "")
        st = found.get(p, 404)
        add(WEB_NMAP_FEROX, "GET", p, st, 4120 if st == 200 else 196, UA_FEROX, gap=(0, 1))
    # Inyección SQL con sqlmap
    payloads = ["1", "1%27", "1%20AND%201%3D1", "1%20AND%201%3D2", "1%20ORDER%20BY%201--%20-",
                "1%20UNION%20ALL%20SELECT%20NULL--%20-", "1%20UNION%20ALL%20SELECT%20NULL%2CNULL%2CNULL--%20-",
                "-5412%20UNION%20ALL%20SELECT%20CONCAT(usuario,0x3a,hash)%2CNULL%2CNULL%20FROM%20usuarios--%20-"]
    for pl in payloads:
        st = 500 if "%27" in pl else 200
        add(WEB_SQLMAP_HYDRA, "GET", f"/productos.php?id={pl}", st, _rng.randrange(300, 9000), UA_SQLMAP, gap=(0, 3))
    for _ in range(5):
        add(_rng.choice(CLIENTES), "GET", _rng.choice(legit), 200, _rng.randrange(900, 24000), UA_CH)
    # Fuerza bruta del formulario con hydra (http-post-form)
    for _ in range(18):
        add(WEB_SQLMAP_HYDRA, "POST", "/login.php", 200, 1834, UA_HYDRA, gap=(0, 1))
    add(_rng.choice(CLIENTES), "POST", "/login.php", 302, 0, UA_FF)
    add(MONITOR, "GET", "/health", 200, 2, UA_CURL)
    (d / "access.log").write_text("\n".join(lines) + "\n")


def _syslog(t, host, proc, msg):
    return f"{t.strftime('%b %e %H:%M:%S')} {host} {proc}: {msg}"


def generar_auth(d):
    t = T0 + timedelta(hours=6, minutes=2)
    out = []
    pid = 4100

    def add(msg, gap=(1, 4)):
        nonlocal t
        t += timedelta(seconds=_rng.randrange(*gap))
        out.append(_syslog(t, "web-dmz-01", f"sshd[{pid}]", msg))

    add(f"Accepted publickey for operador from {OPERADOR} port 50412 ssh2: ED25519 SHA256:q1n0Yk3pJt2c8mV4rS7wXzA5bC6dE9fG0hI1jK2lM3o")
    add("pam_unix(sshd:session): session opened for user operador(uid=1000) by (uid=0)")
    add(f"Failed password for operador from {OPERADOR} port 50418 ssh2")
    add(f"Accepted password for operador from {OPERADOR} port 50418 ssh2")
    intentos = [("root", False)] * 6 + [("admin", True)] * 4 + [("oracle", True)] * 3 + \
               [("pi", True)] * 2 + [("test", True)] * 3 + [("ubuntu", True)] * 2
    _rng.shuffle(intentos)
    for user, invalid in intentos:
        pid += 1
        port = _rng.randrange(33000, 60999)
        if invalid:
            add(f"Invalid user {user} from {SSH_HYDRA} port {port}", gap=(0, 2))
            add(f"Failed password for invalid user {user} from {SSH_HYDRA} port {port} ssh2", gap=(0, 1))
        else:
            add(f"Failed password for {user} from {SSH_HYDRA} port {port} ssh2", gap=(0, 1))
        if _rng.random() < 0.3:
            add(f"Disconnecting {'invalid' if invalid else 'authenticating'} user {user} {SSH_HYDRA} port {port}: Too many authentication failures [preauth]", gap=(0, 1))
    pid += 1
    add(f"Connection closed by {SSH_HYDRA} port 41022 [preauth]")
    (d / "auth.log").write_text("\n".join(out) + "\n")


def generar_ftp(d):
    t = T0 + timedelta(hours=7, minutes=31)
    out = []

    def add(pid, user, msg, gap=(1, 5)):
        nonlocal t
        t += timedelta(seconds=_rng.randrange(*gap))
        u = f" [{user}]" if user else ""
        out.append(f"{t.strftime('%a %b %e %H:%M:%S %Y')} [pid {pid}]{u} {msg}")

    add(2001, None, f'CONNECT: Client "{BACKUP}"')
    add(2001, "backupsvc", f'OK LOGIN: Client "{BACKUP}"')
    add(2003, "backupsvc", f'OK UPLOAD: Client "{BACKUP}", "/backups/clientes-2026-12.sql.gz", 48213337 bytes, 11250.40Kbyte/sec')
    add(2011, None, f'CONNECT: Client "{OPERADOR}"')
    add(2011, "operador", f'OK LOGIN: Client "{OPERADOR}"')
    add(2013, "operador", f'OK DOWNLOAD: Client "{OPERADOR}", "/publico/tarifas-2027.pdf", 284113 bytes, 9120.11Kbyte/sec')
    a = WEB_SQLMAP_HYDRA
    add(2101, None, f'CONNECT: Client "{a}"')
    add(2101, "anonymous", f'OK LOGIN: Client "{a}", anon password "mozilla@example.com"')
    add(2103, "anonymous", f'FAIL DOWNLOAD: Client "{a}", "/backups/clientes-2026-12.sql.gz", 0.00Kbyte/sec')
    pid = 2110
    for user, n in [("admin", 5), ("ftpuser", 4), ("backupsvc", 6)]:
        for _ in range(n):
            pid += 1
            add(pid, None, f'CONNECT: Client "{a}"', gap=(0, 1))
            add(pid, user, f'FAIL LOGIN: Client "{a}"', gap=(0, 2))
    pid += 1
    add(pid, None, f'CONNECT: Client "{a}"', gap=(0, 1))
    add(pid, "backupsvc", f'OK LOGIN: Client "{a}"')
    for f, size in [("/backups/clientes-2026-12.sql.gz", 48213337), ("/backups/web-config.tar.gz", 91342),
                    ("/backups/nominas-2026-11.xlsx", 2203911)]:
        add(pid + 2, "backupsvc", f'OK DOWNLOAD: Client "{a}", "{f}", {size} bytes, 812.33Kbyte/sec')
    add(pid + 2, "backupsvc", f'FAIL DOWNLOAD: Client "{a}", "/backups/../../etc/shadow", 0.00Kbyte/sec')
    (d / "vsftpd.log").write_text("\n".join(out) + "\n")


WHOIS_TOOL = r'''#!/usr/bin/env python3
"""whois-offline: consulta de sistemas autónomos SIMULADA (laboratorio CyberForge).

Imita la salida del servicio de Team Cymru (whois.cymru.com) para las IP del
laboratorio, sin Internet. Uso:
  whois-offline 198.51.100.23 203.0.113.66
  whois-offline < lista-de-ips.txt          (una IP por línea; consulta masiva)
"""
import sys
sys.path.insert(0, "/labs/analisis-registros-ddos/runtime")
from escenario import whois

ips = sys.argv[1:] or [l.split()[0] for l in sys.stdin if l.strip() and not l.startswith("#")]
print("AS      | IP               | BGP Prefix          | CC | Registry | AS Name")
for ip in ips:
    try:
        r = whois(ip)
    except ValueError:
        print(f"Error: no se reconoce «{ip}» como dirección IPv4", file=sys.stderr); continue
    if r is None:
        print(f"NA      | {ip:<16} | NA                  | NA | NA       | NA"); continue
    prefix, asn, cc, reg, name = r
    print(f"{asn:<7} | {ip:<16} | {prefix:<19} | {cc} | {reg:<8} | {name}")
'''


def generar():
    for sub in ("ddos", "web"):
        (BASE / sub).mkdir(parents=True, exist_ok=True)
    generar_pcap(BASE / "ddos" / "conexiones.pcap")
    generar_web(BASE / "web")
    generar_auth(BASE / "web")
    generar_ftp(BASE / "web")
    tool = Path("/usr/local/bin/whois-offline")
    tool.write_text(WHOIS_TOOL)
    tool.chmod(0o755)


if __name__ == "__main__":
    if sys.argv[1:] == ["generar"]:
        generar()
    elif sys.argv[1:] == ["resumen"]:
        print(len(DDOS), "IP en el DDoS;", ddos_por_as())
    else:
        sys.exit(__doc__)
