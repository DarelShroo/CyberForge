#!/usr/bin/env python3
"""Comprobaciones del laboratorio «XSS, sesiones y contraseñas en el libro de firmas».

Uso: verificar.py <actividad>. La última línea es el mensaje para el alumno;
sale con 0 si la actividad está superada. Las comprobaciones hablan con la
aplicación real (http://127.0.0.1:8080) con la cabecera X-CF-Check, para no
mezclarse con las peticiones del alumno en el registro, y limpian lo que crean.
"""
import hashlib
import html
import importlib.util
import json
import re
import sqlite3
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from html.parser import HTMLParser
from pathlib import Path

APP = Path("/opt/lab/libro")
BD = APP / "libro.db"
REGISTRO = Path("/var/log/libro/peticiones.log")
URL = "http://127.0.0.1:8080"
CLAVES = {"admin": "Moderacion-2026", "julian": "Julian.Banca1", "lucia": "Primavera2026", "objetivo": "No-La-Adivinas-77"}
MARCA = "cf-verif-"


class Fallo(Exception):
    pass


# --------------------------------------------------------------- HTTP
class SinRedireccion(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


ABRIR = urllib.request.build_opener(SinRedireccion)


def peticion(ruta, datos=None, cookie=None):
    """Devuelve (código, cabeceras, cuerpo)."""
    cuerpo = urllib.parse.urlencode(datos).encode() if datos is not None else None
    req = urllib.request.Request(URL + ruta, data=cuerpo, method="POST" if datos is not None else "GET")
    req.add_header("X-CF-Check", "1")
    if cookie:
        req.add_header("Cookie", cookie)
    try:
        with ABRIR.open(req, timeout=10) as r:
            return r.status, r.headers, r.read().decode("utf-8", "replace")
    except urllib.error.HTTPError as e:
        return e.code, e.headers, e.read().decode("utf-8", "replace")
    except OSError as e:
        raise Fallo(f"El libro de firmas no responde en {URL} ({e}). Arráncalo con: libro-reiniciar")


def pagina():
    codigo, cabeceras, cuerpo = peticion("/")
    if codigo == 500:
        raise Fallo("La página da error 500: libro.py tiene un fallo. Míralo con curl -s http://127.0.0.1:8080/")
    if codigo != 200:
        raise Fallo(f"GET / devuelve {codigo}.")
    return cabeceras, cuerpo


def entrar(usuario, password=None):
    codigo, cabeceras, cuerpo = peticion("/entrar", {"usuario": usuario, "password": password or CLAVES[usuario]})
    return codigo, cabeceras, cuerpo


def cookie_sesion(cabeceras):
    for valor in cabeceras.get_all("Set-Cookie") or []:
        if valor.strip().startswith("sesion="):
            return valor
    return None


def bd():
    return sqlite3.connect(BD, timeout=5)


def limpiar_comentarios():
    with bd() as con:
        con.execute("DELETE FROM comentarios WHERE nombre LIKE ? OR mensaje LIKE ?", (f"%{MARCA}%", f"%{MARCA}%"))


def libro():
    spec = importlib.util.spec_from_file_location("libro_verif", APP / "libro.py")
    modulo = importlib.util.module_from_spec(spec)
    try:
        spec.loader.exec_module(modulo)
    except Exception as e:  # noqa: BLE001
        raise Fallo(f"libro.py no se puede cargar: {e}")
    return modulo


# ---------------------------------------------------- análisis del HTML
URL_ATRIBUTOS = {"href", "src", "action", "formaction", "data", "xlink:href"}


class Ejecutable(HTMLParser):
    """Reúne todo lo que un navegador ejecutaría: el contenido de <script>,
    los manejadores on*, las URL javascript:, los meta refresh y los marcos
    con srcdoc. También reconstruye el texto visible."""

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.codigo = []
        self.texto = []
        self.scripts_en_linea = 0
        self.scripts_externos = []
        self._en_script = False

    def handle_starttag(self, tag, attrs):
        a = {k.lower(): (v or "") for k, v in attrs}
        if tag == "script":
            if a.get("src"):
                self.scripts_externos.append(a["src"])
            else:
                self._en_script = True
                self.scripts_en_linea += 1
        for k, v in a.items():
            if k.startswith("on"):
                self.codigo.append(f"{tag}[{k}] {v}")
            if k in URL_ATRIBUTOS and re.sub(r"[\s\x00-\x1f]", "", v).lower().startswith("javascript:"):
                self.codigo.append(f"{tag}[{k}] {v}")
            if k == "srcdoc":
                self.codigo.append(f"{tag}[srcdoc] {v}")
        if tag == "meta" and a.get("http-equiv", "").lower() == "refresh":
            self.codigo.append(f"meta-refresh {a.get('content', '')}")
        if tag in ("iframe", "object", "embed", "base"):
            self.codigo.append(f"<{tag}> {' '.join(f'{k}={v}' for k, v in a.items())}")

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)

    def handle_endtag(self, tag):
        if tag == "script":
            self._en_script = False

    def handle_data(self, data):
        if self._en_script:
            self.codigo.append(f"script {data}")
        else:
            self.texto.append(data)


def analizar(fragmento):
    p = Ejecutable()
    p.feed(fragmento)
    p.close()
    return p


def render_original(nombre, mensaje):
    """Cómo mostraba un comentario el libro.py original (sin codificar)."""
    return f"<li><b>{nombre}</b><p>{mensaje}</p></li>"


# ------------------------------------------------------------ actividades
def xss_almacenado():
    if not REGISTRO.exists():
        raise Fallo("No hay peticiones registradas.")
    alerta = redireccion = robo = False
    for linea in REGISTRO.read_text(errors="replace").splitlines():
        try:
            d = json.loads(linea)
        except ValueError:
            continue
        if d.get("ruta") != "/firmar" or not d.get("aceptado"):
            continue
        codigo = " ".join(analizar(render_original(d.get("nombre", ""), d.get("mensaje", ""))).codigo)
        if not codigo:
            continue
        alerta = alerta or bool(re.search(r"\b(alert|prompt|confirm)\s*\(", codigo))
        redireccion = redireccion or bool(re.search(r"(location|meta-refresh|window\.open)", codigo))
        robo = robo or ("document.cookie" in codigo and bool(re.search(r"(https?:)?//|fetch|XMLHttpRequest|Image|location|sendBeacon", codigo)))
    faltan = [n for n, ok in (("una alerta", alerta), ("una redirección", redireccion), ("el envío de document.cookie a un servidor tuyo", robo)) if not ok]
    if faltan:
        raise Fallo("Aún no has publicado (con /firmar y la versión vulnerable) un comentario que ejecute " + ", ".join(faltan) + ".")
    return "XSS almacenado demostrado: alerta, redirección y robo de la cookie quedaron guardados para todos los visitantes."


CARGAS = [
    "<script>/*{m}*/alert(1)</script>",
    "<img src=x onerror=\"/*{m}*/alert(1)\">",
    "<svg onload=\"/*{m}*/alert(1)\">",
    "<a href=\"javascript:/*{m}*/alert(1)\">pulsa</a>",
    "</p><script>/*{m}*/location='https://ejemplo.org'</script>",
    "<iframe srcdoc=\"&lt;script&gt;/*{m}*/&lt;/script&gt;\"></iframe>",
    "\" autofocus onfocus=\"/*{m}*/alert(1)",
    "<meta http-equiv=\"refresh\" content=\"0;url=https://ejemplo.org/{m}\">",
]


def escapar_salida():
    limpiar_comentarios()
    marcas = []
    try:
        with bd() as con:
            # Datos «heredados»: ya estaban guardados antes de cualquier validación.
            for i, carga in enumerate(CARGAS):
                m = f"{MARCA}x{i}"
                marcas.append((m, carga.format(m=m)))
                con.execute("INSERT INTO comentarios (nombre, mensaje, fecha) VALUES (?, ?, datetime('now'))",
                            (f"Visitante {MARCA}", carga.format(m=m)))
            con.execute("INSERT INTO comentarios (nombre, mensaje, fecha) VALUES (?, ?, datetime('now'))",
                        (f"\"><script>/*{MARCA}nombre*/</script>", f"{MARCA}nombre"))
            con.execute("INSERT INTO comentarios (nombre, mensaje, fecha) VALUES (?, ?, datetime('now'))",
                        (f"Mª José O'Connor {MARCA}", f"Fresas & nata <3 {MARCA}texto"))
        _, cuerpo = pagina()
        p = analizar(cuerpo)
        codigo = " ".join(p.codigo)
        ejecutan = [m for m, _ in marcas if m in codigo]
        if f"{MARCA}nombre" in codigo:
            ejecutan.append("el campo nombre")
        if ejecutan:
            raise Fallo(f"El navegador ejecutaría {len(ejecutan)} de {len(marcas) + 1} cargas guardadas en la base de datos (p. ej. {ejecutan[0]}). Codifica nombre y mensaje al generar el HTML.")
        texto = "".join(p.texto)
        if "Fresas & nata <3" not in texto or "O'Connor" not in texto:
            raise Fallo("Las cargas ya no se ejecutan, pero un comentario legítimo («Fresas & nata <3» de Mª José O'Connor) no se ve tal cual: codifica, no borres caracteres.")
        if "<script>/*" not in texto:
            raise Fallo("No se ejecuta nada, pero el texto de los comentarios con HTML ha desaparecido: hay que mostrarlo como texto (codificado), no eliminarlo.")
    finally:
        limpiar_comentarios()
    return "Salida codificada: ninguna de las 9 cargas guardadas se ejecuta y los textos legítimos se ven tal cual."


def validar_entrada():
    casos = [
        ("vacío", {"nombre": "", "mensaje": f"Hola {MARCA}"}, 400),
        ("nombre de 41 caracteres", {"nombre": "A" * 41, "mensaje": f"Hola {MARCA}"}, 400),
        ("nombre con HTML", {"nombre": "<b>Ana</b>", "mensaje": f"Hola {MARCA}"}, 400),
        ("nombre con números y signos", {"nombre": "Ana; DROP TABLE", "mensaje": f"Hola {MARCA}"}, 400),
        ("mensaje vacío", {"nombre": "Ana", "mensaje": "   "}, 400),
        ("mensaje de 501 caracteres", {"nombre": "Ana", "mensaje": MARCA + "x" * (501 - len(MARCA))}, 400),
        ("nombre legítimo con apóstrofo, ª y tilde", {"nombre": "Mª José O'Connor-Ruíz", "mensaje": f"Todo correcto {MARCA}"}, 303),
        ("mensaje legítimo con < y &", {"nombre": "Pedro", "mensaje": f"Fresas & nata <3 {MARCA}"}, 303),
        ("mensaje de 500 caracteres", {"nombre": "Luis", "mensaje": MARCA + "y" * (500 - len(MARCA))}, 303),
    ]
    try:
        for nombre, datos, esperado in casos:
            codigo, _, cuerpo = peticion("/firmar", datos)
            if codigo == 500:
                raise Fallo(f"/firmar da error 500 con {nombre}: revisa validar_comentario. {cuerpo.splitlines()[-1] if cuerpo else ''}")
            if esperado == 400 and codigo != 400:
                raise Fallo(f"Se acepta un comentario con {nombre}: debe rechazarse (400) en el servidor.")
            if esperado == 303 and codigo != 303:
                raise Fallo(f"Se rechaza un comentario válido ({nombre}): la validación es demasiado estricta.")
    finally:
        limpiar_comentarios()
    return "Validación en el servidor: 6 entradas no válidas rechazadas y 3 legítimas aceptadas."


def atributos_cookie(valor):
    partes = [p.strip() for p in valor.split(";")]
    attrs = {}
    for p in partes[1:]:
        k, _, v = p.partition("=")
        attrs[k.strip().lower()] = v.strip()
    return attrs


def cookie_sesion_segura():
    codigo, cabeceras, _ = entrar("julian")
    if codigo == 429:
        raise Fallo("La cuenta julian está bloqueada por intentos fallidos: espera o borra sus filas de la tabla intentos.")
    if codigo != 303:
        raise Fallo(f"El inicio de sesión de julian devuelve {codigo}: comprueba verificar_password.")
    valor = cookie_sesion(cabeceras)
    if not valor:
        raise Fallo("Tras iniciar sesión no llega ninguna cookie «sesion».")
    attrs = atributos_cookie(valor)
    faltan = []
    if "httponly" not in attrs:
        faltan.append("HttpOnly (que JavaScript no pueda leerla)")
    if attrs.get("samesite", "").lower() not in ("lax", "strict"):
        faltan.append("SameSite=Lax o Strict (contra CSRF)")
    if "domain" in attrs:
        faltan.append("quitar Domain (amplía la cookie a otros subdominios)")
    if faltan:
        raise Fallo("A la cookie de sesión le falta: " + "; ".join(faltan) + f". Ahora es: {valor}")
    sid = valor.split(";", 1)[0]
    _, _, cuerpo = peticion("/", cookie=sid)
    if "julian" not in cuerpo:
        raise Fallo("La cookie tiene los atributos, pero la sesión ya no funciona (la página no muestra a julian conectado).")
    with bd() as con:
        con.execute("DELETE FROM sesiones WHERE sid = ?", (sid.partition("=")[2],))
    return "Cookie de sesión con HttpOnly y SameSite; la sesión sigue funcionando (sobre HTTPS añadirías Secure)."


def cabeceras():
    cab, cuerpo = pagina()
    csp = cab.get("Content-Security-Policy", "")
    if not csp:
        raise Fallo("La respuesta no tiene Content-Security-Policy.")
    directivas = {}
    for d in csp.split(";"):
        partes = d.strip().split()
        if partes:
            directivas[partes[0].lower()] = [x.lower() for x in partes[1:]]
    scripts = directivas.get("script-src", directivas.get("default-src"))
    if scripts is None:
        raise Fallo("La CSP no tiene script-src ni default-src: no limita los scripts.")
    malos = [x for x in scripts if x in ("'unsafe-inline'", "'unsafe-eval'", "*", "data:", "http:", "https:")]
    if malos:
        raise Fallo(f"La CSP permite {', '.join(malos)} en los scripts: así no frena el XSS.")
    if "frame-ancestors" not in directivas and cab.get("X-Frame-Options", "").upper() not in ("DENY", "SAMEORIGIN"):
        raise Fallo("Falta proteger contra clickjacking: frame-ancestors en la CSP o X-Frame-Options.")
    if cab.get("X-Content-Type-Options", "").lower() != "nosniff":
        raise Fallo("Falta X-Content-Type-Options: nosniff.")
    if cab.get("Referrer-Policy", "").lower() not in ("no-referrer", "same-origin", "strict-origin", "strict-origin-when-cross-origin"):
        raise Fallo("Falta Referrer-Policy con un valor restrictivo (por ejemplo strict-origin-when-cross-origin).")
    p = analizar(cuerpo)
    if p.scripts_en_linea:
        raise Fallo("Las cabeceras están bien, pero la página aún tiene un <script> en línea (el contador): con tu CSP el navegador no lo ejecutará. Muévelo a /opt/lab/libro/static/libro.js y cárgalo con <script src>.")
    if "oninput" in cuerpo.lower():
        raise Fallo("La página usa un manejador oninput= en línea, que tu CSP bloquea: añade el evento desde libro.js (addEventListener).")
    if not p.scripts_externos:
        raise Fallo("La página ya no carga ningún script: el contador de caracteres ha dejado de funcionar. Cárgalo desde /static/libro.js.")
    for src in p.scripts_externos:
        ruta = urllib.parse.urlsplit(src).path
        codigo, _, js = peticion(ruta)
        if codigo != 200 or "contador" not in js:
            raise Fallo(f"El script {src} no se encuentra o no actualiza el contador.")
    cab_estatico = peticion("/static/libro.css")[1]
    if cab_estatico.get("X-Content-Type-Options", "").lower() != "nosniff":
        raise Fallo("Las cabeceras de seguridad no se envían en todas las respuestas (falta en /static/).")
    return "Cabeceras de seguridad correctas (CSP sin 'unsafe-inline', nosniff, frame-ancestors y Referrer-Policy) y el script de la página en un fichero propio."


FORMATOS_KDF = (r"^scrypt\$", r"^pbkdf2", r"^\$2[aby]\$\d\d\$", r"^\$argon2(id|i|d)\$")


def contrasenas():
    m = libro()
    for f in ("hash_password", "verificar_password", "necesita_actualizar"):
        if not hasattr(m, f):
            raise Fallo(f"Falta la función {f} en libro.py.")
    h1 = m.hash_password("Prueba-123")
    h2 = m.hash_password("Prueba-123")
    rapidos = {hashlib.new(a, b"Prueba-123").hexdigest() for a in ("md5", "sha1", "sha256", "sha512")}
    if h1 in rapidos:
        raise Fallo("hash_password sigue usando un hash rápido sin sal (MD5/SHA): usa scrypt, PBKDF2, bcrypt o Argon2.")
    if h1 == h2:
        raise Fallo("Dos llamadas con la misma contraseña dan el mismo resultado: falta una sal aleatoria por contraseña.")
    if not any(re.match(f, h1) for f in FORMATOS_KDF):
        raise Fallo(f"No reconozco el formato «{h1[:30]}…»: guarda algoritmo y parámetros (p. ej. scrypt$N$r$p$sal$hash o pbkdf2_sha256$iteraciones$sal$hash).")
    if not m.verificar_password("Prueba-123", h1) or m.verificar_password("prueba-123", h1):
        raise Fallo("verificar_password no acepta la contraseña correcta o acepta una distinta.")
    # Migración: lucia conserva el MD5 heredado; al entrar debe pasar al formato nuevo.
    md5_lucia = hashlib.md5(CLAVES["lucia"].encode()).hexdigest()
    with bd() as con:
        con.execute("UPDATE usuarios SET password = ? WHERE usuario = 'lucia'", (md5_lucia,))
        con.execute("DELETE FROM intentos WHERE usuario = 'lucia'")
    codigo, _, _ = entrar("lucia")
    if codigo != 303:
        raise Fallo(f"lucia, con su contraseña antigua en MD5, ya no puede entrar ({codigo}): verificar_password debe aceptar también el formato antiguo.")
    with bd() as con:
        nuevo = con.execute("SELECT password FROM usuarios WHERE usuario = 'lucia'").fetchone()[0]
        con.execute("DELETE FROM sesiones WHERE usuario = 'lucia'")
    if nuevo == md5_lucia:
        raise Fallo("lucia entra, pero su hash sigue en MD5: necesita_actualizar debe detectar el formato antiguo para que el servidor lo sustituya.")
    if not any(re.match(f, nuevo) for f in FORMATOS_KDF) or not m.verificar_password(CLAVES["lucia"], nuevo):
        raise Fallo("El hash nuevo de lucia no tiene el formato de la KDF o no verifica su contraseña.")
    codigo, _, _ = entrar("lucia")
    if codigo != 303:
        raise Fallo("Tras la migración, lucia no puede volver a entrar con su contraseña.")
    with bd() as con:
        con.execute("DELETE FROM sesiones WHERE usuario = 'lucia'")
    return "Contraseñas con KDF y sal única; los hashes MD5 heredados se migran al iniciar sesión sin perder el acceso."


def roles():
    with bd() as con:
        cur = con.execute("INSERT INTO comentarios (nombre, mensaje, fecha) VALUES (?, ?, datetime('now'))", (f"Spam {MARCA}", f"Compra ya {MARCA}"))
        cid = cur.lastrowid
    try:
        codigo, cab, _ = entrar("julian")
        if codigo != 303:
            raise Fallo(f"julian no puede iniciar sesión ({codigo}).")
        sid = cookie_sesion(cab).split(";", 1)[0]
        codigo, _, _ = peticion("/moderar/borrar", {"id": str(cid)}, cookie=sid)
        with bd() as con:
            sigue = con.execute("SELECT 1 FROM comentarios WHERE id = ?", (cid,)).fetchone()
        if codigo != 403 or not sigue:
            raise Fallo(f"julian (rol «usuario») ha podido usar /moderar/borrar (respuesta {codigo}): solo el rol «moderador» puede borrar.")
        codigo, _, _ = peticion("/moderar/borrar", {"id": str(cid)})
        if codigo not in (401, 403):
            raise Fallo("Sin sesión también se puede borrar.")
        codigo, cab, _ = entrar("admin")
        if codigo != 303:
            raise Fallo(f"admin no puede iniciar sesión ({codigo}).")
        sid_admin = cookie_sesion(cab).split(";", 1)[0]
        codigo, _, _ = peticion("/moderar/borrar", {"id": str(cid)}, cookie=sid_admin)
        with bd() as con:
            sigue = con.execute("SELECT 1 FROM comentarios WHERE id = ?", (cid,)).fetchone()
        if codigo != 200 or sigue:
            raise Fallo("El moderador (admin) ya no puede borrar comentarios: el control es demasiado restrictivo.")
    finally:
        limpiar_comentarios()
        with bd() as con:
            con.execute("DELETE FROM sesiones WHERE usuario IN ('julian', 'admin')")
    return "Control de acceso por rol: un usuario normal y un visitante reciben 403/401; el moderador puede borrar."


def fuerza_bruta():
    with bd() as con:
        con.execute("DELETE FROM intentos WHERE usuario IN ('objetivo', 'julian')")
    try:
        codigos = []
        for i in range(12):
            codigo, _, _ = entrar("objetivo", f"incorrecta-{i}")
            codigos.append(codigo)
            if codigo == 429:
                break
        if 429 not in codigos:
            raise Fallo("12 contraseñas incorrectas seguidas contra la misma cuenta y ninguna respuesta 429: implementa bloqueado y registrar_fallo.")
        fallos = codigos.index(429)
        if fallos < 3:
            raise Fallo(f"La cuenta se bloquea tras {fallos} fallos: es demasiado estricto (un usuario se equivoca). Usa entre 3 y 10.")
        if fallos > 10:
            raise Fallo(f"Se permiten {fallos} fallos antes de bloquear: demasiados. Usa entre 3 y 10.")
        codigo, _, _ = entrar("objetivo")
        if codigo != 429:
            raise Fallo("Con la cuenta bloqueada, la contraseña correcta todavía entra: el bloqueo debe comprobarse ANTES de verificar la contraseña.")
        codigo, _, _ = entrar("julian")
        if codigo != 303:
            raise Fallo("Otra cuenta (julian) queda bloqueada por los fallos de «objetivo»: el límite debe ser por cuenta.")
        with bd() as con:
            con.execute("DELETE FROM sesiones WHERE usuario = 'julian'")
            con.execute("DELETE FROM intentos WHERE usuario = 'objetivo'")
            con.executemany("INSERT INTO intentos (usuario, fecha) VALUES ('objetivo', ?)", [(int(time.time()) - 86400 - i,) for i in range(12)])
        codigo, _, _ = entrar("objetivo")
        if codigo != 303:
            raise Fallo("12 fallos de hace un día siguen bloqueando la cuenta: el bloqueo debe ser temporal (cuenta solo los fallos recientes).")
    finally:
        with bd() as con:
            con.execute("DELETE FROM intentos WHERE usuario IN ('objetivo', 'julian')")
            con.execute("DELETE FROM sesiones WHERE usuario IN ('objetivo', 'julian')")
    return f"Fuerza bruta frenada: la cuenta se bloquea temporalmente tras {fallos} fallos, antes de comprobar la contraseña, sin afectar a otras cuentas."


ACTIVIDADES = {
    "xss-almacenado": xss_almacenado,
    "escapar-salida": escapar_salida,
    "validar-entrada": validar_entrada,
    "cookie-sesion": cookie_sesion_segura,
    "cabeceras": cabeceras,
    "contrasenas": contrasenas,
    "roles": roles,
    "fuerza-bruta": fuerza_bruta,
}

if __name__ == "__main__":
    try:
        print(ACTIVIDADES[sys.argv[1]]())
        sys.exit(0)
    except Fallo as e:
        print(e)
        sys.exit(1)
