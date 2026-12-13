"""Simulación del controlador de base de datos (no hay MySQL en el laboratorio).
Acepta las credenciales que el administrador registró en /etc/pedidos/credenciales."""


class ErrorConexion(Exception):
    pass


def conectar(servidor, base_datos, usuario, contrasena):
    try:
        reales = dict(l.strip().split("=", 1) for l in open("/etc/pedidos/credenciales") if "=" in l)
    except OSError:
        raise ErrorConexion("el servidor de base de datos no responde")
    if servidor != "db1" or base_datos != "pedidos":
        raise ErrorConexion(f"base de datos desconocida: {servidor}/{base_datos}")
    if usuario != reales.get("usuario") or contrasena != reales.get("contrasena"):
        raise ErrorConexion("acceso denegado para el usuario")
    return object()
