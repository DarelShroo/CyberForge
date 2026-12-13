"""Consulta por identificador (nivel de seguridad: imposible).

Versión de referencia para comparar con consultas.py. Solo incluye la
búsqueda por identificador.
"""


def buscar_por_id(conexion, id_):
    # 1. Validación positiva: solo se aceptan números.
    if not id_.strip().isdigit():
        return []
    # 2. Consulta preparada: el dato viaja aparte, como parámetro (?),
    #    y la base de datos nunca lo interpreta como SQL.
    consulta = "SELECT nombre, apellido FROM usuarios WHERE id = ? LIMIT 1;"
    filas = conexion.execute(consulta, (int(id_),)).fetchall()
    # 3. Se espera exactamente un resultado.
    return filas if len(filas) == 1 else []
