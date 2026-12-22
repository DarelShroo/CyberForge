#!/usr/bin/env python3
"""Comprobaciones del laboratorio «Superficie de exposición, HIDS y copias 3-2-1».

Uso: verificar.py <actividad>. La última línea impresa es el mensaje para el
alumno; código 0 = superada.
"""
import hashlib
import ipaddress
import os
import re
import shutil
import subprocess
import sys
import tarfile
import tempfile
from pathlib import Path

sys.path.insert(0, "/labs/_common")

ORIGINAL_SCRIPT = Path("/labs/superficie-hids-copias/runtime/files/copia-nocturna.sh")
DATOS = Path("/srv/datos")
FRASE = "Acme-Copias-Externas-2026"


class Falla(Exception):
    pass


def run(cmd, **kw):
    return subprocess.run(cmd, capture_output=True, text=True, **kw)


def sha(p):
    return hashlib.sha256(Path(p).read_bytes()).hexdigest()


def require_sshd():
    if not run(["ss", "-tlnH", "sport = :22"]).stdout.strip():
        raise Falla("sshd ya no escucha en el puerto 22: reducir la superficie no es dejar el servidor sin administración.")


# ------------------------------------------------------------ 1. servicios
def es_agente(proc):
    """El agente de CyberForge (puerto 7070) no forma parte del escenario."""
    m = re.search(r"pid=(\d+)", proc)
    try:
        return bool(m) and "/opt/cyberforge/agent.py" in Path(f"/proc/{m.group(1)}/cmdline").read_text(errors="ignore")
    except OSError:
        return False


def servicios():
    activos = []
    for line in Path("/etc/inetd.conf").read_text().splitlines() if Path("/etc/inetd.conf").exists() else []:
        f = line.split()
        if len(f) >= 6 and not f[0].startswith("#"):
            activos.append(f[0])
    escucha = []
    for line in run(["ss", "-tulnpH"]).stdout.splitlines():
        cols = line.split()
        proto, local, proc = cols[0], cols[4], " ".join(cols[6:])
        port = local.rsplit(":", 1)[-1]
        if local.startswith("127.0.0.11:"):
            continue
        if port == "7070" and es_agente(proc):
            continue
        if proto == "tcp" and port == "22" and '"sshd"' in proc:
            continue
        escucha.append(f"{proto}/{port}")
    print(f"En escucha además de SSH: {', '.join(escucha) or 'nada'}; activos en inetd.conf: {', '.join(activos) or 'ninguno'}")
    if activos and not escucha:
        raise Falla(f"Ya no escucha nada, pero /etc/inetd.conf sigue activando {', '.join(activos)}: en el próximo arranque volverían. "
                    "Comenta esas líneas (#) para que el cambio sea persistente.")
    if escucha:
        if not activos:
            raise Falla(f"/etc/inetd.conf ya no activa nada, pero siguen en escucha {', '.join(escucha)}: inetd no ha releído su "
                        "configuración. Recárgalo (kill -HUP $(cat /run/inetd-lab.pid)) o detenlo.")
        raise Falla(f"El servidor sigue ofreciendo servicios innecesarios: {', '.join(escucha)} (inetd: {', '.join(activos)}).")
    require_sshd()
    return "Correcto: solo queda SSH; telnet, tftp y echo están desactivados en inetd.conf y no volverán al reiniciar."


# ------------------------------------------------------------ 2. ICMP
def icmp():
    from nftsim import Packet, Unsupported, evaluate, load_ruleset
    yo = "172.30.0.2"
    m = re.search(r"inet (\d+\.\d+\.\d+\.\d+)", run(["ip", "-4", "-o", "addr", "show", "scope", "global"]).stdout)
    if m:
        yo = m.group(1)
    def evaluar(rs, donde):
        casos = [
            ("10.99.0.20", "echo-request", "accept", "un ping desde la red de monitorización (10.99.0.20)"),
            ("10.99.0.254", "echo-request", "accept", "un ping desde la red de monitorización (10.99.0.254)"),
            ("192.0.2.77", "echo-request", "drop", "un ping desde Internet (192.0.2.77)"),
            ("10.98.0.5", "echo-request", "drop", "un ping desde otra red interna (10.98.0.5)"),
            ("192.0.2.77", "timestamp-request", "drop", "una petición timestamp"),
            ("10.99.0.20", "address-mask-request", "drop", "una petición address-mask"),
            ("198.51.100.1", "destination-unreachable", "accept", "un destination-unreachable (descubrimiento de MTU)"),
            ("198.51.100.1", "time-exceeded", "accept", "un time-exceeded (traceroute, bucles)"),
        ]
        try:
            for src, t, want, que in casos:
                v, why = evaluate(rs, Packet("input", src, yo, "icmp", icmp_type=t))
                if (v == "accept") != (want == "accept"):
                    hecho = "se acepta" if v == "accept" else f"se descarta ({why})"
                    raise Falla(f"Con el ruleset {donde}, {que} {hecho}; debería {'aceptarse' if want == 'accept' else 'descartarse'}.")
            for src, port in (("10.99.0.20", 22), ("192.0.2.77", 22)):
                v, why = evaluate(rs, Packet("input", src, yo, "tcp", dport=port))
                if v != "accept":
                    raise Falla(f"El ruleset corta también SSH desde {src} ({why}): la tarea es filtrar ICMP, no el resto del tráfico.")
        except Unsupported as exc:
            raise Falla(f"El ruleset contiene algo que el evaluador no interpreta: {exc}. Usa nft (no iptables) con reglas sencillas.")
    evaluar(load_ruleset(), "activo")
    conf = Path("/etc/nftables.conf")
    if not conf.exists() or "echo-request" not in conf.read_text():
        raise Falla("El ruleset activo es correcto, pero no está guardado en /etc/nftables.conf: se perdería al reiniciar "
                    "(p. ej. nft list table inet <tu_tabla> > /etc/nftables.conf).")
    chk = run(["nft", "-c", "-f", str(conf)])
    if chk.returncode != 0:
        raise Falla(f"/etc/nftables.conf tiene errores (nft -c -f): {chk.stderr.strip()[:300]}")
    if "10.99.0.0/24" not in conf.read_text():
        raise Falla("/etc/nftables.conf no recoge la red de monitorización 10.99.0.0/24: ¿has guardado el ruleset definitivo?")
    # Lo guardado debe reproducir el mismo cortafuegos al arrancar: se aplica sobre un ruleset vacío y se evalúa igual.
    antes = run(["nft", "-s", "list", "ruleset"]).stdout
    try:
        run(["nft", "flush", "ruleset"])
        ap = run(["nft", "-f", str(conf)])
        arranque = run(["nft", "-j", "list", "ruleset"]).stdout if ap.returncode == 0 else ""
    finally:
        run(["nft", "flush", "ruleset"])
        if run(["nft", "-f", "-"], input=antes).returncode != 0 and Path("/run/cyberforge/baseline.nft").exists():
            run(["nft", "-f", "/run/cyberforge/baseline.nft"])
    if ap.returncode != 0:
        raise Falla(f"/etc/nftables.conf no se puede aplicar sobre un sistema recién arrancado: {ap.stderr.strip()[:200]}")
    with tempfile.NamedTemporaryFile("w", suffix=".json") as tmp:
        tmp.write(arranque)
        tmp.flush()
        evaluar(load_ruleset(tmp.name), "guardado en /etc/nftables.conf (al arrancar)")
    print("Probados 8 paquetes ICMP y 2 SSH contra el ruleset activo y contra el guardado en /etc/nftables.conf")
    return "Correcto: solo la monitorización puede hacer ping, se descartan timestamp y address-mask, y los ICMP de error siguen pasando."


# ------------------------------------------------------------ 3-4. AIDE
INTRUSO = {
    "/usr/local/sbin/copia-nocturna.sh": "el script de copias (le han añadido una línea)",
    "/usr/local/bin/.sync": "el ejecutable oculto",
    "/etc/cron.d/sincronizador": "la tarea programada que lo lanza",
    "/etc/passwd": "la cuenta añadida",
}


def aide_informe():
    f = Path("/root/informe-aide.txt")
    if not f.exists() or not f.read_text().strip():
        raise Falla("No existe /root/informe-aide.txt (o está vacío). Ejecuta aide -c /etc/aide/aide.conf --check y anota los ficheros.")
    texto = f.read_text()
    falta = [p for p in INTRUSO if p not in texto]
    if falta:
        raise Falla(f"Al informe le faltan {len(falta)} de los ficheros que tocó el intruso. Revisa las secciones «Added entries» "
                    "y «Changed entries» de la comprobación de AIDE (fíjate también en los ficheros ocultos).")
    if "mantenimiento" not in texto:
        raise Falla("El informe cita /etc/passwd, pero no qué cambió: ¿qué cuenta apareció y con qué UID?")
    if not re.search(r"mantenimiento[^\n]*(?<![\w.])0(?![\w.])", texto):
        raise Falla("Cita la cuenta «mantenimiento», pero no con qué UID apareció: es lo que la hace peligrosa (en /etc/passwd, el tercer campo).")
    if "/etc/cron.d/copia-nocturna" in texto:
        raise Falla("/etc/cron.d/copia-nocturna es la tarea legítima de copias y AIDE no la señala como cambiada: el informe solo lleva lo que tocó el intruso.")
    print(f"Informe con los {len(INTRUSO)} ficheros y la cuenta añadida")
    return "Correcto: AIDE delata el script de copias alterado, el ejecutable oculto, su tarea cron y la cuenta «mantenimiento» con UID 0."


def aide_limpieza():
    problemas = []
    s = Path("/usr/local/sbin/copia-nocturna.sh")
    if not s.exists():
        problemas.append("el script de copias ha desaparecido (hay que limpiarlo, no borrarlo)")
    elif sha(s) != sha(ORIGINAL_SCRIPT):
        problemas.append("el script de copias no ha vuelto a su contenido original")
    if Path("/usr/local/bin/.sync").exists():
        problemas.append("sigue el ejecutable oculto /usr/local/bin/.sync")
    if Path("/etc/cron.d/sincronizador").exists():
        problemas.append("sigue la tarea /etc/cron.d/sincronizador")
    uid0 = [l.split(":")[0] for l in Path("/etc/passwd").read_text().splitlines() if l.split(":")[2:3] == ["0"]]
    if uid0 != ["root"]:
        problemas.append(f"hay cuentas con UID 0 además de root: {', '.join(u for u in uid0 if u != 'root')}")
    if any(l.startswith("mantenimiento:") for l in Path("/etc/shadow").read_text().splitlines()):
        problemas.append("la cuenta «mantenimiento» sigue en /etc/shadow")
    if not Path("/etc/cron.d/copia-nocturna").exists():
        problemas.append("has borrado la tarea legítima de copias /etc/cron.d/copia-nocturna")
    if problemas:
        raise Falla("Quedan restos de la intrusión: " + "; ".join(problemas) + ".")
    db = Path("/var/lib/aide/aide.db")
    if not db.exists():
        raise Falla("No existe la base de referencia /var/lib/aide/aide.db.")
    r = run(["aide", "-c", "/etc/aide/aide.conf", "--check"])
    if r.returncode != 0:
        cambios = re.findall(r"^[fdl][^:\n]*:\s*(\S+)", r.stdout, re.M)
        raise Falla("El sistema ya está limpio, pero AIDE sigue informando de diferencias" +
                    (f" ({', '.join(cambios[:6])})" if cambios else "") +
                    ": actualiza la base de referencia (aide --update y sustituye aide.db por aide.db.new) DESPUÉS de limpiar y de los cambios legítimos.")
    print("AIDE: sin diferencias respecto a la base de referencia")
    return "Correcto: la intrusión está deshecha y la base de referencia de AIDE refleja el sistema limpio."


# ------------------------------------------------------------ 5. copias
def datos_ref():
    return {str(p.relative_to(DATOS)): sha(p) for p in DATOS.rglob("*") if p.is_file()}


def contenido_tar(path, raiz):
    """Ficheros (relativos a /srv/datos) y su hash dentro de un tar."""
    out = {}
    with tarfile.open(path) as t:
        for m in t.getmembers():
            if not m.isfile():
                continue
            name = m.name.lstrip("./")
            for pref in ("srv/datos/", "datos/"):
                if name.startswith(pref):
                    name = name[len(pref):]
                    break
            out[name] = hashlib.sha256(t.extractfile(m).read()).hexdigest()
    return out


def comprobar_sums(carpeta):
    sums = list(Path(carpeta).glob("SHA256SUMS*")) + list(Path(carpeta).glob("*.sha256"))
    if not sums:
        raise Falla(f"En {carpeta} no hay fichero de sumas (SHA256SUMS): sin él no puedes demostrar que la copia está íntegra.")
    for s in sums:
        r = run(["sha256sum", "-c", s.name], cwd=carpeta)
        if r.returncode != 0:
            raise Falla(f"La verificación de {s} falla: {(r.stdout + r.stderr).strip().splitlines()[-1]}")
    return sums


def copias():
    ref = datos_ref()
    # Copia 1: disco del servidor.
    tars = [p for p in Path("/srv/copias").glob("*") if p.is_file() and tarfile.is_tarfile(p)]
    if not tars:
        raise Falla("No hay ninguna copia (tar) en /srv/copias.")
    buenas = [p for p in tars if contenido_tar(p, DATOS) == ref]
    if not buenas:
        raise Falla(f"Las copias de /srv/copias ({', '.join(p.name for p in tars)}) no contienen exactamente los ficheros actuales de /srv/datos.")
    comprobar_sums("/srv/copias")
    # Copia 2: medio externo, cifrada.
    ext = [p for p in Path("/media/externo").glob("*") if p.is_file()]
    planos = [p for p in ext if tarfile.is_tarfile(p)]
    if planos:
        raise Falla(f"En /media/externo hay copias SIN cifrar ({', '.join(p.name for p in planos)}): ese disco sale del edificio.")
    gpgs = [p for p in ext if p.suffix in (".gpg", ".asc", ".pgp")]
    if not gpgs:
        raise Falla("No hay ninguna copia cifrada (.gpg) en /media/externo.")
    ok_ext = None
    with tempfile.TemporaryDirectory() as tmp:
        os.chmod(tmp, 0o700)
        for g in gpgs:
            dest = Path(tmp) / "copia"
            r = run(["gpg", "--homedir", tmp, "--batch", "--yes", "--pinentry-mode", "loopback", "--passphrase", FRASE,
                     "-o", str(dest), "-d", str(g)])
            if r.returncode != 0:
                continue
            if tarfile.is_tarfile(dest) and contenido_tar(dest, DATOS) == ref:
                ok_ext = g
                break
            dest.unlink(missing_ok=True)
    if not ok_ext:
        raise Falla("Ninguna copia de /media/externo se descifra con la frase de frase-copias.txt y contiene exactamente /srv/datos.")
    comprobar_sums("/media/externo")
    # Prueba de restauración.
    rest = Path("/root/prueba-restauracion")
    found = None
    for cand in [rest, rest / "datos", rest / "srv" / "datos"]:
        if cand.is_dir():
            got = {str(p.relative_to(cand)): sha(p) for p in cand.rglob("*") if p.is_file()}
            if got == ref:
                found = cand
                break
    if not found:
        raise Falla("No hay una restauración de prueba en /root/prueba-restauracion idéntica a /srv/datos: una copia que no se ha probado a restaurar no es una copia.")
    print(f"Copias: {buenas[0]} y {ok_ext} (cifrada); restauración verificada en {found}")
    return "Correcto: tres ejemplares de los datos (original y dos copias) en dos medios, uno cifrado para salir del edificio, con sumas SHA-256 y restauración probada."


ACTIVIDADES = {"servicios": servicios, "icmp": icmp, "aide-informe": aide_informe,
               "aide-limpieza": aide_limpieza, "copias": copias}

if __name__ == "__main__":
    try:
        print(ACTIVIDADES[sys.argv[1]]())
    except Falla as f:
        print(f)
        sys.exit(1)
