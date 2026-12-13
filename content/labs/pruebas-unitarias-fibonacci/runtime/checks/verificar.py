#!/usr/bin/env python3
"""Comprobaciones del laboratorio «Pruebas unitarias y credenciales en el código» (PPS01).

Uso: verificar.py <actividad>. La última línea es el mensaje para el alumno.
El código del alumno se ejecuta en procesos aparte y con tiempo limitado.
"""
import ast
import io
import os
import re
import shutil
import subprocess
import sys
import tempfile
import tokenize
import unicodedata
from pathlib import Path

P = Path("/root/proyecto")
SECRETO = "Pedidos.2024!"
FIB = [0, 1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 233, 377]


class Falla(Exception):
    pass


def py(code, cwd=P, env=None, timeout=20):
    e = {"PATH": "/usr/local/bin:/usr/bin:/bin", "PYTHONDONTWRITEBYTECODE": "1", "HOME": "/root"}
    e.update(env or {})
    try:
        return subprocess.run([sys.executable, "-c", code], cwd=cwd, env=e, capture_output=True, text=True, timeout=timeout)
    except subprocess.TimeoutExpired:
        raise Falla("El código tarda demasiado (¿un bucle infinito?).")


def norm(s):
    s = unicodedata.normalize("NFKD", s.lower()).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z]", "", s)


# ------------------------------------------------------------ 1. elementos
def elementos():
    f = P / "elementos.txt"
    if not f.exists():
        raise Falla("No existe /root/proyecto/elementos.txt (formato: «elemento: línea», un elemento por línea).")
    fuente = (P / "test_ejemplo.py").read_text()
    arbol = ast.parse(fuente)
    tipos = {"preprocesamiento": set(), "comentario": set(), "variable": set(), "funcion": set(), "sentencia": set()}
    for n in ast.walk(arbol):
        if isinstance(n, (ast.Import, ast.ImportFrom)):
            tipos["preprocesamiento"].add(n.lineno)
        if isinstance(n, (ast.Assign, ast.AnnAssign, ast.AugAssign)):
            tipos["variable"].add(n.lineno)
        if isinstance(n, (ast.FunctionDef, ast.AsyncFunctionDef)):
            tipos["funcion"].add(n.lineno)
        if isinstance(n, (ast.Assign, ast.AugAssign, ast.Expr, ast.Return, ast.If)):
            tipos["sentencia"].add(n.lineno)
    for t in tokenize.generate_tokens(io.StringIO(fuente).readline):
        if t.type == tokenize.COMMENT:
            tipos["comentario"].add(t.start[0])
    alias = {"preprocesamiento": "preprocesamiento", "importacion": "preprocesamiento", "comandosdepreprocesamiento": "preprocesamiento",
             "comentario": "comentario", "variable": "variable", "funcion": "funcion", "metodo": "funcion",
             "funcionmetodo": "funcion", "sentencia": "sentencia", "sentenciasexpresiones": "sentencia", "expresion": "sentencia"}
    dado = {}
    for linea in f.read_text().splitlines():
        m = re.match(r"\s*([^:=]+)[:=]\s*(\d+)", linea)
        if m and norm(m.group(1)) in alias:
            dado[alias[norm(m.group(1))]] = int(m.group(2))
    falta = [k for k in tipos if k not in dado]
    if falta:
        raise Falla(f"Faltan elementos en elementos.txt: {', '.join(falta)} (formato «elemento: línea»).")
    mal = [f"{k} (línea {dado[k]})" for k in tipos if dado[k] not in tipos[k]]
    if mal:
        raise Falla(f"Estas líneas no contienen ese elemento: {', '.join(mal)}. Ábrelo con números de línea: cat -n test_ejemplo.py")
    return "Correcto: identificas importaciones, comentarios, variables, funciones (métodos) y sentencias en el código de pruebas."


# ------------------------------------------------------------ 2. fibonacci
def fibonacci():
    f = P / "fibo.py"
    if not f.exists():
        raise Falla("No existe /root/proyecto/fibo.py.")
    fuente = f.read_text()
    try:
        arbol = ast.parse(fuente)
    except SyntaxError as e:
        raise Falla(f"fibo.py tiene un error de sintaxis en la línea {e.lineno}: {e.msg}")
    if not any(isinstance(n, ast.FunctionDef) and n.name == "fibonacci" for n in arbol.body):
        raise Falla("fibo.py no define la función fibonacci(n).")
    if not any(t.type == tokenize.COMMENT for t in tokenize.generate_tokens(io.StringIO(fuente).readline)) and not ast.get_docstring(arbol):
        raise Falla("La tarea pide comentarios en el código: explica lo que hace cada parte importante.")
    r = py("""
import json
from fibo import fibonacci
out = {}
for n in (0, 1, 2, 5, 10, 15):
    try: out[str(n)] = list(fibonacci(n))
    except Exception as e: out[str(n)] = 'ERROR ' + type(e).__name__
for k, v in (('neg', -3), ('texto', '5'), ('real', 2.5)):
    try: fibonacci(v); out[k] = 'sin error'
    except (ValueError, TypeError) as e: out[k] = 'ok ' + type(e).__name__
    except Exception as e: out[k] = 'otro ' + type(e).__name__
print(json.dumps(out))
""")
    if r.returncode != 0:
        raise Falla(f"Al importar fibo.py falla: {(r.stderr.strip().splitlines() or ['?'])[-1]}")
    import json
    o = json.loads(r.stdout.strip().splitlines()[-1])
    for n in (0, 1, 2, 5, 10, 15):
        if o[str(n)] != FIB[:n]:
            raise Falla(f"fibonacci({n}) devuelve {o[str(n)]} y debería devolver {FIB[:n]} (la sucesión empieza 0, 1, 1, 2, 3…).")
    if o["neg"] != "ok ValueError" and not o["neg"].startswith("ok"):
        raise Falla(f"fibonacci(-3) no avisa del error ({o['neg']}): un número negativo debe lanzar una excepción (ValueError).")
    for k, ej in (("texto", "'5'"), ("real", "2.5")):
        if not o[k].startswith("ok"):
            raise Falla(f"fibonacci({ej}) no lanza un error de tipo o valor ({o[k]}): valida que n sea un entero.")
    return "Correcto: fibonacci(n) devuelve los n primeros números y rechaza con una excepción los datos no válidos."


# ------------------------------------------------------------ 3-4. pruebas y mutantes
def correr_suite(dir_):
    r = subprocess.run([sys.executable, "-m", "unittest", "test_fibo"], cwd=dir_, capture_output=True, text=True, timeout=60,
                       env={"PATH": "/usr/bin:/bin", "PYTHONDONTWRITEBYTECODE": "1", "HOME": "/root"})
    m = re.search(r"Ran (\d+) test", r.stderr)
    return r.returncode, int(m.group(1)) if m else 0, r.stderr


CORRECTA = '''
def fibonacci(n):
    if isinstance(n, bool) or not isinstance(n, int):
        raise TypeError("n debe ser un entero")
    if n < 0:
        raise ValueError("n no puede ser negativo")
    s, a, b = [], 0, 1
    for _ in range(n):
        s.append(a)
        a, b = b, a + b
    return s
'''

MUTANTES = {
    "empieza la sucesión en 1 (1, 1, 2, 3, 5…)": CORRECTA.replace("s, a, b = [], 0, 1", "s, a, b = [], 1, 1"),
    "devuelve un número de más": CORRECTA.replace("range(n)", "range(n + 1)"),
    "acepta números negativos sin avisar (devuelve [])": CORRECTA.replace('raise ValueError("n no puede ser negativo")', "return []"),
    "falla a partir del noveno número": CORRECTA.replace("a, b = b, a + b", "a, b = b, a + b + (1 if len(s) >= 8 else 0)"),
    "devuelve [0] cuando se piden cero números": CORRECTA.replace("    s, a, b = [], 0, 1", "    if n == 0:\n        return [0]\n    s, a, b = [], 0, 1"),
}


def base_pruebas():
    t = P / "test_fibo.py"
    if not t.exists():
        raise Falla("No existe /root/proyecto/test_fibo.py.")
    fuente = t.read_text()
    try:
        arbol = ast.parse(fuente)
    except SyntaxError as e:
        raise Falla(f"test_fibo.py tiene un error de sintaxis en la línea {e.lineno}: {e.msg}")
    if not any(isinstance(n, (ast.Import, ast.ImportFrom)) and "fibo" in ast.dump(n) for n in arbol.body):
        raise Falla("test_fibo.py debe importar la función de fibo.py (from fibo import fibonacci), no tener su propia copia.")
    if any(isinstance(n, ast.FunctionDef) and n.name == "fibonacci" for n in ast.walk(arbol)):
        raise Falla("test_fibo.py define su propia función fibonacci: las pruebas deben probar la de fibo.py.")
    return fuente


def pruebas():
    fuente = base_pruebas()
    if "assertEqual" not in fuente:
        raise Falla("Usa assertEqual para comparar el valor esperado con el obtenido.")
    rc, n, err = correr_suite(P)
    if n == 0:
        raise Falla("python3 -m unittest test_fibo no encuentra ninguna prueba: los métodos deben empezar por test_ y estar en una clase TestCase.")
    if rc != 0:
        raise Falla(f"Las pruebas fallan con tu fibo.py: {(err.strip().splitlines() or ['?'])[-1]}. Si fibo.py es correcto, revisa la prueba.")
    with tempfile.TemporaryDirectory() as tmp:
        shutil.copy(P / "test_fibo.py", tmp)
        Path(tmp, "fibo.py").write_text(CORRECTA)
        rc, n, err = correr_suite(tmp)
        if rc != 0:
            raise Falla("Tus pruebas fallan con una implementación correcta de Fibonacci: una prueba que falla sin motivo no sirve. "
                        f"({(err.strip().splitlines() or ['?'])[-1]})")
        Path(tmp, "fibo.py").write_text(CORRECTA.replace("    return s", "    if len(s) > 4:\n        s[4] = 99\n    return s"))
        rc, n, err = correr_suite(tmp)
        if rc == 0:
            raise Falla("Tus pruebas no comprueban que el QUINTO número de la sucesión es 3 (recuerda: las listas empiezan en la posición 0).")
    return f"Correcto: las pruebas pasan con tu implementación y comprueban que el quinto número de la sucesión es 3."


def mutantes():
    base_pruebas()
    rc, n, err = correr_suite(P)
    if rc != 0 or n == 0:
        raise Falla("Primero, las pruebas deben pasar con tu fibo.py (actividad anterior).")
    escapan = []
    with tempfile.TemporaryDirectory() as tmp:
        shutil.copy(P / "test_fibo.py", tmp)
        for desc, codigo in MUTANTES.items():
            Path(tmp, "fibo.py").write_text(codigo)
            rc, _, _ = correr_suite(tmp)
            if rc == 0:
                escapan.append(desc)
    print(f"Implementaciones erróneas detectadas: {len(MUTANTES) - len(escapan)} de {len(MUTANTES)}")
    if escapan:
        raise Falla(f"Tus pruebas aprueban {len(escapan)} implementación(es) errónea(s), por ejemplo una que {escapan[0]}. "
                    "Prueba también que el programa NO hace lo que no debe: longitudes, casos límite, errores (assertRaises) y valores lejanos.")
    return f"Correcto: tus pruebas detectan las {len(MUTANTES)} implementaciones erróneas (pruebas de mutación): prueban lo que debe hacer y lo que no."


# ------------------------------------------------------------ 5. credenciales
def credenciales():
    c = P / "conexion.py"
    if not c.exists():
        raise Falla("Has borrado conexion.py: hay que corregirlo, no eliminarlo.")
    con_secreto = [str(f) for f in P.rglob("*") if f.is_file() and SECRETO in f.read_text(errors="ignore")]
    if con_secreto:
        raise Falla(f"La contraseña sigue escrita en el proyecto: {', '.join(con_secreto)}. Todo lo que hay en el proyecto acaba en el repositorio.")
    r = subprocess.run(["revisar-secretos", str(P)], capture_output=True, text=True)
    if r.returncode != 0:
        raise Falla(f"El análisis estático sigue avisando: {r.stdout.strip().splitlines()[0]}")
    env = {"PEDIDOS_USUARIO": "app_pedidos", "PEDIDOS_CONTRASENA": SECRETO}
    ok = False
    for e in (env, {}):
        r = py(c.read_text(), env=e)
        if "Conectado" in r.stdout:
            ok = True
            break
    if not ok:
        raise Falla("conexion.py ya no conecta. Lee la contraseña de las variables de entorno PEDIDOS_USUARIO/PEDIDOS_CONTRASENA "
                    "(os.environ) o del fichero protegido /etc/pedidos/credenciales.")
    cred = Path("/etc/pedidos/credenciales")
    if cred.exists() and cred.stat().st_mode & 0o077:
        raise Falla("/etc/pedidos/credenciales es legible por otros usuarios: debe ser 600.")
    return "Correcto: las credenciales salen del código (variables de entorno o fichero protegido) y la conexión sigue funcionando."


ACTIVIDADES = {"elementos": elementos, "fibonacci": fibonacci, "pruebas": pruebas, "mutantes": mutantes, "credenciales": credenciales}

if __name__ == "__main__":
    try:
        print(ACTIVIDADES[sys.argv[1]]())
    except Falla as f:
        print(f)
        sys.exit(1)
