"""Consultas del directorio de empleados (nivel de seguridad: bajo).

El servidor vuelve a cargar este fichero en cada petición: los cambios se
aplican sin reiniciarlo.
"""


def buscar_por_id(conexion, id_):
    # Nombre y apellido del empleado con ese identificador.
    consulta = f"SELECT nombre, apellido FROM usuarios WHERE id = '{id_}';"
    return conexion.execute(consulta).fetchall()


def buscar_por_apellido(conexion, texto):
    # Empleados en activo cuyo apellido contiene el texto.
    # Las cuentas dadas de baja (activo = 0) no deben mostrarse.
    consulta = ("SELECT usuario, nombre, apellido, departamento FROM usuarios "
                f"WHERE apellido LIKE '%{texto}%' AND activo = 1 ORDER BY apellido;")
    return conexion.execute(consulta).fetchall()
