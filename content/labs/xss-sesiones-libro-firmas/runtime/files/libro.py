"""Lógica del libro de firmas de la banca en línea (la que tienes que corregir).

El servidor (servidor.py, no hace falta tocarlo) vuelve a cargar este fichero
en CADA petición: guarda y prueba, sin reiniciar nada. Si tiene un error de
sintaxis, la web lo muestra.

Cada bloque corresponde a una actividad del laboratorio.
"""
import hashlib

# ------------------------------------------------------------------ entrada
def validar_comentario(nombre, mensaje):
    """Devuelve None si el comentario es válido o un texto con el motivo."""
    return None  # Se acepta cualquier cosa.


# -------------------------------------------------------------------- salida
def pagina_libro(comentarios, usuario):
    """HTML del libro de firmas.

    comentarios: lista de dict con id, nombre, mensaje y fecha.
    usuario: dict con usuario y rol, o None si no hay sesión.
    """
    filas = "\n".join(
        f'<li data-id="{c["id"]}"><b>{c["nombre"]}</b> <small>{c["fecha"]}</small>'
        f'<p>{c["mensaje"]}</p></li>'
        for c in comentarios
    )
    if usuario:
        sesion = f'Conectado como {usuario["usuario"]} · <form method="post" action="/salir"><button>Salir</button></form>'
    else:
        sesion = '<a href="/entrar">Iniciar sesión</a>'
    return f"""<!doctype html>
<html lang="es">
<head><meta charset="utf-8"><title>Libro de firmas</title>
<link rel="stylesheet" href="/static/libro.css"></head>
<body>
<header><h1>Libro de firmas</h1><p>{sesion}</p></header>
<ul id="comentarios">
{filas}
</ul>
<form method="post" action="/firmar">
  <label>Nombre <input name="nombre" maxlength="40"></label>
  <label>Mensaje <textarea name="mensaje" maxlength="50" oninput="contar(this)"></textarea></label>
  <span id="contador">0/50</span>
  <button>Firmar</button>
</form>
<script>
function contar(campo) {{
  document.getElementById("contador").textContent = campo.value.length + "/50";
}}
</script>
</body>
</html>
"""


# ------------------------------------------------------------------- sesión
def cabecera_cookie(sid):
    """Valor de la cabecera Set-Cookie con el identificador de sesión."""
    return f"sesion={sid}; Path=/"


# --------------------------------------------------------------- cabeceras
def cabeceras_seguridad():
    """Cabeceras HTTP que se añaden a todas las respuestas (nombre -> valor)."""
    return {}


# -------------------------------------------------------------- contraseñas
def hash_password(password):
    """Texto que se guarda en la base de datos para esa contraseña."""
    return hashlib.md5(password.encode()).hexdigest()


def verificar_password(password, guardado):
    """True si la contraseña corresponde a lo guardado."""
    return hashlib.md5(password.encode()).hexdigest() == guardado


def necesita_actualizar(guardado):
    """True si lo guardado usa un formato antiguo: al iniciar sesión con la
    contraseña correcta, el servidor la vuelve a guardar con hash_password()."""
    return False


# -------------------------------------------------------------------- roles
def puede_moderar(usuario):
    """¿Puede este usuario borrar comentarios? usuario: dict o None."""
    return usuario is not None


# ------------------------------------------------------ intentos de acceso
# Tabla intentos(usuario TEXT, fecha INTEGER): una fila por cada fallo, con
# la fecha en segundos (time.time()). bd es una conexión sqlite3.
def bloqueado(bd, usuario):
    """True si la cuenta tiene demasiados fallos recientes: el servidor
    responde 429 SIN comprobar la contraseña."""
    return False


def registrar_fallo(bd, usuario):
    """Se llama tras cada contraseña incorrecta."""


def limpiar_fallos(bd, usuario):
    """Se llama tras un inicio de sesión correcto."""
