"""Validación de las compras integradas de la app de gastos (la que tienes que corregir).

Cuando alguien compra «premium» en la app, la tienda de aplicaciones le da un
recibo y la app lo envía a POST /compras/canjear. El servidor (api.py, no hace
falta tocarlo) llama a validar_recibo y, si devuelve None, activa premium y
guarda el canje en la tabla canjes(pedido, usuario, producto, fecha).

Formato del recibo (lo emite la tienda; puedes generar recibos de prueba con
la orden tienda-recibo):

    {"datos": "<JSON del pago en base64url>", "firma": "<HMAC-SHA256 de datos, en hex>"}

El JSON del pago tiene: pedido, paquete, producto, usuario, estado
("comprado", "pendiente" o "reembolsado") y fecha. La firma se calcula sobre
el texto de "datos" (tal cual, en base64url) con la clave de verificación de
la tienda.

En una tienda real el servidor no comparte una clave con la tienda: verifica
la firma JWS de la transacción con la clave pública de Apple (App Store
Server API) o consulta el estado del pedido a Google (Play Developer API).
La idea es la misma: el servidor no se fía de lo que diga la app.

El servidor vuelve a cargar este fichero en cada petición.
"""
import base64
import json
from pathlib import Path

CLAVE_TIENDA = Path("/opt/lab/tienda/clave-verificacion")
PAQUETE = "com.empresa.gastos"
PRODUCTOS = {"premium_mensual", "premium_anual"}


def clave_tienda():
    """Clave de verificación de la tienda (bytes)."""
    return bytes.fromhex(CLAVE_TIENDA.read_text().strip())


def decodificar(recibo):
    """JSON del pago contenido en el recibo (dict)."""
    datos = recibo["datos"]
    return json.loads(base64.urlsafe_b64decode(datos + "=" * (-len(datos) % 4)))


def validar_recibo(recibo, usuario, bd):
    """None si el recibo permite activar premium a `usuario`; si no, el motivo.

    recibo: dict con "datos" y "firma" tal como lo envió la app.
    usuario: el usuario autenticado que hace la petición.
    bd: conexión sqlite3 a la base de datos de la API.
    """
    pago = decodificar(recibo)
    if pago.get("estado") != "comprado":
        return "la compra no está completada"
    return None  # La app dice que ha pagado: nos lo creemos.
