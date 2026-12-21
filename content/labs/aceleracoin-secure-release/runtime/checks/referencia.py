#!/usr/bin/env python3
"""Minero de aceleraCOIN (ACLC) 1.0.0: implementación de referencia endurecida.

Las comprobaciones la usan para validar las pruebas negativas del alumno: sus
pruebas deben pasar con este fichero y fallar con cada mutante (verificar.py
reintroduce un fallo cada vez). Cumple la especificación del escenario.
"""
import argparse
import hashlib
import json
import os
import re
import sys
import time

MAX_INTENTOS = 5_000_000
TIMEOUT = 120.0
POOL_URL = "https://pool.aceleracoin.example/api/bloques"
POOL_DIR = os.environ.get("ACLC_POOL_DIR", "/srv/pool/entrada")

CAMPO_PROHIBIDO = re.compile(r"[|\x00-\x1f\x7f]")
PREFIJO = re.compile(r"[0-9a-f]{3,5}")
HASH = re.compile(r"[0-9a-f]{64}")
BLOQUE = re.compile(r"[0-9]{1,9}")


class EntradaInvalida(ValueError):
    pass


class LimiteAlcanzado(RuntimeError):
    pass


def sha256(texto):
    return hashlib.sha256(texto.encode("utf-8")).hexdigest()


def validar_campo(valor, campo):
    if not valor or CAMPO_PROHIBIDO.search(valor):
        raise EntradaInvalida(f"{campo}: vacío o con '|' o caracteres de control")
    return valor


def validar_bloque(valor):
    if not BLOQUE.fullmatch(valor or ""):
        raise EntradaInvalida("bloque: debe ser un número decimal de 1 a 9 cifras")
    return valor


def validar_hash(valor):
    v = (valor or "").lower()
    if not HASH.fullmatch(v):
        raise EntradaInvalida("hash anterior: deben ser 64 caracteres hexadecimales")
    return v


def normalizar_prefijo(valor):
    v = (valor or "").lower()
    if not PREFIJO.fullmatch(v):
        raise EntradaInvalida("prefijo: de 3 a 5 caracteres hexadecimales")
    return v


def construir_cadena(bloque, hash_anterior, transacciones, nombre, direccion, nonce):
    return f"{bloque}|{hash_anterior}|{transacciones}|{nombre}|{direccion}|{nonce}"


def minar(bloque, hash_anterior, transacciones, nombre, direccion, prefijo,
          max_intentos=MAX_INTENTOS, timeout=TIMEOUT):
    """Devuelve (nonce, intentos, cadena, hash) del primer nonce válido."""
    bloque = validar_bloque(bloque)
    hash_anterior = validar_hash(hash_anterior)
    for valor, campo in ((transacciones, "transacciones"), (nombre, "nombre"), (direccion, "dirección")):
        validar_campo(valor, campo)
    prefijo = normalizar_prefijo(prefijo)
    limite = time.monotonic() + timeout
    for nonce in range(max_intentos):
        if nonce % 4096 == 0 and time.monotonic() >= limite:
            raise LimiteAlcanzado(f"tiempo agotado tras {nonce} intentos")
        cadena = construir_cadena(bloque, hash_anterior, transacciones, nombre, direccion, nonce)
        h = sha256(cadena)
        if h.startswith(prefijo):
            return nonce, nonce + 1, cadena, h
    raise LimiteAlcanzado(f"sin solución en {max_intentos} intentos")


def enviar(cadena, h, token):
    envio = {"url": POOL_URL, "token": token, "cadena": cadena, "hash": h}
    with open(os.path.join(POOL_DIR, h + ".json"), "w", encoding="utf-8") as f:
        json.dump(envio, f)


def positivo(tipo):
    def convertir(texto):
        valor = tipo(texto)
        if valor <= 0:
            raise argparse.ArgumentTypeError("debe ser mayor que 0")
        return valor
    return convertir


def main(argv=None):
    p = argparse.ArgumentParser(description="Minero de aceleraCOIN (ACLC) 1.0.0")
    p.add_argument("-b", "--bloque")
    p.add_argument("-a", "--anterior")
    p.add_argument("-t", "--transacciones")
    p.add_argument("-n", "--nombre")
    p.add_argument("-d", "--direccion")
    p.add_argument("-p", "--prefijo", default="000")
    p.add_argument("--max-intentos", type=positivo(int), default=MAX_INTENTOS)
    p.add_argument("--timeout", type=positivo(float), default=TIMEOUT)
    p.add_argument("--enviar", action="store_true")
    args = p.parse_args(argv)
    try:
        bloque = args.bloque or input("Número de bloque: ").strip()
        anterior = args.anterior or input("Hash del bloque anterior: ").strip()
        transacciones = args.transacciones or input("Transacciones: ").strip()
        nombre = args.nombre or input("Nombre: ").strip()
        direccion = args.direccion or input("Dirección pública: ").strip()
        token = os.environ.get("ACLC_POOL_TOKEN", "")
        if args.enviar and not token:
            raise EntradaInvalida("--enviar necesita la variable de entorno ACLC_POOL_TOKEN")
        inicio = time.monotonic()
        nonce, intentos, cadena, h = minar(bloque, anterior, transacciones, nombre, direccion,
                                           args.prefijo, args.max_intentos, args.timeout)
        tiempo = time.monotonic() - inicio
    except EOFError:
        print("error: entrada incompleta (fin de la entrada)", file=sys.stderr)
        return 2
    except EntradaInvalida as e:
        print(f"error: {e}", file=sys.stderr)
        return 2
    except LimiteAlcanzado as e:
        print(f"límite alcanzado: {e}", file=sys.stderr)
        return 3
    except KeyboardInterrupt:
        print("\ninterrumpido por el usuario", file=sys.stderr)
        return 130

    print("¡Bloque minado!")
    print("Nonce:     ", nonce)
    print("Intentos:  ", intentos)
    print("Cadena:    ", cadena)
    print("Hash:      ", h)
    print(f"Tiempo:     {tiempo:.4f} s")
    if args.enviar:
        enviar(cadena, h, token)
        print("Enviado al pool.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
