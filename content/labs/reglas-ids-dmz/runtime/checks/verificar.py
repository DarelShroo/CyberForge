#!/usr/bin/env python3
"""Comprobaciones del laboratorio «Reglas de IDS para la DMZ» (IC06).

  python3 verificar.py <actividad>

Ejecuta Suricata, con la configuración y las reglas del alumno, sobre la
captura de pruebas y sobre una variante oculta (otras IP externas y otro
número de paquetes), y compara los paquetes que dispara cada regla con los
esperados (esperado.json, de pcapgen.py). La última línea es el mensaje
para el alumno.
"""
import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path

ESTADO = Path("/var/log/lab-ic06")
YAML = "/etc/suricata/suricata.yaml"
REGLAS = Path("/etc/suricata/rules/local.rules")
REF = json.loads((ESTADO / "esperado.json").read_text())


class Falla(Exception):
    pass


def intactos():
    if subprocess.run(["sha256sum", "--quiet", "-c", str(ESTADO / "originales.sha256")], capture_output=True).returncode:
        raise Falla("Las capturas de /root/capturas han cambiado: son evidencias. Reinicia el laboratorio.")


def config():
    r = subprocess.run(["suricata", "--dump-config", "-c", YAML], capture_output=True, text=True)
    if r.returncode:
        raise Falla(f"suricata no puede leer {YAML}: {(r.stderr or r.stdout).strip().splitlines()[-1:]}")
    out = {}
    for l in r.stdout.splitlines():
        if " = " in l:
            k, v = l.split(" = ", 1)
            out[k.strip()] = v.strip()
    return out


def norm(v):
    return v.replace('"', "").replace("'", "").replace(" ", "").strip("[]")


def reglas():
    if not REGLAS.is_file():
        raise Falla(f"No existe {REGLAS}.")
    activas = [l.strip() for l in REGLAS.read_text(errors="replace").splitlines() if l.strip() and not l.strip().startswith("#")]
    sids = []
    for l in activas:
        m = re.search(r"\bsid\s*:\s*(\d+)\s*;", l)
        if not m:
            raise Falla(f"Esta regla no tiene sid: {l[:80]}")
        if not re.search(r'\bmsg\s*:\s*"[^"]+"', l):
            raise Falla(f"La regla con sid {m.group(1)} no tiene mensaje (msg) que indique el tipo de conexión.")
        sid = int(m.group(1))
        if sid < 1000000:
            raise Falla(f"El sid {sid} está en el rango reservado: las reglas locales usan 1000000 o más.")
        sids.append(sid)
    dup = sorted({s for s in sids if sids.count(s) > 1})
    if dup:
        raise Falla(f"sid repetido: {dup[0]}. Cada regla necesita un identificador único.")
    return sids


def ejecutar(nombre):
    pcap = REF[nombre]["ruta"]
    with tempfile.TemporaryDirectory() as d:
        r = subprocess.run(["suricata", "-c", YAML, "-k", "none", "--runmode", "single", "-r", pcap, "-S", str(REGLAS), "-l", d],
                           capture_output=True, text=True, timeout=120)
        if r.returncode:
            err = [l for l in (r.stdout + r.stderr).splitlines() if l.startswith("E:")]
            raise Falla("Suricata no arranca con tus reglas: " + (err[0][3:].strip() if err else "revisa la sintaxis con suricata -T."))
        paquetes, flujos = {}, {}
        eve = Path(d) / "eve.json"
        for l in eve.read_text().splitlines() if eve.exists() else []:
            e = json.loads(l)
            if e.get("event_type") == "alert":
                sid = e["alert"]["signature_id"]
                paquetes.setdefault(sid, set()).add(e.get("pcap_cnt"))
                flujos.setdefault(sid, set()).add(f"{e['src_ip']}:{e.get('src_port')}")
        return paquetes, flujos


def cat(nombre, c):
    return set(REF[nombre]["cat"].get(c, []))


def buscar(c, que, ayuda):
    """Busca una regla que dispare exactamente los paquetes de la categoría c
    en las dos capturas; si no la hay, explica el fallo más probable."""
    pr, _ = ejecutar("pruebas")
    va, _ = ejecutar("variante")
    for sid, p in pr.items():
        if p == cat("pruebas", c) and va.get(sid, set()) == cat("variante", c):
            return sid
    for sid, p in pr.items():
        if p == cat("pruebas", c):
            raise Falla(f"La regla {sid} acierta con pruebas.pcap pero no con otra captura de la misma red: no dependas de las IP externas de la prueba (usa $HOME_NET y $EXTERNAL_NET, y la IP de WebServer).")
    for sid, p in pr.items():
        if p & cat("pruebas", c):
            sobra = p - cat("pruebas", c)
            for k, txt in ayuda:
                if sobra & cat("pruebas", k):
                    raise Falla(f"La regla {sid} ({que}) también salta con {txt}.")
            if sobra:
                raise Falla(f"La regla {sid} ({que}) salta con más paquetes de los debidos.")
            raise Falla(f"La regla {sid} ({que}) no salta con todos los paquetes que debe.")
    raise Falla(f"Ninguna regla detecta {que}.")


def configuracion():
    intactos()
    c = config()
    if norm(c.get("vars.address-groups.HOME_NET", "")) != "172.16.10.0/24":
        raise Falla("HOME_NET debe ser la DMZ: 172.16.10.0/24 (vars → address-groups en suricata.yaml).")
    if norm(c.get("vars.address-groups.EXTERNAL_NET", "")) != "!$HOME_NET":
        raise Falla("EXTERNAL_NET debe ser todo lo que no es HOME_NET: \"!$HOME_NET\".")
    base = c.get("default-rule-path", "")
    ficheros = [v for k, v in c.items() if re.fullmatch(r"rule-files\.\d+", k)]
    if not any((v if v.startswith("/") else f"{base}/{v}") == str(REGLAS) for v in ficheros):
        raise Falla(f"Suricata no carga {REGLAS}: añádelo a rule-files (con ruta absoluta, o cambia default-rule-path).")
    # Sin ninguna regla activa, suricata -T termina con error aunque la
    # configuración sea válida: solo se prueba cuando ya hay reglas. Con -S se
    # prueban solo las locales (suricata.rules, la lista oficial, no se
    # descarga en el laboratorio y su ausencia hace fallar a -T).
    r = subprocess.run(["suricata", "-T", "-c", YAML, "-S", str(REGLAS)], capture_output=True, text=True, timeout=120) if reglas() else None
    if r and r.returncode:
        err = [l for l in (r.stdout + r.stderr).splitlines() if l.startswith("E:")]
        raise Falla("suricata -T falla: " + (err[0][3:].strip() if err else "revisa la configuración."))
    print("Configuración de la sonda correcta")
    return "Correcto: HOME_NET es la DMZ, EXTERNAL_NET el resto y Suricata carga local.rules."


def icmp():
    intactos()
    reglas()
    a = buscar("ping_salida", "el ping de la DMZ al exterior", [("ping_salida_resp", "las respuestas (echo reply): filtra el tipo ICMP 8"), ("ping_entrada_resp", "las respuestas de la DMZ a pings externos"), ("ping_interno", "pings internos de la DMZ, que no van al exterior")])
    b = buscar("ping_entrada", "el ping del exterior a la DMZ", [("ping_entrada_resp", "las respuestas: filtra el tipo ICMP 8"), ("ping_salida_resp", "las respuestas que llegan del exterior a pings de la DMZ: filtra el tipo ICMP 8"), ("ping_interno", "pings internos de la DMZ")])
    print(f"Reglas {a} y {b} correctas")
    return "Correcto: se detectan solo las solicitudes de eco en cada sentido, no las respuestas ni el tráfico interno."


def conexiones():
    intactos()
    reglas()
    a = buscar("ssh_syn", "los intentos SSH a WebServer", [("ssh_otro", "SSH a otro equipo de la DMZ: la regla es para WebServer (172.16.10.10)")])
    b = buscar("http_syn", "los intentos HTTP a WebServer", [])
    print(f"Reglas {a} y {b} correctas")
    return "Correcto: un aviso por intento de conexión (solo el SYN) a SSH y HTTP de WebServer."


def phpmyadmin():
    intactos()
    reglas()
    pk, pr = ejecutar("pruebas")
    _, va = ejecutar("variante")
    esp, espv = cat("pruebas", "phpmyadmin_flujos"), cat("variante", "phpmyadmin_flujos")
    # Las reglas de paquete (los SYN de las conexiones) comparten flujo con
    # las peticiones: no cuentan aquí.
    syn = cat("pruebas", "http_syn") | cat("pruebas", "ssh_syn")
    pr = {sid: f for sid, f in pr.items() if not (pk.get(sid, set()) & syn)}
    for sid, f in pr.items():
        if f == esp and va.get(sid, set()) == espv:
            print(f"Regla {sid} correcta")
            return "Correcto: se detecta el acceso a /phpmyadmin, sin distinguir mayúsculas y sin confundirlo con una página que solo lo menciona."
    for sid, f in pr.items():
        if f & esp:
            if f - esp:
                raise Falla(f"La regla {sid} también salta con /blog/instalar-phpmyadmin-en-debian.html: la ruta debe empezar por /phpmyadmin (http.uri con startswith, o content:\"/phpmyadmin\" al principio de la URI).")
            raise Falla(f"La regla {sid} no detecta /phpMyAdmin/index.php: las URL se escriben con mayúsculas o minúsculas (nocase).")
    raise Falla("Ninguna regla detecta el acceso a /phpmyadmin (busca en la URI de la petición HTTP a WebServer).")


def campo(f, k):
    m = re.search(rf"^\s*{k}\s*:\s*(.+?)\s*$", f.read_text(errors="replace"), re.M | re.I) if f.is_file() else None
    if not m:
        raise Falla(f"Falta la línea «{k}: …» en {f}.")
    return m.group(1).strip()


def analisis():
    intactos()
    reglas()
    log = Path("/root/ids/alertas-incidente.log")
    if not log.is_file():
        raise Falla(f"No existe {log}: guarda ahí el fast.log de analizar captura-incidente.pcap con tus reglas.")
    paquetes, _ = ejecutar("incidente")
    ssh = [s for s, p in paquetes.items() if p == cat("incidente", "ssh_syn")]
    if not ssh:
        raise Falla("Tus reglas de SSH no funcionan con la captura del incidente: corrige antes la actividad de conexiones.")
    n = sum(1 for l in log.read_text(errors="replace").splitlines() if f"[1:{ssh[0]}:" in l)
    if n != len(cat("incidente", "ssh_syn")):
        raise Falla(f"{log} no es el fast.log de captura-incidente.pcap con tus reglas actuales (esperaba {len(cat('incidente', 'ssh_syn'))} alertas del sid {ssh[0]}, hay {n}).")
    # Las alertas deben ser las que Suricata genera con tus reglas: los puertos de origen de cada intento solo salen de la captura.
    _, flujos = ejecutar("incidente")
    texto = log.read_text(errors="replace")
    falta = sorted(f for f in flujos.get(ssh[0], set()) if f not in texto)
    if falta:
        raise Falla(f"{log} no coincide con las alertas reales de captura-incidente.pcap: falta el flujo {falta[0]}. Genéralo con suricata -r … -l <carpeta> y copia su fast.log sin editarlo.")
    A = Path("/root/ids/analisis.txt")
    if campo(A, "ATACANTE") != "203.0.113.66":
        raise Falla("ATACANTE no es correcto: ¿qué origen concentra los intentos SSH?")
    if campo(A, "INTENTOS_SSH") != "27":
        raise Falla("INTENTOS_SSH no es correcto: cuenta solo los intentos del atacante, no los del SOC.")
    if campo(A, "ACCESOS_PHPMYADMIN") != "2":
        raise Falla("ACCESOS_PHPMYADMIN no es correcto: cuenta las alertas de phpMyAdmin del atacante.")
    if campo(A, "TIPO").lower().replace(" ", "") not in ("intentodeintrusión", "intentodeintrusion"):
        raise Falla("TIPO no es correcto: clasifícalo con la taxonomía (unidad 2): decenas de intentos de acceso por SSH son…")
    print("Incidente analizado con las alertas del IDS")
    return "Correcto: fuerza bruta SSH desde 203.0.113.66 (27 intentos) seguida de accesos a phpMyAdmin: intento de intrusión."


ACT = {f.__name__: f for f in (configuracion, icmp, conexiones, phpmyadmin, analisis)}

if __name__ == "__main__":
    try:
        print(ACT[sys.argv[1]]())
    except Falla as e:
        print(e)
        sys.exit(1)
