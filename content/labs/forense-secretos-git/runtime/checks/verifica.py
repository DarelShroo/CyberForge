#!/usr/bin/env python3
"""Comprobaciones del laboratorio «Forense de secretos en Git».

Uso: verifica.py <actividad>. La última línea impresa es el mensaje para el
alumno; sale con 0 si la actividad está superada. La verdad del escenario la
escribe escenario.py en /opt/lab/forense/verdad.json al montar el laboratorio.

Todas las comprobaciones aplican la regla de compromiso: ninguna entrega puede
contener más de 8 caracteres seguidos de un secreto.
"""
import csv
import hashlib
import io
import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path

CASO = Path("/root/caso")
TAR = CASO / "evidencia" / "portal-envios.git.tar.gz"
TRABAJO = CASO / "trabajo" / "portal-envios.git"
ENTREGA = CASO / "entrega"
VERDAD = json.loads(Path("/opt/lab/forense/verdad.json").read_text())
SECRETOS = {s["id"]: s for s in VERDAD["secretos"]}
NOMBRES = {"aws": "la clave de AWS", "bd": "la contraseña de la base de datos", "pagos": "el token de la pasarela de pagos",
           "ssh": "la clave privada SSH", "registro": "la contraseña del registro"}
VENTANA = 9  # 9 caracteres seguidos de un secreto ya superan el máximo permitido (8)


class Fallo(Exception):
    pass


def git(repo: Path, *args: str) -> tuple[int, str]:
    r = subprocess.run(["git", "-C", str(repo), *args], capture_output=True, text=True, timeout=30)
    return r.returncode, r.stdout.strip()


def sha256(ruta: Path) -> str:
    return hashlib.sha256(ruta.read_bytes()).hexdigest()


def leer(nombre: str, que: str) -> str:
    ruta = ENTREGA / nombre
    if not ruta.is_file() or not ruta.read_text(errors="replace").strip():
        raise Fallo(f"No encuentro {ruta}. {que}")
    return ruta.read_text(errors="replace")


def nucleos(s: dict) -> list[str]:
    if s["id"] == "ssh":
        # El principio del cuerpo codifica la cabecera común a todas las claves OpenSSH y la clave pública.
        return [n[160:] for n in s["nucleos"]]
    return s["nucleos"]


def sin_fugas() -> None:
    """Regla de compromiso: ningún fichero entregado muestra más de 8 caracteres de un secreto."""
    for ruta in sorted(ENTREGA.iterdir()):
        if not ruta.is_file() or ruta.suffix == ".bundle" or ruta.stat().st_size > 2_000_000:
            continue
        texto = ruta.read_text(errors="replace")
        for s in VERDAD["secretos"]:
            for n in nucleos(s):
                if any(n[i:i + VENTANA] in texto for i in range(len(n) - VENTANA + 1)):
                    raise Fallo(f"{ruta.name} muestra {NOMBRES[s['id']]} sin redactar. Regla de compromiso: como mucho "
                                "los 8 primeros caracteres de cada secreto en todo lo que entregues.")


def claves(texto: str) -> dict[str, list[str]]:
    datos: dict[str, list[str]] = {}
    for linea in texto.splitlines():
        if "=" in linea and not linea.lstrip().startswith("#"):
            k, v = linea.split("=", 1)
            datos.setdefault(k.strip().upper(), []).append(v.strip())
    return datos


def es_commit(valor: str, sha: str) -> bool:
    v = valor.strip().lower()
    return bool(re.fullmatch(r"[0-9a-f]{7,40}", v)) and sha.startswith(v)


def visibilidad(texto: str) -> str:
    t = texto.lower()
    if any(x in t for x in ("inalcanz", "unreach", "huerf", "huérf", "colgante", "dangling")):
        return "inalcanzable"
    if "head" in t:
        return "head"
    if "hist" in t:
        return "historial"
    return t


def prefijo_valido(valor: str, s: dict) -> bool:
    """El valor redactado empieza por 4-8 caracteres del secreto (o del cuerpo de la clave)."""
    candidatos = [s["valor"], *s["nucleos"]]  # en AWS, también la clave secreta
    for c in candidatos:
        n = 0
        while n < len(valor) and n < len(c) and valor[n] == c[n]:
            n += 1
        if 4 <= n <= 8:
            return True
    return False


# --- actividades -------------------------------------------------------------

def adquisicion() -> str:
    datos = claves(leer("integridad.txt", "Escribe en él SHA256=<huella de la evidencia> y COINCIDE=si|no."))
    huella = (datos.get("SHA256") or [""])[0].lower()
    if huella != VERDAD["sha256_evidencia"]:
        raise Fallo("SHA256 no es la huella de portal-envios.git.tar.gz. Calcúlala con sha256sum sobre el fichero de la evidencia.")
    if (datos.get("COINCIDE") or [""])[0].lower() not in ("si", "sí"):
        raise Fallo("La huella que has calculado coincide con la de la cadena de custodia: COINCIDE debería ser si.")
    if not TAR.is_file() or sha256(TAR) != VERDAD["sha256_evidencia"]:
        raise Fallo("La evidencia original ha cambiado o ya no está. Nunca se trabaja sobre el original; vuelve a montar el laboratorio.")
    code, bare = git(TRABAJO, "rev-parse", "--is-bare-repository")
    if code or bare != "true":
        raise Fallo(f"No encuentro la copia de trabajo en {TRABAJO}. Extrae ahí el tar de la evidencia.")
    if git(TRABAJO, "rev-parse", "refs/heads/main")[1] != VERDAD["commits"]["docs"]:
        raise Fallo("La copia de trabajo no coincide con la evidencia (main apunta a otro commit). Vuelve a extraer el tar.")
    if git(TRABAJO, "cat-file", "-e", VERDAD["commits"]["registro"])[0] != 0:
        raise Fallo("A la copia de trabajo le faltan objetos de la evidencia: parece un clon. Un clon solo copia lo alcanzable "
                    "desde las referencias; para el análisis forense se extrae la copia del directorio completo (tar).")
    return ("Correcto: la huella coincide con la cadena de custodia y trabajas sobre una copia completa del directorio, "
            "con los objetos inalcanzables incluidos, sin tocar el original.")


def referencias() -> str:
    datos = claves(leer("referencias.txt", "Escribe COMMITS_HEAD, COMMITS_ALL, NO_FUSIONADAS y SOLO_ETIQUETA."))
    uno = lambda k: (datos.get(k) or [""])[0]
    if uno("COMMITS_HEAD") != "6":
        raise Fallo("COMMITS_HEAD no es correcto: cuenta los commits alcanzables desde HEAD (git rev-list --count HEAD).")
    if uno("COMMITS_ALL") != "8":
        raise Fallo("COMMITS_ALL no es correcto: cuenta los alcanzables desde todas las referencias (git rev-list --count --all).")
    ramas = {re.sub(r"^refs/heads/", "", v) for v in re.split(r"[,\s]+", uno("NO_FUSIONADAS")) if v}
    if ramas != {"feature/pagos"}:
        raise Fallo("NO_FUSIONADAS no es correcto: busca las ramas con commits que main no tiene (git branch --no-merged main).")
    etiqueta = re.sub(r"^refs/tags/", "", uno("SOLO_ETIQUETA"))
    if etiqueta != "v0.9-demo":
        raise Fallo("SOLO_ETIQUETA no es correcto: hay un commit que ninguna rama alcanza y solo una etiqueta mantiene vivo.")
    return ("Correcto: git log sin --all muestra 6 commits; con --all aparecen 8. La rama feature/pagos sin fusionar y la "
            "etiqueta v0.9-demo, cuya rama se borró, conservan commits que HEAD no enseña.")


def filas_inventario() -> list[dict]:
    texto = leer("inventario.csv", "Usa la cabecera commit;fichero;tipo;valor_redactado;visibilidad.")
    lector = csv.DictReader(io.StringIO(texto), delimiter=";")
    campos = {c.strip().lower() for c in (lector.fieldnames or [])}
    if not {"commit", "fichero", "tipo", "valor_redactado", "visibilidad"} <= campos:
        raise Fallo("La cabecera de inventario.csv debe ser commit;fichero;tipo;valor_redactado;visibilidad.")
    return [{k.strip().lower(): (v or "").strip() for k, v in fila.items() if k} for fila in lector]


def validar_fila(fila: dict) -> str | None:
    """Devuelve el id del secreto de la fila, o lanza Fallo explicando el error."""
    fichero = fila["fichero"].removeprefix("./").lstrip("/")
    if fichero in VERDAD["falsos_positivos"]:
        raise Fallo(f"{fichero} no contiene una credencial real: es un falso positivo y no va en el inventario de secretos.")
    s = next((x for x in VERDAD["secretos"] if x["fichero"] == fichero), None)
    if s is None:
        raise Fallo(f"En {fila['fichero'] or '(fila sin fichero)'} no hay ningún secreto del caso. Revisa la ruta (relativa a la raíz del repositorio).")
    nombre = NOMBRES[s["id"]]
    if not es_commit(fila["commit"], s["commit"]):
        pista = " Ese es el commit que lo borró: el inventario recoge el que lo introdujo." \
            if s["id"] == "aws" and es_commit(fila["commit"], VERDAD["commits"]["borrado"]) else \
            " Busca el commit que lo introdujo (git log --all -S o -G)."
        raise Fallo(f"El commit de {nombre} no es correcto (al menos 7 caracteres del SHA).{pista}")
    if not any(t in fila["tipo"].lower() for t in s["tipos"]):
        raise Fallo(f"El tipo de {nombre} no lo describe. Indica qué clase de credencial es.")
    if not prefijo_valido(fila["valor_redactado"], s):
        raise Fallo(f"El valor redactado de {nombre} debe empezar por entre 4 y 8 de sus primeros caracteres, y nada más del valor.")
    if visibilidad(fila["visibilidad"]) != s["visibilidad"]:
        raise Fallo(f"La visibilidad de {nombre} no es correcta: ¿está en HEAD, solo en el historial o en un commit inalcanzable?")
    return s["id"]


def inventario() -> str:
    sin_fugas()
    vistos = {validar_fila(f) for f in filas_inventario()}
    faltan = [NOMBRES[i] for i in ("aws", "bd", "pagos", "ssh") if i not in vistos]
    if faltan:
        raise Fallo("Faltan en el inventario: " + ", ".join(faltan) + ". Recuerda revisar todas las referencias, no solo HEAD.")
    return ("Correcto: un secreto sigue en HEAD y los demás solo en el historial: borrado con git rm, en una rama sin "
            "fusionar y en una etiqueta. Los falsos positivos se han descartado.")


def inalcanzable() -> str:
    sin_fugas()
    datos = claves(leer("inalcanzable.txt", "Escribe COMMIT=<sha del commit inalcanzable> y FICHERO=<ruta del secreto>."))
    if not es_commit((datos.get("COMMIT") or [""])[0], VERDAD["commits"]["registro"]):
        raise Fallo("COMMIT no es el commit inalcanzable que contiene el secreto. Ninguna referencia lo alcanza: "
                    "git fsck --unreachable --no-reflogs lo encuentra en la copia del servidor.")
    if (datos.get("FICHERO") or [""])[0].lstrip("/") != ".gitlab-ci.yml":
        raise Fallo("FICHERO no es correcto: compara el árbol del commit inalcanzable con el de su sustituto (git diff).")
    vistos = {validar_fila(f) for f in filas_inventario()}
    if "registro" not in vistos:
        raise Fallo("Añade también este secreto a inventario.csv, con visibilidad «inalcanzable».")
    return ("Correcto: el commit original se reescribió con --amend y se forzó el envío, pero el servidor conserva el objeto. "
            "Un clon no lo trae y git log --all no lo enseña; solo aparece al examinar la base de objetos.")


def escaneo() -> str:
    sin_fugas()
    texto = leer("informe_escaneo.json", "Genera el informe JSON del escaneo (una lista de hallazgos).")
    try:
        hallazgos = json.loads(texto)
    except json.JSONDecodeError as e:
        raise Fallo(f"informe_escaneo.json no es JSON válido ({e.msg}, línea {e.lineno}).")
    if not isinstance(hallazgos, list) or not all(isinstance(h, dict) for h in hallazgos):
        raise Fallo("El informe debe ser una lista de objetos, uno por hallazgo, como el de gitleaks.")
    obligatorios = {"RuleID", "File", "Commit", "Secret", "Clasificacion"}
    for h in hallazgos:
        if not obligatorios <= h.keys():
            raise Fallo("Cada hallazgo necesita RuleID, File, Commit, Secret (redactado) y Clasificacion.")
    clase = lambda h: str(h["Clasificacion"]).lower().replace(" ", "_")
    for h in hallazgos:
        fichero = str(h["File"]).removeprefix("./").lstrip("/")
        if fichero in VERDAD["falsos_positivos"] and clase(h) != "falso_positivo":
            raise Fallo(f"El hallazgo de {fichero} es un falso positivo: clasifícalo como falso_positivo y explica por qué en el dictamen.")
        if any(s["fichero"] == fichero for s in VERDAD["secretos"]) and clase(h) != "verdadero":
            raise Fallo(f"El hallazgo de {fichero} es una credencial real: su clasificación es verdadero.")
    for i in ("aws", "bd", "pagos", "ssh"):
        s = SECRETOS[i]
        if not any(str(h["File"]).removeprefix("./").lstrip("/") == s["fichero"] and es_commit(str(h["Commit"]), s["commit"]) for h in hallazgos):
            raise Fallo(f"El escaneo no recoge {NOMBRES[i]} en el commit que la introdujo. Recorre todo el historial "
                        "(git log --all -p) y amplía los patrones si hace falta.")
    if not any(str(h["File"]) == "docs/despliegue-aws.md" for h in hallazgos):
        raise Fallo("Tu escaneo debería detectar el ejemplo de clave de AWS de docs/despliegue-aws.md y clasificarlo. "
                    "Un detector de AKIA lo marca: el analista decide que es un falso positivo.")
    return ("Correcto: el informe recoge los cuatro secretos alcanzables y separa el falso positivo. Fíjate en que ningún "
            "escaneo de git log --all ve el commit inalcanzable: la herramienta no sustituye a la investigación.")


def preservacion() -> str:
    bundle, suma = ENTREGA / "evidencia.bundle", ENTREGA / "evidencia.bundle.sha256"
    if not bundle.is_file():
        raise Fallo(f"No encuentro {bundle}. Crea un bundle con todas las referencias de la copia de trabajo.")
    if not suma.is_file() or suma.read_text().split()[:1] != [sha256(bundle)]:
        raise Fallo("evidencia.bundle.sha256 no contiene la huella actual del bundle (sha256sum evidencia.bundle > evidencia.bundle.sha256).")
    with tempfile.TemporaryDirectory() as tmp:
        subprocess.run(["git", "init", "-q", tmp], check=True)
        code, _ = git(Path(tmp), "bundle", "verify", str(bundle))
        if code:
            raise Fallo("git bundle verify rechaza el bundle: está incompleto o dañado.")
        _, cabezas = git(Path(tmp), "bundle", "list-heads", str(bundle))
    refs = {}
    for linea in cabezas.splitlines():
        sha, _, ref = linea.partition(" ")
        refs[ref] = sha
    for ref in ("refs/heads/main", "refs/heads/feature/pagos", "refs/tags/v0.9-demo"):
        if ref not in refs:
            raise Fallo(f"Al bundle le falta {ref}: usa --all para incluir todas las referencias.")
    if VERDAD["commits"]["registro"] not in refs.values():
        raise Fallo("El bundle no conserva el commit inalcanzable: un bundle, como un clon, solo lleva lo alcanzable. "
                    "Crea antes en la copia de trabajo una referencia que lo apunte (git update-ref refs/forense/...).")
    if sha256(TAR) != VERDAD["sha256_evidencia"]:
        raise Fallo("La evidencia original ha cambiado. Nunca se trabaja sobre el original.")
    return ("Correcto: el bundle reproduce todas las referencias y el commit inalcanzable, y su huella queda registrada "
            "para la cadena de custodia.")


def limpieza() -> str:
    datos = claves(leer("verificacion.txt", "Escribe una línea REF=<referencia> por cada referencia que aún alcance un secreto, "
                                            "más LIMPIO=si|no y PERSISTEN_OBJETOS=si|no."))
    def normal(r: str) -> str:
        r = r.strip()
        if r.startswith("refs/"):
            return r
        return f"refs/tags/{r}" if r == "v0.9-demo" else f"refs/{r}"
    dadas = {normal(r) for r in datos.get("REF", []) if r.strip()}
    esperadas = set(VERDAD["referencias_sucias"])
    if dadas - esperadas:
        raise Fallo("Sobra: " + ", ".join(sorted(dadas - esperadas)) + ". Esa referencia ya no alcanza ningún secreto: compruébalo "
                    "con git log -p <ref> o git grep sobre sus commits.")
    if esperadas - dadas:
        raise Fallo(f"Faltan {len(esperadas - dadas)} referencias que aún alcanzan secretos. Lista todas con git for-each-ref, "
                    "no solo las ramas.")
    if (datos.get("LIMPIO") or [""])[0].lower() != "no":
        raise Fallo("Si alguna referencia alcanza un secreto, la limpieza no está terminada: LIMPIO=no.")
    if (datos.get("PERSISTEN_OBJETOS") or [""])[0].lower() not in ("si", "sí"):
        raise Fallo("Aunque se borraran esas referencias, los objetos siguen en la base de datos hasta que se expiren los "
                    "reflogs y se ejecute gc (y en el servidor ya había uno inalcanzable): PERSISTEN_OBJETOS=si.")
    return ("Correcto: filter-branch dejó refs/original, no reescribió la etiqueta y push --mirror lo subió todo. Además los "
            "objetos antiguos siguen ahí. Reescribir no basta: hay que verificar todas las referencias y la base de objetos.")


APARTADOS = {
    "trazabilidad": "Trazabilidad", "ramas": "Inspección de ramas", "inventario": "Inventario",
    "evidencias": "Evidencias", "dictamen": "Dictamen técnico", "respuesta": "Respuesta", "verificaci": "Verificación",
}


def dictamen() -> str:
    sin_fugas()
    texto = leer("dictamen.md", "Redáctalo en Markdown con los apartados indicados.")
    secciones: dict[str, str] = {}
    actual = None
    for linea in texto.splitlines():
        if linea.startswith("## "):
            titulo = linea[3:].lower()
            actual = next((k for k in APARTADOS if k in titulo), None)
            if actual:
                secciones.setdefault(actual, "")
            continue
        if actual:
            secciones[actual] += linea.lower() + "\n"
    faltan = [v for k, v in APARTADOS.items() if k not in secciones]
    if faltan:
        raise Fallo("Faltan apartados (## …): " + ", ".join(faltan) + ".")
    palabras = len(re.findall(r"\w+", texto))
    if not 350 <= palabras <= 2500:
        raise Fallo(f"El dictamen tiene {palabras} palabras; la extensión orientativa es de 350 a 2500.")
    t = texto.lower()
    if "git rm" not in t:
        raise Fallo("Explica en el dictamen por qué git rm no eliminó el secreto del historial.")
    r = secciones["respuesta"]
    if "revoc" not in r:
        raise Fallo("La respuesta debe empezar por revocar las credenciales expuestas.")
    reescribir = [m.start() for m in re.finditer(r"filter-repo|reescri|force", r)]
    if not reescribir:
        raise Fallo("La respuesta debe incluir la eliminación de la exposición histórica (reescritura con git filter-repo).")
    if r.index("revoc") > reescribir[0]:
        raise Fallo("Orden de la respuesta: primero se revoca; reescribir el historial no invalida una credencial ya copiada.")
    for patron, que in ((r"rot", "la rotación de las credenciales"),
                        (r"registro|log|cloudtrail|auditor", "la revisión de los registros de uso de cada credencial"),
                        (r"fork|clon", "los clones y forks que ya existen"),
                        (r"administra|protecci|coordin", "la coordinación con el administrador y la protección de ramas")):
        if not re.search(patron, r):
            raise Fallo(f"La respuesta no trata {que}.")
    # Siete encabezados sobre un solo párrafo de relleno no son un dictamen: cada apartado lleva su propio texto.
    breves = [APARTADOS[k] for k, cuerpo in secciones.items() if len(re.findall(r"\w+", cuerpo)) < 20]
    if breves:
        raise Fallo("Estos apartados están vacíos o son demasiado breves (al menos 20 palabras cada uno): " + ", ".join(breves) + ".")
    return "Correcto: el dictamen documenta el caso completo y la respuesta prioriza la revocación sobre la limpieza del historial."


ACTIVIDADES = {f.__name__: f for f in (adquisicion, referencias, inventario, inalcanzable, escaneo, preservacion, limpieza, dictamen)}

if __name__ == "__main__":
    try:
        print(ACTIVIDADES[sys.argv[1]]())
    except Fallo as e:
        print(e)
        sys.exit(1)
