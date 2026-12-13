#!/usr/bin/env python3
"""Comprobaciones del laboratorio «Integración y despliegue continuos seguros» (PPS05).

Uso: verificar.py <actividad>. La última línea es el mensaje para el alumno;
sale con 0 si la actividad está superada. Las comprobaciones actúan como el
equipo (su - ana / luis / becario) contra el repositorio y la cadena de
despliegue reales. Las ramas de prueba se borran al terminar y los cambios en
main se deshacen con un commit de reversión, como se haría en un equipo.
"""
import os
import random
import shutil
import stat
import string
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.request
from pathlib import Path

REPO = Path("/srv/git/nomina.git")
CI = Path("/srv/ci")
APP = Path("/srv/app")
SERVICIO = "http://127.0.0.1:8090"
MARCA = "cf-verif"


class Fallo(Exception):
    pass


def sh(cmd, usuario=None, timeout=90):
    """(código, salida) de una orden, como root o como `usuario`."""
    args = ["su", "-", usuario, "-c", cmd] if usuario else ["bash", "-c", cmd]
    try:
        r = subprocess.run(args, capture_output=True, text=True, timeout=timeout)
    except subprocess.TimeoutExpired:
        return 124, f"tiempo agotado: {cmd}"
    return r.returncode, (r.stdout + r.stderr).strip()


def git(*args, repo=REPO):
    r = subprocess.run(["git", f"--git-dir={repo}", *args], capture_output=True, text=True)
    return r.stdout.strip() if r.returncode == 0 else None


def rnd(n=6):
    return "".join(random.choice(string.ascii_lowercase + string.digits) for _ in range(n))


class Trabajo:
    """Copia de trabajo temporal: el commit lo prepara root y lo envía `usuario`."""

    def __init__(self, usuario, repo=REPO, base="main"):
        self.usuario, self.repo = usuario, repo
        self.dir = Path(tempfile.mkdtemp(prefix=f"{MARCA}-", dir="/tmp"))
        os.chmod(self.dir, 0o755)
        r = subprocess.run(["git", "clone", "-q", str(repo), str(self.dir / "w")], capture_output=True, text=True)
        if r.returncode:
            raise Fallo(f"No se puede clonar {repo}: {r.stderr.strip()}")
        self.w = self.dir / "w"
        self.g("checkout", "-q", base)

    def g(self, *args):
        r = subprocess.run(["git", "-C", str(self.w), "-c", f"user.name={self.usuario}",
                            "-c", f"user.email={self.usuario}@empresa.example", *args], capture_output=True, text=True)
        if r.returncode:
            raise Fallo(f"git {' '.join(args)}: {r.stderr.strip()}")
        return r.stdout.strip()

    def commit(self, cambios, mensaje):
        for ruta, contenido in cambios.items():
            f = self.w / ruta
            f.parent.mkdir(parents=True, exist_ok=True)
            f.write_text(contenido)
        self.g("add", "-A")
        self.g("commit", "-qm", f"{mensaje} [{MARCA}]")
        return self.g("rev-parse", "HEAD")

    def restaurar(self, sha, mensaje):
        self.g("checkout", "-q", sha, "--", ".")
        self.g("add", "-A")
        self.g("commit", "-qm", f"{mensaje} [{MARCA}]")
        return self.g("rev-parse", "HEAD")

    def push(self, rama):
        subprocess.run(["chown", "-R", self.usuario, str(self.dir)])
        return sh(f"cd {self.w} && git push -q origin HEAD:refs/heads/{rama} 2>&1", self.usuario)

    def cerrar(self):
        shutil.rmtree(self.dir, ignore_errors=True)


def borrar_ramas(repo=REPO):
    for ref in (git("for-each-ref", "--format=%(refname)", "refs/heads/", repo=repo) or "").split():
        if MARCA in ref:
            git("update-ref", "-d", ref, repo=repo)


def http(ruta):
    try:
        with urllib.request.urlopen(SERVICIO + ruta, timeout=3) as r:
            return r.status, r.read().decode().strip()
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode().strip()
    except OSError:
        return None, ""


def esperar(condicion, segundos):
    fin = time.time() + segundos
    while time.time() < fin:
        if condicion():
            return True
        time.sleep(0.5)
    return condicion()


def actual():
    return os.path.realpath(APP / "actual")


# ------------------------------------------------------------ permisos-repo
def permisos_repo():
    escribibles = [p for p in REPO.rglob("*") if p.lstat().st_mode & stat.S_IWOTH and not p.is_symlink()]
    if REPO.stat().st_mode & stat.S_IWOTH or escribibles:
        raise Fallo(f"El repositorio sigue siendo escribible por cualquier usuario ({len(escribibles) or 1} rutas con permiso de escritura para «otros»).")
    hook = REPO / "hooks/pre-receive"
    if not hook.is_file() or not os.access(hook, os.X_OK):
        raise Fallo("No hay un hook pre-receive ejecutable que proteja la rama main.")
    st = hook.stat()
    if st.st_uid != 0 or st.st_mode & (stat.S_IWGRP | stat.S_IWOTH) or (REPO / "hooks").stat().st_mode & (stat.S_IWGRP | stat.S_IWOTH):
        raise Fallo("El hook pre-receive (o la carpeta hooks) lo pueden modificar los desarrolladores: luis podría desactivar la protección. Debe ser de root y no escribible por el grupo.")
    compartido = (git("config", "core.sharedRepository") or "").lower()
    if compartido not in ("group", "true", "1", "all", "world", "everybody", "2") and not (
            compartido.startswith("0") and len(compartido) == 4 and int(compartido[2]) & 2):
        raise Fallo("Falta core.sharedRepository = group: los objetos que suba un miembro del equipo no los podrán escribir los demás.")
    copia = REPO.parent / f".{MARCA}-{rnd()}.git"
    subprocess.run(["cp", "-a", str(REPO), str(copia)], check=True)
    (copia / "hooks/post-receive").unlink(missing_ok=True)
    try:
        b = Path(tempfile.mkdtemp(prefix=f"{MARCA}-", dir="/tmp"))
        subprocess.run(["chown", "becario", str(b)])
        rc, out = sh(f"git clone -q {copia} {b}/w", "becario")
        if rc:
            raise Fallo(f"El becario no puede ni consultar el código (git clone falla): {out.splitlines()[-1] if out else ''}")
        subprocess.run(["chmod", "-R", "a+rwX", str(b)])
        rc, _ = sh(f"cd {b}/w && git -c user.name=b -c user.email=b@x commit -q --allow-empty -m prueba && git push -q origin HEAD:refs/heads/{MARCA}-becario", "becario")
        shutil.rmtree(b, ignore_errors=True)
        if rc == 0:
            raise Fallo("El becario puede enviar cambios al repositorio: solo debe poder leer.")
        t = Trabajo("luis", copia)
        try:
            t.commit({"NOTAS.md": "Rama de luis\n"}, "Nueva función")
            rc, out = t.push(f"{MARCA}-luis")
            if rc:
                raise Fallo(f"luis (desarrollador) no puede enviar su rama de trabajo: {out.splitlines()[-1] if out else ''}")
            rc, _ = t.push("main")
            if rc == 0:
                raise Fallo("luis puede escribir directamente en main: solo el grupo integradores debe poder hacerlo.")
        finally:
            t.cerrar()
        t = Trabajo("ana", copia)
        try:
            t.commit({"NOTAS.md": "Integrado por ana\n"}, "Integración")
            rc, out = t.push("main")
            if rc:
                raise Fallo(f"ana (integradora) no puede actualizar main: {out.splitlines()[-1] if out else ''}")
        finally:
            t.cerrar()
        t = Trabajo("luis", copia)
        try:
            t.commit({"NOTAS2.md": "Otra rama\n"}, "Otra función")
            rc, out = t.push(f"{MARCA}-luis2")
            if rc:
                raise Fallo("Después de que ana envíe, luis ya no puede escribir: los objetos nuevos no quedan con permiso de grupo (core.sharedRepository = group).")
        finally:
            t.cerrar()
    finally:
        shutil.rmtree(copia, ignore_errors=True)
    return "Repositorio con roles: el becario solo lee, los desarrolladores trabajan en sus ramas y solo integradores actualiza main; el hook no lo pueden tocar."


# ------------------------------------------------------ integracion-continua
ROTO = "def neto(bruto, irpf, seguridad_social=6.35):\n    return bruto\n"


def integracion_continua():
    hook = REPO / "hooks/post-receive"
    if not hook.is_file() or not os.access(hook, os.X_OK):
        raise Fallo("No hay un hook post-receive ejecutable que lance la integración continua.")
    antes = actual()
    t = Trabajo("luis")
    try:
        bueno = t.commit({"README.md": (t.w / "README.md").read_text() + f"\nRevisión {rnd()}.\n"}, "Documentación")
        rc, out = t.push(f"{MARCA}-ci-ok")
        if rc:
            raise Fallo(f"No se puede enviar una rama de prueba como luis: {out.splitlines()[-1] if out else ''}")
        if not esperar(lambda: (CI / "estado" / bueno).is_file(), 30):
            raise Fallo("Tras enviar un commit, la integración continua no lo ha probado (no aparece /srv/ci/estado/<commit>). El post-receive debe llamar a ci-ejecutar con cada commit recibido.")
        if (CI / "estado" / bueno).read_text().strip() != "ok":
            raise Fallo("Un commit correcto aparece como fallido en la CI.")
        t.g("checkout", "-q", "main")
        malo = t.commit({"calculo.py": ROTO}, "Simplificar el cálculo")
        t.push(f"{MARCA}-ci-ko")
        if not esperar(lambda: (CI / "estado" / malo).is_file(), 30) or (CI / "estado" / malo).read_text().strip() != "fallo":
            raise Fallo("Un commit que rompe las pruebas no queda marcado como «fallo» por la CI.")
    finally:
        t.cerrar()
        borrar_ramas()
    if esperar(lambda: actual() != antes, 6):
        raise Fallo("Se ha desplegado una rama de trabajo: solo debe desplegarse main.")
    return "Integración continua conectada al repositorio: cada commit recibido se prueba en limpio y queda su resultado; las ramas no se despliegan."


# ----------------------------------------------------------------- secretos
def secretos():
    clave_aws = "AKIA" + "".join(random.choice(string.ascii_uppercase + string.digits) for _ in range(16))
    privada = "-----BEGIN OPENSSH PRIVATE KEY-----\nb3BlbnNzaC1rZXktdjEAAAAABG5vbmUAAAAEbm9uZQAAAAAAAAAB\n-----END OPENSSH PRIVATE KEY-----\n"
    casos = [
        ("una clave de acceso de AWS", {"config/produccion.env": f"AWS_ACCESS_KEY_ID={clave_aws}\n"}),
        ("una clave privada", {"despliegue/id_ed25519": privada}),
        ("una contraseña escrita en el código", {"bd.py": 'password = "Nominas-2026!"\n'}),
    ]
    try:
        for nombre, cambios in casos:
            t = Trabajo("luis")
            try:
                t.commit(cambios, "Configuración")
                rc, _ = t.push(f"{MARCA}-sec-{rnd()}")
            finally:
                t.cerrar()
            if rc == 0:
                raise Fallo(f"El repositorio acepta un commit con {nombre}: el pre-receive debe rechazarlo.")
        t = Trabajo("luis")
        try:
            t.commit({"config/produccion.env": f"AWS_ACCESS_KEY_ID={clave_aws}\n"}, "Probar la conexión")
            t.commit({"config/produccion.env": "AWS_ACCESS_KEY_ID=${AWS_ACCESS_KEY_ID}\n"}, "Quitar la clave")
            rc, _ = t.push(f"{MARCA}-sec-hist")
        finally:
            t.cerrar()
        if rc == 0:
            raise Fallo("Se acepta una clave que se añade en un commit y se borra en el siguiente: sigue en el historial. Revisa todos los commits nuevos, no solo el último.")
        t = Trabajo("luis")
        try:
            t.commit({"README.md": (t.w / "README.md").read_text() + "\nLas credenciales se leen de variables de entorno (NOMINA_DB_PASSWORD).\n"}, "Documentar credenciales")
            rc, out = t.push(f"{MARCA}-sec-ok")
        finally:
            t.cerrar()
        if rc:
            raise Fallo(f"Se rechaza un commit legítimo que solo menciona una variable de entorno: el filtro es demasiado amplio. {out.splitlines()[-1] if out else ''}")
    finally:
        borrar_ramas()
    return "Control de secretos en el repositorio: se rechazan claves de AWS, claves privadas y contraseñas en el código, también si se borran en un commit posterior."


# --------------------------------------------------------------- despliegue
def desplegar_y_esperar(t, cambios, mensaje, condicion, segundos=25):
    sha = t.commit(cambios, mensaje)
    rc, out = t.push("main")
    if rc:
        raise Fallo(f"ana no puede enviar a main: {out.splitlines()[-1] if out else ''}")
    return sha, esperar(condicion, segundos)


def foto():
    """Estado de producción antes de una comprobación que envía commits a main."""
    rel = APP / "releases"
    return {"main": git("rev-parse", "main"), "actual": actual(),
            "releases": set(os.listdir(rel)) if rel.is_dir() else set()}


def restaurar(t, f):
    """Devuelve main, /srv/app/actual y las versiones a como estaban, sin
    commits nuevos (un commit de reversión lanzaría otro despliegue que se
    cruzaría con la comprobación siguiente)."""
    t.cerrar()
    cola = CI / "cola"
    esperar(lambda: not cola.is_dir() or not any(cola.iterdir()), 15)
    time.sleep(1)
    if git("rev-parse", "main") != f["main"]:
        sh(f"git --git-dir={REPO} update-ref refs/heads/main {f['main']}", usuario="ana")
    if actual() != f["actual"] and os.path.isdir(f["actual"]):
        tmp = APP / f".actual-{MARCA}"
        sh(f"ln -sfn {f['actual']} {tmp} && mv -Tf {tmp} {APP / 'actual'} && app-reiniciar")
    rel = APP / "releases"
    if rel.is_dir():
        for nombre in set(os.listdir(rel)) - f["releases"]:
            if str(rel / nombre) != actual():
                shutil.rmtree(rel / nombre, ignore_errors=True)


def despliegue():
    script = CI / "desplegar.sh"
    if not script.is_file() or not os.access(script, os.X_OK):
        raise Fallo("No existe /srv/ci/desplegar.sh ejecutable.")
    f = foto()
    previa = f["actual"]
    _, version0 = http("/version")
    t = Trabajo("ana")
    try:
        nueva = f"1.5.0-{rnd()}"
        sha, ok = desplegar_y_esperar(t, {"VERSION": nueva + "\n"}, f"Versión {nueva}", lambda: http("/version")[1] == nueva)
        if not ok:
            raise Fallo(f"Tras enviar a main un commit correcto, producción no pasa a la versión {nueva} en 25 s. Revisa /srv/ci/despliegues.log: el post-receive debe dejar el commit en /srv/ci/cola si la CI va bien, y desplegar.sh instalarlo y reiniciar el servicio.")
        if actual() != str(APP / "releases" / sha):
            raise Fallo(f"El servicio responde con la versión nueva, pero /srv/app/actual no apunta a /srv/app/releases/{sha}.")
        if not os.path.isdir(previa):
            raise Fallo("Al desplegar se ha borrado la versión anterior: hay que conservarla para poder volver atrás.")
        _, ok = desplegar_y_esperar(t, {"calculo.py": ROTO, "VERSION": "rota\n"}, "Cambio sin probar", lambda: http("/version")[1] == "rota", 10)
        if ok:
            raise Fallo("Se ha desplegado un commit cuyas pruebas fallan: solo debe desplegarse si la CI da «ok».")
        if http("/version")[1] != nueva:
            raise Fallo("Tras un commit con pruebas fallidas, producción ha dejado de servir la última versión buena.")
    finally:
        restaurar(t, f)
    return "Despliegue continuo: cada commit de main que pasa la CI se instala en /srv/app/releases y se activa; los que fallan no llegan a producción."


# ---------------------------------------------------------- autorreparacion
def pid_servicio():
    """PID del servicio (proceso vivo de nomina cuya orden es exactamente «python3 app.py»)."""
    _, out = sh("ps -u nomina -o pid=,stat=,args=")
    for linea in out.splitlines():
        pid, estado, orden = (linea.split(None, 2) + ["", ""])[:3]
        if orden.strip() == "python3 app.py" and not estado.startswith("Z"):
            return pid
    return None


def autorreparacion():
    pid = pid_servicio()
    if not pid or http("/salud")[0] != 200:
        raise Fallo("El servicio de nóminas no está en marcha ahora mismo: arráncalo (app-reiniciar) antes de comprobar.")
    subprocess.run(["kill", "-9", pid])
    if not esperar(lambda: http("/salud")[0] == 200 and pid_servicio() not in (None, pid), 12):
        sh("app-reiniciar")
        raise Fallo("Si el servicio se cae, nadie lo vuelve a arrancar: hace falta un vigilante que compruebe /salud y lo reinicie (lo he arrancado yo para seguir).")
    f = foto()
    previa = f["actual"]
    _, version0 = http("/version")
    t = Trabajo("ana")
    try:
        sha = t.commit({"config.json": '{\n  "seguridad_social": 6.35\n}\n', "VERSION": "sin-configuracion\n"}, "Ajustar configuración")
        rc, out = t.push("main")
        if rc:
            raise Fallo(f"ana no puede enviar a main: {out.splitlines()[-1] if out else ''}")
        llegado = esperar(lambda: (APP / "releases" / sha).is_dir() or http("/version")[1] == "sin-configuracion", 20)
        if not llegado:
            raise Fallo("Un commit que pasa las pruebas no se ha llegado a desplegar: revisa primero la actividad de despliegue.")
        esperar(lambda: http("/version")[1] == version0 and http("/salud")[0] == 200 and actual() == previa, 15)
        if http("/version")[1] == "sin-configuracion" or http("/salud")[0] != 200:
            raise Fallo("Se ha quedado en producción una versión que no supera /salud. desplegar.sh debe comprobar /salud tras reiniciar y, si falla, volver a la versión anterior.")
        if actual() != previa:
            raise Fallo("El servicio funciona, pero /srv/app/actual no ha vuelto a la versión anterior.")
    finally:
        restaurar(t, f)
    return "El sistema reacciona solo a los fallos: el vigilante reinicia el servicio caído y un despliegue que no supera /salud vuelve a la versión anterior."


# ------------------------------------------------------------- recuperacion
def recuperacion():
    bundle = Path("/srv/copias/nomina.bundle")
    if not bundle.is_file():
        raise Fallo("No existe la copia /srv/copias/nomina.bundle (git bundle create … --all).")
    rc, out = sh(f"git --git-dir={REPO} bundle verify {bundle}")
    if rc:
        raise Fallo(f"La copia no es un bundle válido de este repositorio: {out.splitlines()[-1] if out else ''}")
    heads = dict(reversed(l.split()) for l in sh(f"git bundle list-heads {bundle}")[1].splitlines() if l.strip())
    main = git("rev-parse", "main")
    if heads.get("refs/heads/main") != main:
        raise Fallo("La copia no está al día: su rama main no coincide con la del repositorio. Vuelve a crearla.")
    with tempfile.TemporaryDirectory() as d:
        rc, out = sh(f"git clone -q {bundle} {d}/r && cd {d}/r && git checkout -q main && PYTHONDONTWRITEBYTECODE=1 make -s test")
        if rc:
            raise Fallo(f"Restaurar desde la copia no da un proyecto que funcione: {out.splitlines()[-1] if out else ''}")
    doc = Path("/root/informe/recuperacion.md")
    if not doc.is_file():
        raise Fallo("Falta el procedimiento de recuperación en /root/informe/recuperacion.md.")
    texto = doc.read_text(errors="replace")
    if str(bundle) not in texto or not any(c in texto for c in ("git clone", "git fetch")):
        raise Fallo("El procedimiento debe indicar dónde está la copia (/srv/copias/nomina.bundle) y la orden para restaurar el repositorio (git clone o git fetch desde el bundle).")
    if not any(c in texto for c in ("desplegar.sh", "app-reiniciar", "/srv/app")):
        raise Fallo("El procedimiento debe explicar también cómo volver a poner el servicio en producción tras restaurar.")
    return "Copia del repositorio al día, restaurable y con su procedimiento de recuperación documentado."


ACTIVIDADES = {"permisos-repo": permisos_repo, "integracion-continua": integracion_continua, "secretos": secretos,
               "despliegue": despliegue, "autorreparacion": autorreparacion, "recuperacion": recuperacion}

if __name__ == "__main__":
    try:
        print(ACTIVIDADES[sys.argv[1]]())
        sys.exit(0)
    except Fallo as e:
        print(e)
        sys.exit(1)
