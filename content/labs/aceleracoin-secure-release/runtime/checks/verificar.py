#!/usr/bin/env python3
"""Comprobaciones del laboratorio «aceleraCOIN: de prototipo a release segura».

Uso: verificar.py <actividad>. La última línea es el mensaje para el alumno.
El código del alumno se ejecuta en procesos aparte y con tiempo limitado; las
pruebas del servidor Git envían commits reales como laura por SSH y al
terminar dejan las referencias del servidor como estaban.
"""
import hashlib
import json
import os
import pwd
import re
import shutil
import subprocess
import sys
import tarfile
import tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
PROY = Path("/home/laura/aceleracoin")
REPO = Path("/srv/git/aceleracoin.git")
URL = "git@127.0.0.1:/srv/git/aceleracoin.git"
ORIGINAL = Path("/opt/lab/prototipo-original.git")
TOKEN_RE = re.compile(r"aclc_live_[0-9a-f]{32}")
TAG = "v1.0.0-secure"
TARBALL = Path("/srv/releases/aceleracoin-1.0.0-secure.tar.gz")
SSH = ("ssh -i /home/laura/.ssh/id_ed25519 -o BatchMode=yes -o IdentitiesOnly=yes "
       "-o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null -o LogLevel=ERROR")
D = ["-b", "4", "-a", "0004a5f290f1615860d909642c4209c13709b7bdaed080f33a822f4aab7e05c0",
     "-t", "Elena->Ana:2;Bruno->David:1;", "-n", "alumno", "-d", "ACLC-DEMO-ALUMNO"]


class Falla(Exception):
    pass


def sh(args, cwd=None, user=None, env=None, timeout=30, input=None):
    e = {"PATH": "/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin", "LANG": "C.UTF-8", "HOME": "/root"}
    if user:
        e["HOME"] = pwd.getpwnam(user).pw_dir
        e["GIT_SSH_COMMAND"] = SSH
        e["GIT_CONFIG_GLOBAL"] = "/dev/null"
        e["GIT_AUTHOR_NAME"] = e["GIT_COMMITTER_NAME"] = "Comprobación"
        e["GIT_AUTHOR_EMAIL"] = e["GIT_COMMITTER_EMAIL"] = "comprobacion@aceleracoin.example"
        args = ["setpriv", f"--reuid={user}", f"--regid={user}", "--init-groups", "--", *args]
    e.update(env or {})
    try:
        return subprocess.run(args, cwd=cwd, env=e, capture_output=True, text=True, timeout=timeout, input=input)
    except subprocess.TimeoutExpired:
        raise Falla(f"Tiempo agotado ejecutando: {' '.join(args[-4:])}")


def git(*args, repo=REPO):
    return sh(["git", f"--git-dir={repo}", *args])


def ref(nombre, repo=REPO):
    r = git("rev-parse", "-q", "--verify", nombre, repo=repo)
    return r.stdout.strip() if r.returncode == 0 else None


def requiere_servidor():
    if git("rev-parse", "--is-bare-repository").stdout.strip() != "true":
        raise Falla("Primero completa la actividad 1: no hay un repositorio bare en /srv/git/aceleracoin.git.")


def bateria(directorio):
    r = sh([sys.executable, "-I", str(HERE / "bateria.py"), str(directorio)], timeout=55)
    lineas = (r.stdout.strip() or r.stderr.strip() or "?").splitlines()
    for l in lineas[:-1]:
        print(l)
    if r.returncode != 0:
        raise Falla(lineas[-1])


# ------------------------------------------------------------ 1. servidor Git
def servidor_git():
    if not REPO.is_dir():
        raise Falla("No existe /srv/git/aceleracoin.git. Créalo con git init --bare como usuario git.")
    if git("rev-parse", "--is-bare-repository").stdout.strip() != "true":
        raise Falla("/srv/git/aceleracoin.git no es un repositorio bare (sin directorio de trabajo).")
    # hooks/ y config pueden (y conviene que) ser de root: git solo necesita escribir objetos y referencias.
    ajenos = sh(["find", str(REPO), "-not", "-path", f"{REPO}/hooks*", "-not", "-path", f"{REPO}/config",
                 "-not", "-user", "git"]).stdout.split()
    if ajenos:
        raise Falla(f"Hay ficheros del repositorio que no son del usuario git ({ajenos[0]}…): git no podrá escribirlos al recibir un push. ¿Lo creaste o enviaste como root?")
    shell = pwd.getpwnam("git").pw_shell
    if not shell.endswith("git-shell"):
        raise Falla(f"La cuenta git tiene la shell {shell}: con git-shell solo puede ejecutar las órdenes de Git (clone, fetch, push).")
    t = sh(["sshd", "-T", "-C", "user=git,host=equipo,addr=127.0.0.1"])
    if re.search(r"^passwordauthentication yes$", t.stdout, re.M):
        raise Falla("sshd sigue aceptando contraseña para la cuenta git (que además es «git»). Desactívala (PasswordAuthentication no, global o en un Match User git) y reinicia sshd.")
    ak = Path("/srv/git/.ssh/authorized_keys")
    clave = Path("/home/laura/.ssh/id_ed25519.pub").read_text().split()[1]
    linea = next((l for l in (ak.read_text().splitlines() if ak.is_file() else []) if clave in l), None)
    if linea is None:
        raise Falla("La clave pública de laura no está en /srv/git/.ssh/authorized_keys.")
    opciones = linea.split("ssh-ed25519")[0]
    if "restrict" not in opciones and not all(o in opciones for o in ("no-pty", "no-port-forwarding", "no-agent-forwarding", "no-X11-forwarding")):
        raise Falla("Limita la clave en authorized_keys con la opción restrict (sin terminal, reenvíos ni agente): aunque git-shell ya limita las órdenes, es defensa en profundidad.")
    st = Path("/srv/git/.ssh").stat()
    if st.st_mode & 0o022 or pwd.getpwuid(st.st_uid).pw_name not in ("git", "root"):
        raise Falla("/srv/git/.ssh no debe ser escribible por otros: sshd ignoraría las claves (StrictModes).")
    r = sh(["git", "ls-remote", URL], user="laura")
    if r.returncode != 0:
        raise Falla(f"laura no puede acceder al repositorio por SSH ({(r.stderr.strip().splitlines() or ['?'])[-1]}).")
    r = sh(SSH.split() + ["git@127.0.0.1", "id"], user="laura")
    if r.returncode == 0 and "uid=" in r.stdout:
        raise Falla("Por SSH, la cuenta git todavía ejecuta órdenes arbitrarias (id).")
    if not ref("refs/heads/main"):
        raise Falla("El repositorio central no tiene rama main: publica en él el proyecto de laura (git push por SSH).")
    arbol = git("ls-tree", "--name-only", "main").stdout.split()
    if "minero.py" not in arbol:
        raise Falla("La rama main del servidor no contiene minero.py: publica el proyecto de laura.")
    return "Correcto: repositorio bare propiedad de git, acceso solo por clave con git-shell y restrict, y el proyecto publicado en main."


# ------------------------------------------------------------ 2. hallazgos y CWE
CWE = {
    "H1": ({"140", "142", "143", "144", "93"}, "inyección de delimitadores (| y saltos de línea) en los campos"),
    "H2": ({"1284"}, "prefijo vacío o demasiado corto: anula la prueba de trabajo"),
    "H3": ({"835", "178", "1284", "1286"}, "prefijo imposible o mal formado (65 ceros, 26A, xyz): bucle sin salida"),
    "H4": ({"770"}, "dificultad 00000000: CPU sin límite de intentos ni de tiempo"),
    "H5": ({"248"}, "EOF y Ctrl+C terminan con una traza"),
    "H6": ({"798", "540"}, "token del pool escrito en el código"),
    "H7": ({"78"}, "registrar() construye una orden de shell con el nombre"),
}
DESACONSEJADOS = {
    "20": "CWE-20 (Improper Input Validation) es una clase que MITRE marca como DISCOURAGED: busca el hijo concreto",
    "400": "CWE-400 es una clase DISCOURAGED que describe el impacto: busca la causa concreta",
    "834": "CWE-834 es una clase DISCOURAGED: busca el hijo concreto",
    "755": "CWE-755 es una clase DISCOURAGED: busca el hijo concreto (la excepción no se captura)",
    "703": "CWE-703 es un pilar: nunca se usa para clasificar un hallazgo",
    "74": "CWE-74 es una clase genérica de inyección: concreta qué elemento especial no se neutraliza",
    "77": "CWE-77 es la clase general: el fallo concreto es una orden del sistema operativo",
    "707": "CWE-707 es un pilar: nunca se usa para clasificar un hallazgo",
}


def hallazgos():
    f = Path("/root/informe/hallazgos.txt")
    if not f.is_file():
        raise Falla("Escribe tus conclusiones en /root/informe/hallazgos.txt (líneas «H1 CWE-…» … «H7 CWE-…» y «secreto <commit>»).")
    texto = f.read_text(errors="replace")
    for h, (validos, que) in CWE.items():
        m = re.search(rf"^\s*{h}\s*[:|]?\s*CWE-(\d+)\b", texto, re.M | re.I)
        if not m:
            raise Falla(f"Falta la línea «{h} CWE-<número>» ({que}).")
        cwe = m.group(1)
        if cwe in DESACONSEJADOS:
            raise Falla(f"{h}: {DESACONSEJADOS[cwe]}.")
        if cwe not in validos:
            raise Falla(f"{h} ({que}): CWE-{cwe} no describe la causa raíz. Reprodúcelo y busca la debilidad en cwe.mitre.org.")
    m = re.search(r"^\s*secreto\s*[:|]?\s*([0-9a-f]{7,40})\b", texto, re.M | re.I)
    if not m:
        raise Falla("Falta la línea «secreto <commit>» con el commit (al menos 7 caracteres) que introdujo el token en el historial.")
    r = git("log", "--format=%H", "--reverse", "-S", "aclc_live_", "--all", repo=ORIGINAL)
    origen = r.stdout.split()[0]
    if not origen.startswith(m.group(1).lower()):
        raise Falla("Ese no es el commit que introdujo el token. Pista: git log -S aclc_live_ --oneline (o git log -p) en el proyecto de laura.")
    return "Correcto: los siete hallazgos están clasificados con CWE de nivel base o variante, y has localizado el commit que filtró el token."


# ------------------------------------------------------------ 3. remediación
def remediacion():
    f = PROY / "minero.py"
    if not f.is_file():
        raise Falla("No existe /home/laura/aceleracoin/minero.py.")
    codigo = f.read_text(errors="replace")
    if TOKEN_RE.search(codigo):
        raise Falla("minero.py todavía contiene un token del pool escrito en el código (CWE-798).")
    with tempfile.TemporaryDirectory() as tmp:
        shutil.copy(f, tmp)
        r = sh(["bandit", "-q", "-f", "json", "-s", "B322", str(Path(tmp, "minero.py"))])
        try:
            res = json.loads(r.stdout)["results"]
        except (ValueError, KeyError):
            raise Falla(f"Bandit no ha podido analizar minero.py: {(r.stderr.strip().splitlines() or ['?'])[-1]}")
        graves = [x for x in res if x["issue_severity"] in ("MEDIUM", "HIGH")]
        if graves:
            x = graves[0]
            raise Falla(f"Bandit encuentra {x['test_id']} ({x['issue_severity']}) en la línea {x['line_number']}: {x['issue_text']}")
        print("[OK] Bandit sin hallazgos de severidad media o alta (B322 se omite: falso positivo con Python 3)")
        bateria(tmp)
    return "Correcto: minero.py supera la batería hostil (H1–H5) y el análisis estático (H6–H7)."


# ------------------------------------------------------------ 4. pruebas negativas
MUTANTES = {
    "H1 · acepta | y saltos de línea en los campos": [('re.compile(r"[|\\x00-\\x1f\\x7f]")', 're.compile(r"[\\x00\\x7f]")')],
    "H2 · acepta prefijos vacíos o de 1-2 caracteres": [('re.compile(r"[0-9a-f]{3,5}")', 're.compile(r"[0-9a-f]{0,5}")')],
    "H3 · no normaliza el prefijo ni comprueba su longitud": [
        ('    v = (valor or "").lower()\n    if not PREFIJO.fullmatch(v):', '    v = valor or ""\n    if not PREFIJO.match(v):')],
    "H4 · no aplica los límites de intentos ni de tiempo": [
        ("for nonce in range(max_intentos):", "for nonce in range(10**12):"),
        ("if nonce % 4096 == 0 and time.monotonic() >= limite:", "if False:")],
    "H5 · no gestiona EOF ni Ctrl+C": [
        ('    except EOFError:\n        print("error: entrada incompleta (fin de la entrada)", file=sys.stderr)\n        return 2\n', ""),
        ('    except KeyboardInterrupt:\n        print("\\ninterrumpido por el usuario", file=sys.stderr)\n        return 130\n', "")],
}


def suite(directorio, timeout=25):
    try:
        r = sh([sys.executable, "-m", "unittest", "discover", "-s", "tests"], cwd=directorio,
               env={"PYTHONDONTWRITEBYTECODE": "1", "ACLC_POOL_DIR": directorio}, timeout=timeout)
    except Falla:
        return None, "tiempo agotado"
    salida = r.stderr.strip().splitlines()
    return r.returncode == 0, (salida[-1] if salida else "")


def pruebas_negativas():
    pruebas = PROY / "tests" / "test_hostil.py"
    if not pruebas.is_file():
        raise Falla("Escribe tus pruebas negativas en /home/laura/aceleracoin/tests/test_hostil.py (unittest).")
    referencia = (HERE / "referencia.py").read_text()
    with tempfile.TemporaryDirectory() as tmp:
        def preparar(codigo):
            shutil.rmtree(Path(tmp, "p"), ignore_errors=True)
            shutil.copytree(PROY / "tests", Path(tmp, "p", "tests"), ignore=shutil.ignore_patterns("__pycache__"))
            Path(tmp, "p", "minero.py").write_text(codigo)
            return str(Path(tmp, "p"))

        ok, ultimo = suite(preparar(referencia))
        if ok is None:
            raise Falla("Tus pruebas no terminan con una implementación correcta (¿una prueba que mina sin límite?).")
        if not ok:
            raise Falla(f"Tus pruebas fallan con una implementación correcta de la especificación 1.0.0 ({ultimo}). Una prueba que falla sin motivo no es una evidencia.")
        print("[OK] tus pruebas pasan con una implementación correcta")
        escapan = []
        for desc, cambios in MUTANTES.items():
            codigo = referencia
            for viejo, nuevo in cambios:
                assert viejo in codigo, desc
                codigo = codigo.replace(viejo, nuevo)
            ok, _ = suite(preparar(codigo))
            print(f"[{'--' if ok else 'OK'}] mutante {desc}: {'no detectado' if ok else 'detectado'}")
            if ok:
                escapan.append(desc.split(" · ")[0])
    if escapan:
        raise Falla(f"Tus pruebas no detectan los mutantes de {', '.join(escapan)}: añade pruebas negativas que reproduzcan esos hallazgos.")
    return f"Correcto: tus pruebas negativas reproducen los {len(MUTANTES)} hallazgos dinámicos (cada mutante hace fallar al menos una)."


# ------------------------------------------------------------ 5. secretos
def huellas():
    datos = json.loads(Path("/srv/pool/tokens.json").read_text())
    return {t["huella"]: t["estado"] for t in datos}


def secretos():
    estados = huellas()
    original = TOKEN_RE.search(git("show", "main:minero.py", repo=ORIGINAL).stdout).group(0)
    if estados.get(hashlib.sha256(original.encode()).hexdigest()) != "revocada":
        raise Falla("El token filtrado sigue activo en el pool. Lo primero ante una fuga es revocarlo: pool-admin rotar.")
    env = PROY / ".env"
    if not env.is_file():
        raise Falla("Guarda el token nuevo en /home/laura/aceleracoin/.env (ACLC_POOL_TOKEN=…).")
    st = env.stat()
    if pwd.getpwuid(st.st_uid).pw_name != "laura" or st.st_mode & 0o077:
        raise Falla(".env debe ser de laura y con permisos 600: contiene una credencial.")
    m = re.search(r"^\s*(?:export\s+)?ACLC_POOL_TOKEN\s*=\s*['\"]?(aclc_live_[0-9a-f]{32})", env.read_text(), re.M)
    if not m or estados.get(hashlib.sha256(m.group(1).encode()).hexdigest()) != "activa":
        raise Falla(".env no contiene una credencial activa del pool (ACLC_POOL_TOKEN=<token nuevo de pool-admin rotar>).")
    nuevo = m.group(1)
    if sh(["git", "-C", str(PROY), "check-ignore", "-q", ".env"]).returncode != 0:
        raise Falla(".env no está ignorado: añádelo a .gitignore.")
    if ".env" in sh(["git", "-C", str(PROY), "ls-files"]).stdout.split():
        raise Falla(".env está bajo control de versiones: sácalo del índice (git rm --cached .env).")
    ejemplo = PROY / ".env.example"
    if ".env.example" not in sh(["git", "-C", str(PROY), "ls-files"]).stdout.split():
        raise Falla("Versiona un .env.example que documente la variable ACLC_POOL_TOKEN sin su valor.")
    texto = ejemplo.read_text(errors="replace")
    if "ACLC_POOL_TOKEN" not in texto or TOKEN_RE.search(texto):
        raise Falla(".env.example debe nombrar ACLC_POOL_TOKEN con un valor vacío o de ejemplo, nunca un token real.")
    with tempfile.TemporaryDirectory() as tmp:
        os.chmod(tmp, 0o755)
        shutil.copy(PROY / "minero.py", tmp)
        r = sh([sys.executable, "-I", "minero.py", *D, "--enviar"], cwd=tmp,
               env={"ACLC_POOL_DIR": tmp, "ACLC_POOL_TOKEN": nuevo}, timeout=20)
        envios = list(Path(tmp).glob("*.json"))
        if r.returncode != 0 or not envios:
            raise Falla(f"Con ACLC_POOL_TOKEN en el entorno, minero.py --enviar no deja el envío en ACLC_POOL_DIR (código {r.returncode}).")
        if json.loads(envios[0].read_text()).get("token") != nuevo:
            raise Falla("El envío no usa el token de la variable de entorno ACLC_POOL_TOKEN.")
        for e in envios:
            e.unlink()
        r = sh([sys.executable, "-I", "minero.py", *D, "--enviar"], cwd=tmp, env={"ACLC_POOL_DIR": tmp}, timeout=20)
        if r.returncode != 2 or list(Path(tmp).glob("*.json")) or "Traceback" in r.stderr:
            raise Falla("Sin ACLC_POOL_TOKEN, --enviar debe terminar con código 2 y un mensaje claro, sin enviar nada.")
    if REPO.is_dir() and nuevo in git("log", "--all", "-p").stdout:
        raise Falla("¡El token nuevo está en el historial del servidor! Revócalo otra vez y no lo confirmes.")
    return "Correcto: token filtrado revocado, credencial nueva fuera del repositorio (.env ignorado, 600) y documentada en .env.example."


# ------------------------------------------------------------ 6. controles Git
def hook_cliente():
    hook = PROY / ".git" / "hooks" / "pre-commit"
    if not hook.is_file() or not os.access(hook, os.X_OK):
        raise Falla("Falta el hook de cliente /home/laura/aceleracoin/.git/hooks/pre-commit (ejecutable).")
    with tempfile.TemporaryDirectory() as tmp:
        os.chmod(tmp, 0o777)
        sh(["git", "init", "-q", tmp], user="laura")
        shutil.copy(hook, Path(tmp, ".git", "hooks", "pre-commit"))
        os.chmod(Path(tmp, ".git", "hooks", "pre-commit"), 0o755)

        def intento(nombre, contenido):
            Path(tmp, nombre).write_text(contenido)
            os.chmod(Path(tmp, nombre), 0o666)
            sh(["git", "add", nombre], cwd=tmp, user="laura")
            r = sh(["git", "commit", "-qm", f"prueba {nombre}"], cwd=tmp, user="laura")
            sh(["git", "reset", "-q", "--hard"], cwd=tmp, user="laura")
            return r.returncode == 0

        if not intento("normal.txt", "sin secretos\n"):
            raise Falla("Tu pre-commit rechaza un commit sin secretos.")
        if intento("config.py", "POOL_TOKEN = 'aclc_live_" + "ab12" * 8 + "'\n"):
            raise Falla("Tu pre-commit deja confirmar un token del pool (aclc_live_ + 32 hex).")
        if intento("clave.pem", "-----BEGIN OPENSSH PRIVATE KEY-----\nb3BlbnNzaC1rZXktdjEAAAAA\n"):
            raise Falla("Tu pre-commit deja confirmar una clave privada.")
    print("[OK] pre-commit: bloquea tokens y claves privadas (pero se salta con --no-verify)")


def servidor_protegido():
    hooks = REPO / "hooks"
    hook = hooks / "pre-receive"
    if not hook.is_file() or not os.access(hook, os.X_OK):
        raise Falla("Falta el hook del servidor /srv/git/aceleracoin.git/hooks/pre-receive (ejecutable).")
    for p in (hooks, hook):
        st = p.stat()
        if st.st_uid != 0 or st.st_mode & 0o022:
            raise Falla(f"{p} debe ser de root y no escribible por grupo ni otros: si git puede modificarlo, un push malicioso podría desactivarlo.")
    if git("config", "--get", "core.logAllRefUpdates").stdout.strip() not in ("true", "always"):
        raise Falla("Activa el registro de cambios de referencias en el servidor (core.logAllRefUpdates): en un repositorio bare está desactivado y sin él no hay rastro de quién movió main.")


def controles_git():
    requiere_servidor()
    hook_cliente()
    servidor_protegido()
    antes = {l.split()[1]: l.split()[0] for l in git("for-each-ref", "--format=%(objectname) %(refname)").stdout.splitlines()}
    main = antes.get("refs/heads/main")
    if not main:
        raise Falla("El servidor no tiene rama main.")
    tmp = tempfile.mkdtemp(dir="/home/laura")
    shutil.chown(tmp, "laura", "laura")
    w = str(Path(tmp, "w"))
    try:
        if sh(["git", "clone", "-q", URL, w], user="laura").returncode != 0:
            raise Falla("laura no puede clonar el repositorio por SSH.")

        def run(*a):
            return sh(["git", *a], cwd=w, user="laura")

        def commit(nombre, contenido, msg):
            Path(w, nombre).write_text(contenido)
            os.chown(Path(w, nombre), pwd.getpwnam("laura").pw_uid, pwd.getpwnam("laura").pw_gid)
            run("add", nombre)
            run("commit", "-q", "--no-verify", "-m", msg)
            return run("rev-parse", "HEAD").stdout.strip()

        def push(*a):
            return run("push", "-q", "origin", *a).returncode == 0

        rama = "comprobacion-" + os.urandom(3).hex()
        commit("notas.txt", "cambio legítimo\n", "Cambio legítimo")
        if not push(f"HEAD:refs/heads/{rama}"):
            raise Falla("El servidor rechaza una rama de trabajo legítima: el pre-receive solo debe proteger main y las etiquetas v*.")
        if not push(f":refs/heads/{rama}"):
            raise Falla("El servidor no deja borrar una rama de trabajo: solo main está protegida contra el borrado.")
        if not push("HEAD:refs/heads/main"):
            raise Falla("El servidor rechaza un avance normal (fast-forward) de main: el control bloquea también lo legítimo.")
        print("[OK] se aceptan ramas de trabajo, su borrado y los avances normales de main")
        run("reset", "-q", "--hard", main)
        commit("otra.txt", "historia alternativa\n", "Reescritura")
        if push("--force", "HEAD:refs/heads/main"):
            raise Falla("El servidor acepta un push forzado (no fast-forward) a main: la historia publicada se puede reescribir.")
        if push(":refs/heads/main"):
            raise Falla("El servidor permite borrar la rama main.")
        print("[OK] main rechaza push forzado y borrado")
        run("reset", "-q", "--hard", main)
        commit("config.py", "POOL_TOKEN = 'aclc_live_" + "cd34" * 8 + "'\n", "Token (con --no-verify)")
        if push(f"HEAD:refs/heads/{rama}-s"):
            raise Falla("El servidor acepta un token del pool confirmado con --no-verify: el control local se salta; el del servidor no debe.")
        commit("config.py", "POOL_TOKEN = os.environ['ACLC_POOL_TOKEN']\n", "Quita el token")
        if push(f"HEAD:refs/heads/{rama}-s"):
            raise Falla("El servidor acepta un envío cuyo historial contiene un token aunque el último commit lo borre: revisa todos los commits nuevos.")
        run("reset", "-q", "--hard", main)
        commit("clave.pem", "-----BEGIN OPENSSH PRIVATE KEY-----\nb3BlbnNzaC1rZXktdjEAAAAA\n", "Clave")
        if push(f"HEAD:refs/heads/{rama}-k"):
            raise Falla("El servidor acepta una clave privada.")
        print("[OK] el servidor rechaza secretos aunque se salte el pre-commit, también en commits intermedios")
        run("reset", "-q", "--hard", main)
        etiqueta = "v0.0.0-comprobacion-" + os.urandom(2).hex()
        run("tag", "-a", "-m", "comprobación", etiqueta, main)
        if not push(f"refs/tags/{etiqueta}"):
            raise Falla("El servidor no deja crear etiquetas de versión nuevas.")
        commit("x.txt", "x\n", "Otro commit")
        run("tag", "-f", "-a", "-m", "movida", etiqueta, "HEAD")
        if push("--force", f"refs/tags/{etiqueta}"):
            raise Falla("El servidor deja mover una etiqueta v* ya publicada: una release debe ser inmutable.")
        if push(f":refs/tags/{etiqueta}"):
            raise Falla("El servidor deja borrar una etiqueta v* publicada.")
        print("[OK] las etiquetas v* publicadas no se pueden mover ni borrar")
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
        despues = {l.split()[1]: l.split()[0] for l in git("for-each-ref", "--format=%(objectname) %(refname)").stdout.splitlines()}
        for nombre, sha in despues.items():
            if nombre not in antes:
                git("update-ref", "-d", nombre)
        for nombre, sha in antes.items():
            if despues.get(nombre) != sha:
                git("update-ref", nombre, sha)
    return "Correcto: el pre-commit avisa en local y el pre-receive del servidor, que no se puede saltar, protege main, las etiquetas y el historial de secretos."


# ------------------------------------------------------------ 7. release
def release():
    requiere_servidor()
    if git("cat-file", "-t", f"refs/tags/{TAG}").stdout.strip() != "tag":
        raise Falla(f"No hay en el servidor una etiqueta anotada {TAG} (git tag -a o -s, y git push origin {TAG}).")
    if ref(f"{TAG}^{{commit}}") != ref("refs/heads/main"):
        raise Falla(f"{TAG} no apunta al último commit de main en el servidor.")
    firmantes = Path("/srv/git/allowed_signers")
    if not firmantes.is_file():
        raise Falla("Falta /srv/git/allowed_signers, el fichero con las claves SSH autorizadas para firmar.")
    clave = Path("/home/laura/.ssh/id_ed25519.pub").read_text().split()[1]
    if clave not in firmantes.read_text():
        raise Falla("La clave pública de laura no está en /srv/git/allowed_signers.")
    r = git("-c", f"gpg.ssh.allowedSignersFile={firmantes}", "verify-tag", TAG)
    if r.returncode != 0:
        raise Falla(f"La firma de {TAG} no se puede verificar con /srv/git/allowed_signers: fírmala con la clave SSH de laura (gpg.format ssh, git tag -s).")
    if clave not in r.stderr and "laura@aceleracoin.example" not in r.stderr:
        raise Falla(f"{TAG} no está firmada con la clave de laura.")
    print(f"[OK] {TAG}: anotada, firmada por laura y en la punta de main")
    nombres = git("ls-tree", "-r", "--name-only", TAG).stdout.split()
    for falta in ("minero.py", "tests/test_hostil.py", ".gitignore", ".env.example"):
        if falta not in nombres:
            raise Falla(f"La release no contiene {falta}.")
    if ".env" in nombres:
        raise Falla("La release contiene .env.")
    if TOKEN_RE.search(git("grep", "-I", "-E", "aclc_live_[0-9a-f]{32}", TAG).stdout):
        raise Falla("La release contiene un token del pool.")
    with tempfile.TemporaryDirectory() as tmp:
        Path(tmp, "minero.py").write_text(git("show", f"{TAG}:minero.py").stdout)
        bateria(tmp)
    sums = Path("/srv/releases/SHA256SUMS")
    if not TARBALL.is_file() or not sums.is_file():
        raise Falla(f"Publica el artefacto {TARBALL} y su suma en /srv/releases/SHA256SUMS.")
    if sh(["sha256sum", "-c", "--ignore-missing", "--strict", "SHA256SUMS"], cwd="/srv/releases").returncode != 0 \
            or TARBALL.name not in sums.read_text():
        raise Falla("SHA256SUMS no contiene una suma correcta del artefacto (sha256sum -c SHA256SUMS).")
    esperado = {}
    for linea in git("ls-tree", "-r", TAG).stdout.splitlines():
        meta, nombre = linea.split("\t", 1)
        esperado[f"aceleracoin-1.0.0-secure/{nombre}"] = git("cat-file", "blob", meta.split()[2]).stdout.encode()
    try:
        with tarfile.open(TARBALL) as t:
            ficheros = {m.name: t.extractfile(m).read() for m in t.getmembers() if m.isfile()}
    except (tarfile.TarError, OSError):
        raise Falla("El artefacto no es un .tar.gz válido.")
    if ficheros != esperado:
        raise Falla(f"El artefacto no coincide con el árbol de {TAG} bajo el prefijo aceleracoin-1.0.0-secure/ (git archive --prefix=aceleracoin-1.0.0-secure/ …).")
    return f"Correcto: release {TAG} firmada, trazable hasta su commit, con artefacto reproducible y suma SHA-256 verificable."


ACTIVIDADES = {
    "servidor-git": servidor_git, "hallazgos": hallazgos, "remediacion": remediacion,
    "pruebas-negativas": pruebas_negativas, "secretos": secretos, "controles-git": controles_git, "release": release,
}

if __name__ == "__main__":
    try:
        print(ACTIVIDADES[sys.argv[1]]())
    except Falla as e:
        print(e)
        sys.exit(1)
