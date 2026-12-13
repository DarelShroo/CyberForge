#!/usr/bin/env python3
"""Comprobaciones del laboratorio «Auditoría interna del decálogo» (IC01).

  python3 verificar.py <actividad>

Cada control de la política (C1–C6) tiene una función que mira el estado REAL
del equipo. «auditoria» compara el informe del alumno con el estado inicial
de este intento (/var/log/lab-ic01/esperado.json); el resto exige que el
control se cumpla ahora. La última línea es el mensaje para el alumno.
"""
import json
import os
import re
import subprocess
import sys
import tarfile
from pathlib import Path

ESTADO = Path("/var/log/lab-ic01")
AUD = Path("/root/auditoria")
ADM = Path("/srv/compartido/administracion")
NOM = "nominas-2026-11.csv"
CABECERA = "empleado;dni;iban;bruto_mensual"
CONTROLES = ("C1", "C2", "C3", "C4", "C5", "C6")
PERSONAS = ("ana", "luis", "becario")


class Falla(Exception):
    pass


def run(cmd, **kw):
    return subprocess.run(cmd, capture_output=True, text=True, **kw)


def esperado():
    return json.loads((ESTADO / "esperado.json").read_text())


# --- C1 ------------------------------------------------------------------------
def c1():
    out = run(["nft", "-j", "list", "ruleset"]).stdout
    try:
        objs = json.loads(out).get("nftables", [])
    except ValueError:
        objs = []
    entradas = [o["chain"] for o in objs if "chain" in o and o["chain"].get("hook") == "input"
                and o["chain"].get("type") == "filter"]
    if not entradas:
        raise Falla("C1: no hay ninguna cadena nftables enganchada a la entrada (hook input): el puesto no tiene cortafuegos.")
    drop = [c for c in entradas if c.get("policy") == "drop"]
    if not drop:
        raise Falla("C1: hay cadena de entrada, pero su política es «accept»: la política exige denegar por defecto (policy drop).")
    for c in drop:
        for o in objs:
            r = o.get("rule")
            if r and r.get("family") == c["family"] and r.get("table") == c["table"] and r.get("chain") == c["name"]:
                if [list(e)[0] for e in r.get("expr", [])] in (["accept"], ["counter", "accept"]):
                    raise Falla(f"C1: la cadena {c['name']} tiene una regla «accept» sin condiciones: anula la política de denegación.")
    return "C1 cumple: la entrada deniega por defecto."


# --- C2 ------------------------------------------------------------------------
def es_agente(proc):
    m = re.search(r"pid=(\d+)", proc)
    try:
        return bool(m) and "/opt/cyberforge/agent.py" in Path(f"/proc/{m.group(1)}/cmdline").read_text(errors="ignore")
    except OSError:
        return False


def c2():
    escucha = []
    for line in run(["ss", "-tulnpH"]).stdout.splitlines():
        cols = line.split()
        if len(cols) < 5:
            continue
        proto, local, proc = cols[0], cols[4], " ".join(cols[6:])
        port = local.rsplit(":", 1)[-1]
        if local.startswith("127.0.0.11:") or (port == "7070" and (es_agente(proc) or not proc)):
            continue
        if proto == "tcp" and port == "22":
            continue
        escucha.append(f"{proto}/{port}")
    if escucha:
        raise Falla(f"C2: el puesto ofrece servicios que la política no permite: {', '.join(escucha)} (mira `ss -tlnp`).")
    for f in sorted(Path("/etc/cron.d").glob("*")):
        for line in f.read_text(errors="replace").splitlines():
            s = line.strip()
            if s and not s.startswith("#") and ("@reboot" in s or "http.server" in s):
                raise Falla(f"C2: {f} sigue arrancando un servicio («{s[:60]}»): volvería en el siguiente arranque.")
    return "C2 cumple: no hay servicios expuestos salvo SSH, y nada vuelve a arrancarlos."


# --- C3 ------------------------------------------------------------------------
def en_claro():
    hallados = []
    for base in (Path("/srv/compartido"), Path("/root"), Path("/home"), Path("/tmp"), Path("/var/tmp")):
        for dirpath, _, files in os.walk(base):
            for n in files:
                p = Path(dirpath) / n
                try:
                    if p.is_file() and not p.is_symlink() and p.stat().st_size < 1_000_000:
                        with open(p, "rb") as fh:
                            if CABECERA.encode() in fh.read(4096):
                                hallados.append(str(p))
                except OSError:
                    pass
    return hallados


def descifra(p):
    env = dict(os.environ, GNUPGHOME=str(ESTADO / "gnupg"))
    r = subprocess.run(["gpg", "--batch", "--quiet", "--pinentry-mode", "loopback", "--passphrase", "",
                        "-d", str(p)], capture_output=True, env=env, timeout=30)
    subprocess.run(["gpgconf", "--kill", "gpg-agent"], env=env, capture_output=True)
    if r.returncode:
        return None
    import hashlib
    return hashlib.sha256(r.stdout).hexdigest()


def c3():
    claro = en_claro()
    if claro:
        raise Falla(f"C3: las nóminas siguen en claro en {', '.join(claro)}: cifra y borra el original de forma segura (shred -u).")
    cand = sorted(ADM.glob(NOM + "*.gpg")) + sorted(ADM.glob(NOM + "*.asc"))
    if not cand:
        raise Falla(f"C3: no hay nóminas cifradas en {ADM} (se espera {NOM}.gpg). ¿Has borrado el original sin cifrarlo?")
    ref = (ESTADO / "nominas.sha256").read_text().strip()
    for p in cand:
        h = descifra(p)
        if h == ref:
            return f"C3 cumple: {p.name} solo lo descifra la clave privada de auditoría y el original en claro ya no está."
    raise Falla(f"C3: {cand[0].name} no se descifra con la clave privada de auditoría o su contenido no es el original: "
                "cifra para el destinatario de clave-auditoria.asc (cifrado asimétrico, no con contraseña).")


# --- C4 ------------------------------------------------------------------------
def logindefs(k):
    m = re.findall(rf"^\s*{k}\s+(\d+)", Path("/etc/login.defs").read_text(), re.M)
    return int(m[-1]) if m else None


def c4():
    sh = {l.split(":")[0]: l.split(":") for l in Path("/etc/shadow").read_text().splitlines() if l.count(":") >= 8}
    vacias = [u for u, f in sh.items() if f[1] == ""]
    if vacias:
        raise Falla(f"C4: hay cuentas sin contraseña: {', '.join(vacias)} (campo vacío en /etc/shadow).")
    faltan = [u for u in PERSONAS if u not in sh]
    if faltan:
        raise Falla(f"C4: has eliminado cuentas de personas ({', '.join(faltan)}): se corrige la configuración, no se borra a la plantilla.")
    mx, mn = logindefs("PASS_MAX_DAYS"), logindefs("PASS_MIN_DAYS")
    if mx is None or mx > 90 or (mn or 0) < 1:
        raise Falla(f"C4: /etc/login.defs tiene PASS_MAX_DAYS={mx} y PASS_MIN_DAYS={mn}: la política pide como máximo 90 y como mínimo 1.")
    humanas = [u for u, f in sh.items() if u in PERSONAS or (u in uids() and 1000 <= uids()[u] < 65534)]
    malas = [u for u in humanas if not sh[u][4].isdigit() or int(sh[u][4]) > 90 or not sh[u][3].isdigit() or int(sh[u][3]) < 1]
    if malas:
        raise Falla(f"C4: login.defs solo afecta a las cuentas nuevas; {', '.join(malas)} sigue con otra caducidad (chage -l). Usa chage -M 90 -m 1.")
    pw = re.findall(r"^\s*minlen\s*=\s*(\d+)", Path("/etc/security/pwquality.conf").read_text(), re.M)
    if not pw or int(pw[-1]) < 12:
        raise Falla("C4: /etc/security/pwquality.conf no fija minlen = 12 o más (la línea por defecto está comentada).")
    return "C4 cumple: ninguna cuenta sin contraseña, caducidad de 90 días y longitud mínima 12."


_UIDS = None


def uids():
    global _UIDS
    if _UIDS is None:
        _UIDS = {l.split(":")[0]: int(l.split(":")[2]) for l in Path("/etc/passwd").read_text().splitlines() if l.count(":") >= 6}
    return _UIDS


# --- C5 ------------------------------------------------------------------------
def c5():
    if not ADM.is_dir():
        raise Falla(f"C5: {ADM} ha desaparecido: la carpeta del departamento se protege, no se borra.")
    import grp
    malos = []
    for p in [ADM, *ADM.rglob("*")]:
        st = p.lstat()
        if st.st_mode & 0o007:
            malos.append(f"{p} ({oct(st.st_mode & 0o777)})")
    if malos:
        raise Falla(f"C5: «otros» aún tienen permisos en: {', '.join(malos[:4])}{' …' if len(malos) > 4 else ''}.")
    if grp.getgrgid(ADM.stat().st_gid).gr_name != "administracion":
        raise Falla(f"C5: {ADM} debe pertenecer al grupo administracion para que el departamento siga trabajando.")
    suid = run(["find", "/usr/local", "-xdev", "-type", "f", "-perm", "/6000"]).stdout.split()
    if suid:
        raise Falla(f"C5: hay binarios SUID/SGID fuera de los del sistema: {', '.join(suid)}.")
    return "C5 cumple: la carpeta solo es del propietario y del grupo, y no quedan SUID en /usr/local."


# --- C6 ------------------------------------------------------------------------
def c6():
    cron = Path("/etc/cron.d/copia-admin")
    lineas = [l.split() for l in (cron.read_text().splitlines() if cron.exists() else []) if l.strip() and not l.strip().startswith("#")]
    ok = [f for f in lineas if len(f) >= 7 and f[5] == "root" and "/usr/local/sbin/copia-admin" in f[6]
          and f[2:5] == ["*", "*", "*"] and re.fullmatch(r"\d+", f[0]) and re.fullmatch(r"\d+", f[1])]
    if not ok:
        raise Falla("C6: /etc/cron.d/copia-admin no programa la copia diaria (minuto hora * * * root /usr/local/sbin/copia-admin).")
    antes = set(Path("/srv/copias").glob("*.tar.gz")) if Path("/srv/copias").is_dir() else set()
    r = run(["/usr/local/sbin/copia-admin"], timeout=60)
    nuevas = sorted(set(Path("/srv/copias").glob("*.tar.gz")) - antes, key=lambda p: p.stat().st_mtime) if Path("/srv/copias").is_dir() else []
    if r.returncode or not nuevas:
        err = (r.stderr.strip().splitlines() or ["sin salida"])[-1]
        raise Falla(f"C6: la prueba de copia ha fallado ({err}): revisa el origen del tar en /usr/local/sbin/copia-admin.")
    copia = nuevas[-1]
    with tarfile.open(copia) as t:
        nombres = t.getnames()
        claro = any(m.isfile() and CABECERA.encode() in (t.extractfile(m).read(4096) or b"") for m in t.getmembers())
    copia.unlink()
    if not any(n.startswith("administracion") and n.endswith(".gpg") for n in nombres):
        raise Falla(f"C6: la copia de prueba no contiene las nóminas cifradas ({', '.join(nombres[:5])}).")
    if claro:
        raise Falla("C6: la copia de prueba guarda las nóminas EN CLARO: cifra primero (C3).")
    return "C6 cumple: la copia diaria está programada y una ejecución de prueba guarda la carpeta (con las nóminas cifradas)."


# --- Actividades -----------------------------------------------------------------
def auditoria():
    inf = AUD / "informe.txt"
    if not inf.is_file():
        raise Falla(f"No existe {inf}: una línea «Cn: CUMPLE» o «Cn: NO CUMPLE» por control y «CUMPLIMIENTO: x/6».")
    txt = inf.read_text(errors="replace")
    exp = esperado()
    errores = 0
    for c in CONTROLES:
        m = re.search(rf"^\s*{c}\s*:\s*(NO\s+CUMPLE|CUMPLE)\b", txt, re.M | re.I)
        if not m:
            raise Falla(f"Falta la línea «{c}: CUMPLE» o «{c}: NO CUMPLE» en el informe.")
        dice = "NO" not in m.group(1).upper()
        if dice != (c in exp["cumple"]):
            errores += 1
    m = re.search(r"^\s*CUMPLIMIENTO\s*:\s*(\d)\s*/\s*6\b", txt, re.M | re.I)
    if not m:
        raise Falla("Falta la línea «CUMPLIMIENTO: x/6» (controles que se cumplían al empezar).")
    if errores:
        raise Falla(f"{errores} de los 6 veredictos no coinciden con el estado del equipo al empezar la auditoría. "
                    "Comprueba cada control con órdenes (nft, ss, ls -l, /etc/shadow, chage, cron), no por intuición.")
    if int(m.group(1)) != len(exp["cumple"]):
        raise Falla(f"Los veredictos son correctos, pero CUMPLIMIENTO no cuadra con ellos ({m.group(1)}/6).")
    return f"Auditoría correcta: {len(exp['cumple'])}/6 controles se cumplían ({', '.join(exp['cumple'])}); no cumplían {', '.join(exp['fallos'])}."


def superficie():
    a = c1()
    b = c2()
    print(a)
    return b


def cuentas():
    print(c4())
    return c5()


def copias():
    try:
        c3()
    except Falla as e:
        raise Falla(f"Antes de dar por buena la copia, las nóminas deben estar protegidas. {e}")
    return c6()


def boletin():
    p = AUD / "boletin.md"
    if not p.is_file():
        raise Falla(f"No existe {p}.")
    t = p.read_text(errors="replace")
    low = t.lower().replace("ú", "u").replace("ó", "o").replace("í", "i").replace("á", "a").replace("é", "e")
    tit = [l.lstrip("#").strip() for l in low.splitlines() if l.startswith("##")]
    for k, nombre in (("ultima hora", "Última hora"), ("prevencion", "Prevención y respaldo"), ("contacto", "Información de contacto")):
        if not any(k in x for x in tit):
            raise Falla(f"Falta una sección «## {nombre}» (estructura de boletín de la unidad).")
    if len(re.findall(r"^\s*[-*]\s+\S", t, re.M)) < 3:
        raise Falla("El boletín necesita al menos tres recomendaciones en forma de lista (- …).")
    if not re.search(r"contrase|clave", low) or not re.search(r"adjunto|enlace", low):
        raise Falla("Incluye al menos las recomendaciones de contraseñas (principio 6) y de enlaces o adjuntos (principio 2).")
    fugas = []
    if re.search(r"\b172\.16\.\d+\.\d+", t) or re.search(r"\b(10|192\.168)\.\d+\.\d+", t):
        fugas.append("direcciones IP internas")
    if re.search(r"pc-admin", low):
        fugas.append("el nombre del equipo")
    if re.search(r"\b(ana|luis|becario)\b", low):
        fugas.append("nombres de cuentas")
    if re.search(r"nominas-2026|/srv/|/etc/", low):
        fugas.append("rutas o ficheros internos")
    if fugas:
        raise Falla(f"La newsletter es EXTERNA (proveedores y clientes) y revela {', '.join(fugas)}: filtra la información.")
    return "Boletín correcto: estructura de la unidad, recomendaciones útiles y sin detalles internos."


ACT = {
    "auditoria": auditoria,
    "superficie": superficie,
    "cifrado": c3,
    "cuentas": cuentas,
    "copias": copias,
    "boletin": boletin,
}


def main():
    act = sys.argv[1] if len(sys.argv) > 1 else ""
    if act not in ACT:
        print(f"Actividad desconocida: {act}")
        sys.exit(2)
    try:
        print(ACT[act]())
    except Falla as e:
        print(str(e))
        sys.exit(1)


if __name__ == "__main__":
    main()
