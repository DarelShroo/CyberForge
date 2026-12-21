#!/usr/bin/env python3
"""Batería hostil de la versión 1.0.0 del minero (la usa verificar.py).

Uso: python3 -I bateria.py <directorio con minero.py>
Ejecuta las pruebas de la especificación contra el minero.py del directorio y
termina en la primera que falla. La última línea es el mensaje para el alumno.
"""
import ast
import importlib.util
import inspect
import os
import signal
import subprocess
import sys
import time

D = ("4", "0004a5f290f1615860d909642c4209c13709b7bdaed080f33a822f4aab7e05c0",
     "Elena->Ana:2;Bruno->David:1;", "alumno", "ACLC-DEMO-ALUMNO")
ARGS = ["-b", D[0], "-a", D[1], "-t", D[2], "-n", D[3], "-d", D[4]]
NONCE = {"000": 2754, "0000": 92848}
DIFICIL = "04ec3"  # sin solución en los primeros 8 millones de nonces con estos datos


class Falla(Exception):
    pass


def cargar(ruta):
    spec = importlib.util.spec_from_file_location("minero_alumno", ruta)
    mod = importlib.util.module_from_spec(spec)
    try:
        spec.loader.exec_module(mod)
    except Exception as e:  # el código del alumno puede fallar de cualquier forma al importarse
        raise Falla(f"minero.py no se puede importar: {type(e).__name__}: {e}")
    for nombre in ("minar", "main", "EntradaInvalida", "LimiteAlcanzado"):
        if not hasattr(mod, nombre):
            raise Falla(f"Falta «{nombre}» en minero.py: la especificación 1.0.0 lo exige.")
    parametros = inspect.signature(mod.minar).parameters
    if not {"max_intentos", "timeout"} <= set(parametros):
        raise Falla("minar() debe aceptar los parámetros max_intentos y timeout (especificación 1.0.0).")
    if not issubclass(mod.EntradaInvalida, ValueError):
        raise Falla("EntradaInvalida debe heredar de ValueError.")
    return mod


def rechaza(mod, args, que):
    try:
        mod.minar(*args, max_intentos=200_000, timeout=5)
    except ValueError:
        return
    except mod.LimiteAlcanzado:
        raise Falla(f"{que}: minar() lo acepta y se queda buscando hasta el límite; debe rechazarlo antes de minar (EntradaInvalida).")
    except Exception as e:
        raise Falla(f"{que}: minar() lanza {type(e).__name__} en vez de EntradaInvalida.")
    raise Falla(f"{que}: minar() lo acepta y devuelve un bloque.")


def ejecutar(ruta, args, stdin=subprocess.DEVNULL, env=None, timeout=20):
    e = {"PATH": "/usr/bin:/bin", "LANG": "C.UTF-8"}
    e.update(env or {})
    return subprocess.run([sys.executable, "-I", ruta, *args], stdin=stdin, capture_output=True,
                          text=True, env=e, timeout=timeout)


def sin_traza(r, que):
    if "Traceback" in r.stderr:
        raise Falla(f"{que}: el programa termina con una traza de Python; gestiona la excepción y muestra un mensaje claro.")


def probar(directorio):
    ruta = os.path.join(directorio, "minero.py")
    mod = cargar(ruta)

    # Funcionalidad: el endurecimiento no puede romper el minado.
    for prefijo, nonce in NONCE.items():
        try:
            r = mod.minar(*D, prefijo)
        except Exception as e:
            raise Falla(f"minar(datos de prueba, '{prefijo}') falla: {type(e).__name__}: {e}")
        if tuple(r[:2]) != (nonce, nonce + 1):
            raise Falla(f"Con el prefijo {prefijo} el primer nonce válido es {nonce} (intentos {nonce + 1}); tu minar() devuelve {r[:2]}.")
    print("[OK] el minado sigue siendo correcto (000 y 0000)")

    # H1: delimitadores y caracteres de control en los campos.
    for valor in ("Ana|Trampa", "Ana\nTrampa", "Ana\rTrampa", "Ana\x00"):
        for i, campo in ((2, "transacciones"), (3, "nombre"), (4, "dirección")):
            datos = list(D)
            datos[i] = valor
            rechaza(mod, datos + ["000"], f"{campo} = {valor!r}")
    r = ejecutar(ruta, ARGS[:6] + ["-n", "Ana|Trampa", "-d", D[4]])
    if r.returncode != 2:
        raise Falla(f"main con -n 'Ana|Trampa' debe terminar con código 2; termina con {r.returncode}.")
    sin_traza(r, "-n 'Ana|Trampa'")
    print("[OK] H1: delimitadores rechazados")

    # H2: prefijos que anulan la prueba de trabajo.
    for p in ("", "0", "00"):
        rechaza(mod, list(D) + [p], f"prefijo {p!r}")
    print("[OK] H2: prefijos sin trabajo rechazados")

    # H3: prefijos imposibles o mal formados; normalización.
    for p in ("0" * 65, "xyz", "00000000", "000\n", " 000", "0O0", "٠٠٠"):
        rechaza(mod, list(D) + [p], f"prefijo {p!r}")
    try:
        r = mod.minar(*D, "26A", max_intentos=200_000, timeout=10)
    except Exception as e:
        raise Falla(f"El prefijo '26A' es hexadecimal válido: normalízalo a minúsculas en vez de rechazarlo ({type(e).__name__}).")
    if not r[3].startswith("26a"):
        raise Falla("Con el prefijo '26A' el hash debe empezar por 26a.")
    for valor, que in ((D[1].upper(), None), (D[1][:-1], "hash anterior de 63 caracteres"),
                       (D[1][:-1] + "g", "hash anterior con una 'g'"), (D[1] + "\n", "hash anterior con salto de línea"),
                       ("٣", "bloque con dígitos no ASCII"), ("-1", "bloque negativo"), ("4\n", "bloque con salto de línea")):
        datos = list(D)
        datos[0 if que and "bloque" in que else 1] = valor
        if que is None:
            r = mod.minar(*datos, "000")
            if D[1] not in r[2]:
                raise Falla("Un hash anterior en mayúsculas es válido: normalízalo a minúsculas antes de construir la cadena.")
        else:
            rechaza(mod, datos + ["000"], que)
    print("[OK] H3: validación hexadecimal, longitud y normalización")

    # H4: límites de intentos y de tiempo, con reloj monotónico.
    try:
        mod.minar(*D, "0000", max_intentos=1000)
        raise Falla("minar(..., '0000', max_intentos=1000) devuelve un bloque: el primer nonce válido es 92848, debe lanzar LimiteAlcanzado.")
    except mod.LimiteAlcanzado:
        pass
    t = time.monotonic()
    try:
        mod.minar(*D, DIFICIL, timeout=0.5)
        raise Falla(f"minar(..., '{DIFICIL}', timeout=0.5) no respeta el tiempo límite.")
    except mod.LimiteAlcanzado:
        if time.monotonic() - t > 4:
            raise Falla("El límite de tiempo se comprueba demasiado tarde (más de 4 s para un timeout de 0,5 s).")
    r = ejecutar(ruta, ARGS + ["-p", "0000", "--max-intentos", "1000"])
    if r.returncode != 3:
        raise Falla(f"Con --max-intentos 1000 y prefijo 0000 el programa debe terminar con código 3; termina con {r.returncode}.")
    sin_traza(r, "--max-intentos 1000")
    arbol = ast.parse(open(ruta, encoding="utf-8").read())
    llamadas = {f"{n.func.value.id}.{n.func.attr}" for n in ast.walk(arbol)
                if isinstance(n, ast.Call) and isinstance(n.func, ast.Attribute) and isinstance(n.func.value, ast.Name)}
    if "time.monotonic" not in llamadas:
        raise Falla("Mide el tiempo límite con time.monotonic(): el reloj de pared (time.time) puede saltar si se ajusta la hora.")
    if "time.time" in llamadas:
        raise Falla("Queda alguna llamada a time.time(): para medir intervalos usa solo time.monotonic().")
    print("[OK] H4: límites de intentos y de tiempo (reloj monotónico)")

    # H5: fin de la entrada e interrupción.
    r = ejecutar(ruta, [])
    if r.returncode != 2:
        raise Falla(f"Sin argumentos y con la entrada cerrada (< /dev/null) debe terminar con código 2; termina con {r.returncode}.")
    sin_traza(r, "entrada cerrada (EOF)")
    e = {"PATH": "/usr/bin:/bin", "LANG": "C.UTF-8"}
    proc = subprocess.Popen([sys.executable, "-I", ruta, *ARGS, "-p", DIFICIL, "--timeout", "60"],
                            stdin=subprocess.DEVNULL, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, env=e)
    time.sleep(1.5)
    proc.send_signal(signal.SIGINT)
    try:
        _, err = proc.communicate(timeout=5)
    except subprocess.TimeoutExpired:
        proc.kill()
        raise Falla("Tras Ctrl+C (SIGINT) el programa sigue minando: debe terminar.")
    if proc.returncode == -signal.SIGINT:
        raise Falla("Tras Ctrl+C el proceso muere por la señal (KeyboardInterrupt sin capturar): captúrala y termina con código 130.")
    if proc.returncode != 130:
        raise Falla(f"Tras Ctrl+C debe terminar con código 130; termina con {proc.returncode}.")
    if "Traceback" in err:
        raise Falla("Ctrl+C termina con una traza de KeyboardInterrupt: captúrala y muestra un mensaje.")
    print("[OK] H5: EOF y Ctrl+C gestionados (códigos 2 y 130, sin trazas)")


def main():
    try:
        probar(sys.argv[1])
    except Falla as e:
        print(e)
        return 1
    except subprocess.TimeoutExpired:
        print("El programa tarda demasiado en una de las pruebas (¿falta un límite?).")
        return 1
    print("Batería hostil superada.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
