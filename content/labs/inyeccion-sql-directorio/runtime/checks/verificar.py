#!/usr/bin/env python3
"""Comprobaciones del laboratorio «Inyección SQL: probar, entender y corregir».

Uso: verificar.py <actividad>. La última línea es el mensaje para el alumno;
sale con 0 si la actividad está superada.
"""
import ast
import importlib.util
import json
import re
import sqlite3
import sys
from pathlib import Path

APP = Path("/opt/lab/directorio")
BD = APP / "directorio.db"
REGISTRO = Path("/var/log/directorio/accesos.log")
INFORME = Path("/root/informe")


class Fallo(Exception):
    pass


def consulta_original_id(valor):
    """Consulta que construye el consultas.py original (nivel bajo)."""
    return f"SELECT nombre, apellido FROM usuarios WHERE id = '{valor}';"


def normalizar(sql):
    sql = " ".join(sql.split()).strip()
    return sql[:-1].rstrip() if sql.endswith(";") else sql


def peticiones():
    if not REGISTRO.exists():
        return []
    salida = []
    for linea in REGISTRO.read_text(errors="replace").splitlines():
        try:
            salida.append(json.loads(linea))
        except ValueError:
            continue
    return salida


def leer_informe(nombre, que):
    ruta = INFORME / nombre
    if not ruta.is_file() or not ruta.read_text().strip():
        raise Fallo(f"Falta {ruta}: escribe en él {que}.")
    return ruta.read_text()


def conexion():
    return sqlite3.connect(f"file:{BD}?mode=ro", uri=True)


def usuarios():
    con = conexion()
    filas = con.execute("SELECT id, usuario, nombre, apellido, departamento, activo FROM usuarios").fetchall()
    con.close()
    return filas


def comprobar_consulta(fichero, candidatos, que):
    texto = leer_informe(fichero, f"la consulta exacta que recibió la base de datos ({que})")
    lineas = [l for l in texto.splitlines() if l.strip()]
    escrita = normalizar(" ".join(lineas))
    esperadas = {normalizar(consulta_original_id(v)): v for v in candidatos}
    if escrita in esperadas:
        return esperadas[escrita]
    ejemplo = next(iter(candidatos))
    raise Fallo(f"La consulta de {INFORME / fichero} no es la que construyó consultas.py con tu entrada "
                f"{ejemplo!r}. Mira /codigo: la entrada se pega tal cual entre las comillas de id = '…'.")


def sonda():
    errores = [p for p in peticiones() if p.get("nivel") == "bajo" and p.get("ruta") == "/usuario"
               and p.get("resultado") == "error"]
    if not errores:
        if any(p.get("ruta") == "/usuario" and p.get("nivel") == "imposible" for p in peticiones()):
            print("Hay peticiones con el nivel imposible, pero ninguna con error en el nivel bajo.")
        raise Fallo("Aún no has provocado un error de la base de datos en /usuario con el nivel bajo: "
                    "prueba con tres comillas simples (id=''').")
    candidatos = list(dict.fromkeys(p["param"] for p in errores))
    valor = comprobar_consulta("consulta.txt", candidatos, "con la entrada que provocó el error")
    print(f"Entrada {valor!r}: las comillas quedan desparejadas y la consulta no es SQL válido.")
    return "El error confirma que la entrada llega sin filtrar a la consulta: es inyectable."


def tautologia():
    total = len(usuarios())
    lista = peticiones()
    todas = [p for p in lista if p.get("nivel") == "bajo" and p.get("ruta") == "/usuario"
             and p.get("resultado") == "filas" and p.get("filas", 0) >= total]
    if not todas:
        raise Fallo(f"Ninguna petición a /usuario con el nivel bajo ha devuelto los {total} empleados: "
                    "construye una condición que sea siempre cierta (' OR '1'='1).")
    candidatos = list(dict.fromkeys(p["param"] for p in todas))
    comparadas = [p for p in lista if p.get("nivel") == "imposible" and p.get("ruta") == "/usuario"
                  and p.get("param") in candidatos]
    if not comparadas:
        raise Fallo("Ya sacas todos los empleados con el nivel bajo. Ahora repite la misma entrada con el "
                    "nivel imposible (directorio-nivel imposible) para comparar.")
    if any(p.get("resultado") == "filas" and p.get("filas", 0) > 1 for p in comparadas):
        raise Fallo("Con el nivel imposible la tautología no debería devolver varias filas: ¿has modificado imposible.py?")
    valor = comprobar_consulta("tautologia.txt", candidatos, "con la entrada que devolvió todos los empleados")
    print(f"Nivel bajo: … WHERE id = '{valor}' es cierta para todas las filas. Nivel imposible: entrada rechazada o sin resultados.")
    return f"Tautología comprendida: con el nivel bajo salen los {total} empleados; con el imposible, ninguno."


def cuentas_ocultas():
    bajas = {u for (_, u, _, _, _, activo) in usuarios() if not activo}
    reveladoras = [p for p in peticiones() if p.get("nivel") == "bajo" and p.get("ruta") == "/buscar"
                   and p.get("inactivas", 0) > 0]
    if not reveladoras:
        raise Fallo("Ninguna búsqueda en /buscar ha mostrado aún cuentas dadas de baja: la consulta añade "
                    "AND activo = 1 después de tu texto. Haz que esa parte no cuente (los comentarios SQL empiezan por --).")
    texto = leer_informe("inactivas.txt", "los nombres de usuario de las cuentas dadas de baja, uno por línea")
    escritas = {l.strip() for l in texto.splitlines() if l.strip()}
    faltan, sobran = bajas - escritas, escritas - bajas
    if sobran:
        raise Fallo(f"{INFORME / 'inactivas.txt'} incluye {len(sobran)} usuario(s) que no están dados de baja "
                    f"(p. ej. {sorted(sobran)[0]!r}). Busca solo las filas con activo = 0.")
    if faltan:
        raise Fallo(f"Faltan {len(faltan)} de las {len(bajas)} cuentas dadas de baja en {INFORME / 'inactivas.txt'}.")
    print("Cuentas dadas de baja que siguen en la base de datos: " + ", ".join(sorted(bajas)))
    return f"Has sacado las {len(bajas)} cuentas que la aplicación ocultaba: el filtro AND activo = 1 no protege nada si la entrada es SQL."


def es_dinamico(nodo, asignaciones, vistos=()):
    """¿La expresión construye el texto de la consulta con datos variables?"""
    if isinstance(nodo, ast.Constant):
        return False
    if isinstance(nodo, ast.JoinedStr):
        return any(isinstance(v, ast.FormattedValue) for v in nodo.values)
    if isinstance(nodo, ast.BinOp):
        return es_dinamico(nodo.left, asignaciones, vistos) or es_dinamico(nodo.right, asignaciones, vistos)
    if isinstance(nodo, ast.Name) and nodo.id in asignaciones and nodo.id not in vistos:
        return any(es_dinamico(v, asignaciones, vistos + (nodo.id,)) for v in asignaciones[nodo.id])
    return True


def analisis_estatico(ruta):
    arbol = ast.parse(ruta.read_text(), filename=str(ruta))
    problemas = []
    for funcion in (n for n in ast.walk(arbol) if isinstance(n, ast.FunctionDef)):
        asignaciones = {}
        for n in ast.walk(funcion):
            if isinstance(n, ast.Assign):
                for t in n.targets:
                    if isinstance(t, ast.Name):
                        asignaciones.setdefault(t.id, []).append(n.value)
        for n in ast.walk(funcion):
            if (isinstance(n, ast.Call) and isinstance(n.func, ast.Attribute)
                    and n.func.attr in ("execute", "executemany") and n.args):
                if es_dinamico(n.args[0], asignaciones):
                    problemas.append(f"{funcion.name} (línea {n.lineno}): el texto de la consulta se construye con datos variables")
                elif len(n.args) < 2 and not n.keywords and re.search(r"\?|:\w", ast.unparse(n.args[0])):
                    problemas.append(f"{funcion.name} (línea {n.lineno}): la consulta tiene marcadores pero no recibe los parámetros")
    return problemas


def cargar_consultas():
    ruta = APP / "consultas.py"
    try:
        spec = importlib.util.spec_from_file_location("consultas_alumno", ruta)
        modulo = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(modulo)
    except Exception as e:
        raise Fallo(f"consultas.py no se puede cargar: {type(e).__name__}: {e}")
    for nombre in ("buscar_por_id", "buscar_por_apellido"):
        if not callable(getattr(modulo, nombre, None)):
            raise Fallo(f"consultas.py debe seguir teniendo la función {nombre}: el servidor la usa.")
    return modulo


def llamar(funcion, valor):
    con = conexion()
    try:
        return [tuple(f) for f in funcion(con, valor)]
    except (ValueError, TypeError):
        return "rechazada"
    except sqlite3.Error as e:
        raise Fallo(f"{funcion.__name__}({valor!r}) provoca un error de la base de datos ({e}): "
                    "la entrada sigue llegando a la consulta como SQL.")
    finally:
        con.close()


def corregir():
    filas = usuarios()
    por_id = {i: (n, a) for (i, _, n, a, _, _) in filas}
    activos = {u: (u, n, a, d) for (_, u, n, a, d, act) in filas if act}
    bajas = {u for (_, u, _, _, _, act) in filas if not act}
    m = cargar_consultas()

    for i in (1, len(filas)):
        r = llamar(m.buscar_por_id, str(i))
        if r != [por_id[i]]:
            raise Fallo(f"buscar_por_id('{i}') debería devolver {[por_id[i]]} y devuelve {r!r}: la búsqueda legítima ya no funciona.")
    for valor in ("'''", "' OR '1'='1", "1' OR '1'='1", "1 OR 1=1", "0' UNION SELECT usuario, departamento FROM usuarios -- "):
        r = llamar(m.buscar_por_id, valor)
        if r != "rechazada" and r:
            raise Fallo(f"buscar_por_id({valor!r}) devuelve {len(r)} fila(s): sigue siendo inyectable.")

    def comprobar_busqueda(valor, esperados):
        r = llamar(m.buscar_por_apellido, valor)
        if r == "rechazada":
            raise Fallo(f"buscar_por_apellido({valor!r}) rechaza una búsqueda legítima.")
        usuarios_r = [f[0] for f in r]
        if bajas & set(usuarios_r):
            raise Fallo(f"buscar_por_apellido({valor!r}) muestra cuentas dadas de baja: sigue siendo inyectable.")
        if esperados is not None and sorted(usuarios_r) != sorted(esperados):
            raise Fallo(f"buscar_por_apellido({valor!r}) debería devolver {sorted(esperados)} y devuelve {sorted(usuarios_r)}.")

    comprobar_busqueda("O'Co", ["soconnor"])
    comprobar_busqueda("Garc", ["lgarcia"])
    comprobar_busqueda("", list(activos))
    for valor in ("%' AND activo = 0 -- ", "' OR '1'='1", "x' UNION SELECT usuario, nombre, apellido, departamento FROM usuarios -- "):
        r = llamar(m.buscar_por_apellido, valor)
        if r != "rechazada" and r:
            comprobar_busqueda(valor, None)
            raise Fallo(f"buscar_por_apellido({valor!r}) devuelve {len(r)} fila(s): la entrada sigue interpretándose como SQL.")

    problemas = analisis_estatico(APP / "consultas.py")
    if problemas:
        print("\n".join(problemas))
        raise Fallo("Las pruebas no consiguen inyectar, pero la consulta se sigue construyendo pegando el dato "
                    "(escapar comillas a mano es frágil). Usa consultas parametrizadas: execute(consulta, (valor,)).")
    print("Búsquedas legítimas correctas (incluida O'Connor); 8 ataques sin efecto; consultas parametrizadas.")
    return "consultas.py corregido: el dato viaja como parámetro y nunca se interpreta como SQL (ASVS 5.3.4, CWE-89)."


ACTIVIDADES = {"sonda": sonda, "tautologia": tautologia, "cuentas-ocultas": cuentas_ocultas, "corregir": corregir}

if __name__ == "__main__":
    try:
        print(ACTIVIDADES[sys.argv[1]]())
    except Fallo as e:
        print(e)
        sys.exit(1)
