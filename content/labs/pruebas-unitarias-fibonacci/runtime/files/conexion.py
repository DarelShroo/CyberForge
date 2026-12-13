"""Comprueba la conexión con la base de datos de pedidos."""
import bd

servidor = "db1"
base_datos = "pedidos"
usuario = "app_pedidos"
contrasena = "Pedidos.2024!"

try:
    conexion = bd.conectar(servidor, base_datos, usuario, contrasena)
    print(f"Conectado a {base_datos} de {servidor} con éxito.")
except bd.ErrorConexion as e:
    raise SystemExit(f"No es posible la conexión a {base_datos}: {e}")
