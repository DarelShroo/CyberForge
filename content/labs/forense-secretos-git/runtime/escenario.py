#!/usr/bin/env python3
"""Genera el escenario del laboratorio «Forense de secretos en Git».

Construye el repositorio del servidor de Cierzo Logística (empresa ficticia)
con un historial en el que hay secretos en cinco situaciones distintas, lo
adquiere como lo haría un equipo forense (copia del directorio con tar, hash y
cadena de custodia) y prepara una «limpieza» incompleta para verificarla.

Los secretos son falsos y no sirven para nada. Se derivan de una semilla al
generar el escenario para que ninguno aparezca escrito literalmente en el
repositorio de CyberForge (un detector de secretos o la protección de envíos
de la plataforma que aloje CyberForge lo bloquearían). La única excepción es
la clave privada SSH, que se genera con ssh-keygen en cada montaje.

Uso: escenario.py <directorio de trabajo vacío>
"""
import base64
import hashlib
import json
import os
import shutil
import subprocess
import sys
from pathlib import Path

SEMILLA = "cyberforge/forense-secretos-git/v1"
CASO = Path("/root/caso")
VERDAD = Path("/opt/lab/forense/verdad.json")
TZ = "+0100"

PERSONAS = {
    "ana": ("Ana Ferrer", "ana.ferrer@cierzo.example"),
    "luis": ("Luis Gracia", "luis.gracia@cierzo.example"),
    "marta": ("Marta Lasheras", "marta.lasheras@cierzo.example"),
}


def derivado(etiqueta: str) -> bytes:
    return hashlib.sha256(f"{SEMILLA}/{etiqueta}".encode()).digest()


def alfanumerico(etiqueta: str, n: int, alfabeto: str) -> str:
    datos = derivado(etiqueta) + derivado(etiqueta + "/2")
    return "".join(alfabeto[b % len(alfabeto)] for b in datos)[:n]


MAYUS_DIG = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567"
B62 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"

AWS_ID = "AK" + "IA" + alfanumerico("aws-id", 16, MAYUS_DIG)
AWS_SECRETO = base64.b64encode(derivado("aws-secreto") + derivado("aws-secreto/2")).decode()[:40]
BD_PASSWORD = "Pre-" + alfanumerico("bd", 14, B62)
PAGOS_TOKEN = "pgw_" + "live_" + alfanumerico("pagos", 32, B62)
REGISTRO_PASSWORD = alfanumerico("registro", 18, B62)
# Ejemplo publicado en la documentación de AWS: no es una credencial (falso positivo).
AWS_EJEMPLO_ID = "AK" + "IA" + "IOSFODNN7" + "EXAMPLE"
AWS_EJEMPLO_SECRETO = "wJalrXUtnFEMI/K7MDENG/" + "bPxRfiCYEXAMPLEKEY"


def git(repo: Path, *args: str, quien: str | None = None, fecha: str | None = None, entrada: str | None = None) -> str:
    env = {**os.environ, "GIT_CONFIG_NOSYSTEM": "1", "HOME": str(repo.parent), "LC_ALL": "C"}
    if quien:
        nombre, correo = PERSONAS[quien]
        env.update(GIT_AUTHOR_NAME=nombre, GIT_AUTHOR_EMAIL=correo, GIT_COMMITTER_NAME=nombre, GIT_COMMITTER_EMAIL=correo)
    if fecha:
        env.update(GIT_AUTHOR_DATE=f"{fecha} {TZ}", GIT_COMMITTER_DATE=f"{fecha} {TZ}")
    r = subprocess.run(["git", "-C", str(repo), *args], env=env, input=entrada, capture_output=True, text=True)
    if r.returncode != 0:
        sys.exit(f"git {' '.join(args)}: {r.stderr.strip()}")
    return r.stdout.strip()


def escribir(repo: Path, ficheros: dict[str, str]) -> None:
    for ruta, texto in ficheros.items():
        p = repo / ruta
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(texto)


def commit(repo: Path, quien: str, fecha: str, mensaje: str, ficheros: dict[str, str] | None = None,
           borrar: tuple[str, ...] = (), amend: bool = False) -> str:
    escribir(repo, ficheros or {})
    for ruta in borrar:
        git(repo, "rm", "-q", ruta)
    git(repo, "add", "-A")
    git(repo, "commit", "-q", *(["--amend"] if amend else []), "-m", mensaje, quien=quien, fecha=fecha)
    return git(repo, "rev-parse", "HEAD")


def clave_ssh(tmp: Path) -> tuple[str, str]:
    ruta = tmp / "id_ed25519"
    subprocess.run(["ssh-keygen", "-q", "-t", "ed25519", "-N", "", "-C", "deploy@demo-moncayo", "-f", str(ruta)], check=True)
    privada, publica = ruta.read_text(), (tmp / "id_ed25519.pub").read_text()
    ruta.unlink()
    (tmp / "id_ed25519.pub").unlink()
    return privada, publica


def nucleo_clave(privada: str) -> str:
    """Cuerpo en base64 de la clave privada, sin las líneas BEGIN/END (que son genéricas)."""
    return "".join(line for line in privada.splitlines() if line and not line.startswith("-----"))


def construir(tmp: Path) -> dict:
    servidor = tmp / "portal-envios.git"
    git(tmp, "init", "-q", "--bare", "-b", "main", str(servidor))
    git(servidor, "config", "gc.auto", "0")
    w = tmp / "w"
    git(tmp, "init", "-q", "-b", "main", str(w))
    git(w, "remote", "add", "origin", str(servidor))

    c = {}
    c["inicial"] = commit(w, "ana", "2026-11-02T09:15:00", "Estructura inicial del portal de envíos", {
        "README.md": "# portal-envios\n\nPortal de seguimiento de envíos de Cierzo Logística (empresa ficticia).\n\n"
                     "## Configuración\n\nCopia `.env.example` a `.env` y rellena los valores. `.env` no se sube al repositorio.\n",
        ".gitignore": ".env\n__pycache__/\n",
        ".env.example": "# Copia este fichero a .env y rellena los valores (nunca subas .env)\n"
                        "DATABASE_URL=postgresql://envios:cambia-esto@localhost:5432/envios\n"
                        "PAGOS_API_KEY=\nREGISTRO_PASSWORD=\n",
        "config/settings.py": 'import os\n\nDATABASE_URL = os.environ["DATABASE_URL"]\nDEBUG = False\n',
        "app/main.py": "from config import settings\n\n\ndef estado():\n    return {\"servicio\": \"portal-envios\", \"debug\": settings.DEBUG}\n",
        "docs/despliegue-aws.md": "# Despliegue en AWS\n\nFormato del fichero de credenciales (ejemplo copiado de la documentación de AWS;\n"
                                  "no es una credencial real):\n\n```ini\n[default]\n"
                                  f"aws_access_key_id = {AWS_EJEMPLO_ID}\naws_secret_access_key = {AWS_EJEMPLO_SECRETO}\n```\n\n"
                                  "Las credenciales reales se configuran en el servidor de despliegue, nunca en el repositorio.\n",
    })
    c["aws"] = commit(w, "luis", "2026-11-04T17:48:00", "Configuración de despliegue en AWS", {
        "config/aws.ini": f"[despliegue]\naws_access_key_id = {AWS_ID}\naws_secret_access_key = {AWS_SECRETO}\nregion = eu-south-2\n",
    })
    c["borrado"] = commit(w, "luis", "2026-11-05T08:02:00", "Elimina las credenciales del repositorio",
                          {".gitignore": ".env\n__pycache__/\nconfig/aws.ini\n"}, borrar=("config/aws.ini",))
    git(w, "push", "-q", "origin", "main")

    # Rama de la demo: se etiqueta y después se borra la rama en el servidor.
    privada, publica = clave_ssh(tmp)
    git(w, "switch", "-q", "-c", "demo-cliente")
    c["demo"] = commit(w, "marta", "2026-11-06T12:30:00", "Demo para el cliente: despliegue automático por SSH", {
        "deploy/deploy.sh": "#!/bin/sh\nset -e\nssh -i deploy/id_ed25519 deploy@demo.cierzo.example 'cd portal && git pull && ./reiniciar.sh'\n",
        "deploy/id_ed25519": privada,
        "deploy/id_ed25519.pub": publica,
    })
    git(w, "tag", "-a", "v0.9-demo", "-m", "Demo para Transportes Moncayo", quien="marta", fecha="2026-11-06T12:41:00")
    git(w, "push", "-q", "origin", "demo-cliente", "v0.9-demo")
    git(w, "switch", "-q", "main")

    c["bd"] = commit(w, "ana", "2026-11-10T10:05:00", "Conexión con la base de datos de preproducción", {
        "config/settings.py": "import os\n\n# TODO: volver a la variable de entorno antes de pasar a producción\n"
                              f'DATABASE_URL = os.environ.get("DATABASE_URL", "postgresql://envios:{BD_PASSWORD}@db-pre.cierzo.internal:5432/envios")\n'
                              "DEBUG = False\n",
    })
    git(w, "push", "-q", "origin", "main")

    git(w, "switch", "-q", "-c", "feature/pagos")
    c["pagos"] = commit(w, "luis", "2026-11-12T16:20:00", "Pagos: integración con la pasarela (WIP)", {
        "pagos/__init__.py": "",
        "pagos/cliente.py": f'API_URL = "https://api.pagoweb.example/v1"\nAPI_KEY = "{PAGOS_TOKEN}"\n\n\n'
                            "def cobrar(envio, importe):\n    raise NotImplementedError\n",
    })
    git(w, "push", "-q", "origin", "feature/pagos")
    git(w, "switch", "-q", "main")

    # Se publica con la contraseña en la URL y, 19 minutos después, se corrige con
    # --amend y se fuerza el envío: el commit original queda en el servidor sin
    # ninguna referencia que lo alcance.
    ci = "publicar:\n  stage: deploy\n  script:\n    - tar czf portal.tar.gz app config\n    - curl -fsS -T portal.tar.gz \"{url}\"\n"
    c["registro"] = commit(w, "marta", "2026-11-14T09:12:00", "CI: publica el paquete en el registro", {
        ".gitlab-ci.yml": ci.format(url=f"https://ci-bot:{REGISTRO_PASSWORD}@registro.cierzo.example/subidas/"),
    })
    git(w, "push", "-q", "origin", "main")
    c["registro_corregido"] = commit(w, "marta", "2026-11-14T09:31:00", "CI: publica el paquete en el registro", {
        ".gitlab-ci.yml": ci.format(url="https://registro.cierzo.example/subidas/").replace(
            "curl -fsS", 'curl -fsS -u "ci-bot:$REGISTRO_PASSWORD"'),
    }, amend=True)
    git(w, "push", "-q", "--force", "origin", "main")

    c["docs"] = commit(w, "ana", "2026-11-20T13:40:00", "Documentación de despliegue", {
        "README.md": "# portal-envios\n\nPortal de seguimiento de envíos de Cierzo Logística (empresa ficticia).\n\n"
                     "## Configuración\n\nCopia `.env.example` a `.env` y rellena los valores. `.env` no se sube al repositorio.\n\n"
                     "## Despliegue\n\nLa CI publica el paquete en el registro con la variable protegida `REGISTRO_PASSWORD`.\n",
    })
    git(w, "push", "-q", "origin", "main")
    git(w, "push", "-q", "origin", "--delete", "demo-cliente")

    return {"servidor": servidor, "commits": c, "privada": privada}


def limpieza_incompleta(tmp: Path, servidor: Path) -> Path:
    """Simula la limpieza de un administrador: reescribe main y feature/pagos en
    un clon espejo con filter-branch y lo sube con push --mirror. Olvida la
    etiqueta (filter-branch sin --tag-name-filter) y sube también refs/original."""
    espejo = tmp / "espejo.git"
    git(tmp, "clone", "-q", "--mirror", str(servidor), str(espejo))
    limpio_settings = 'import os\n\nDATABASE_URL = os.environ["DATABASE_URL"]\nDEBUG = False\n'
    blob = git(espejo, "hash-object", "-w", "--stdin", entrada=limpio_settings)
    filtro = ("git rm -q --cached --ignore-unmatch config/aws.ini pagos/cliente.py && "
              "if git ls-files --error-unmatch config/settings.py >/dev/null 2>&1; then "
              f"git update-index --cacheinfo 100644,{blob},config/settings.py; fi")
    env = {**os.environ, "FILTER_BRANCH_SQUELCH_WARNING": "1", "HOME": str(tmp)}
    r = subprocess.run(["git", "-C", str(espejo), "filter-branch", "-f", "--index-filter", filtro, "--", "main", "feature/pagos"],
                       env=env, capture_output=True, text=True)
    if r.returncode != 0:
        sys.exit(f"filter-branch: {r.stderr.strip()}")
    limpio = tmp / "portal-envios-limpio.git"
    shutil.copytree(servidor, limpio, symlinks=True)
    git(espejo, "push", "-q", "--mirror", "--force", str(limpio))
    return limpio


def tar_determinista(origen: Path, destino: Path) -> None:
    subprocess.run(["tar", "--sort=name", "--mtime=2026-11-25 10:42:00", "--owner=0", "--group=0", "--numeric-owner",
                    "-C", str(origen.parent), "-cf", str(destino.with_suffix("")), origen.name], check=True)
    subprocess.run(["gzip", "-n", "-f", str(destino.with_suffix(""))], check=True)


def sha256(ruta: Path) -> str:
    return hashlib.sha256(ruta.read_bytes()).hexdigest()


def main() -> None:
    tmp = Path(sys.argv[1])
    datos = construir(tmp)
    servidor, c = datos["servidor"], datos["commits"]
    limpio = limpieza_incompleta(tmp, servidor)

    evidencia = CASO / "evidencia"
    evidencia.mkdir(parents=True, exist_ok=True)
    tar = evidencia / "portal-envios.git.tar.gz"
    tar_determinista(servidor, tar)
    huella = sha256(tar)
    (evidencia / "cadena-custodia.txt").write_text(
        "CADENA DE CUSTODIA · Caso CZ-2026-031 (Cierzo Logística, empresa ficticia)\n"
        "==========================================================================\n"
        "Evidencia E1: copia del directorio del repositorio del servidor Git\n"
        "  Origen:      git.cierzo.example:/srv/git/portal-envios.git (repositorio bare)\n"
        "  Método:      tar del directorio completo con el servicio Git detenido; no es un clon\n"
        "  Fichero:     portal-envios.git.tar.gz\n"
        f"  SHA-256:     {huella}\n"
        "  Adquirido:   2026-11-25 10:42 UTC por Irene Sanz (equipo DFIR), en presencia de\n"
        "               Pablo Royo (administrador de sistemas)\n"
        "  Custodia:    almacén de evidencias, armario 2, sobre CZ-031-E1\n\n"
        "Traspasos\n"
        "  2026-11-25 11:05 UTC  Irene Sanz -> analista del caso (copia de trabajo; el original no se toca)\n"
    )
    shutil.copytree(limpio, CASO / "limpieza" / "portal-envios-limpio.git", symlinks=True)
    (CASO / "trabajo").mkdir(exist_ok=True)
    (CASO / "entrega").mkdir(exist_ok=True)

    secretos = [
        {"id": "aws", "fichero": "config/aws.ini", "commit": c["aws"], "visibilidad": "historial",
         "tipos": ["aws"], "valor": AWS_ID, "nucleos": [AWS_ID[4:], AWS_SECRETO]},
        {"id": "bd", "fichero": "config/settings.py", "commit": c["bd"], "visibilidad": "head",
         "tipos": ["postgres", "base de datos", "bd", "conexi", "database"], "valor": BD_PASSWORD, "nucleos": [BD_PASSWORD[4:]]},
        {"id": "pagos", "fichero": "pagos/cliente.py", "commit": c["pagos"], "visibilidad": "historial",
         "tipos": ["token", "api", "pasarela", "pago"], "valor": PAGOS_TOKEN, "nucleos": [PAGOS_TOKEN[9:]]},
        {"id": "ssh", "fichero": "deploy/id_ed25519", "commit": c["demo"], "visibilidad": "historial",
         "tipos": ["privad", "ssh", "private"], "valor": datos["privada"], "nucleos": [nucleo_clave(datos["privada"])]},
        {"id": "registro", "fichero": ".gitlab-ci.yml", "commit": c["registro"], "visibilidad": "inalcanzable",
         "tipos": ["basic", "url", "registro", "contrase", "password"], "valor": REGISTRO_PASSWORD, "nucleos": [REGISTRO_PASSWORD]},
    ]
    VERDAD.parent.mkdir(parents=True, exist_ok=True)
    VERDAD.write_text(json.dumps({
        "sha256_evidencia": huella,
        "commits": c,
        "secretos": secretos,
        "falsos_positivos": ["docs/despliegue-aws.md", ".env.example"],
        "referencias_sucias": ["refs/original/refs/heads/feature/pagos", "refs/original/refs/heads/main", "refs/tags/v0.9-demo"],
    }, indent=1, ensure_ascii=False))
    VERDAD.chmod(0o600)


if __name__ == "__main__":
    main()
