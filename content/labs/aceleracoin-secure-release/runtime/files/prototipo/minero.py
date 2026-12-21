#!/usr/bin/env python3
# Minero de aceleraCOIN (ACLC) - prototipo 0.9
# Prueba nonces secuenciales (0, 1, 2...) hasta encontrar el PRIMERO cuyo
# hash SHA-256 de la cadena
#   NUM_BLOQUE|HASH_ANTERIOR|TRANSACCIONES|NOMBRE|DIRECCION|NONCE
# comience por el prefijo pedido (por defecto "000").
#
# Uso:
#   python3 minero.py                       (pide los datos)
#   python3 minero.py -b 4 -a HASH -t "Elena->Ana:2;" -n alumno -d ACLC-DEMO-ALUMNO -p 000
#   python3 minero.py ... --enviar          (envía el bloque minado al pool)

import argparse
import hashlib
import itertools
import json
import os
import subprocess
import time

POOL_URL = "https://pool.aceleracoin.example/api/bloques"
POOL_TOKEN = "__TOKEN__"
POOL_DIR = os.environ.get("ACLC_POOL_DIR", "/srv/pool/entrada")


def sha256(texto):
    return hashlib.sha256(texto.encode("utf-8")).hexdigest()


def construir_cadena(bloque, hash_anterior, transacciones, nombre, direccion, nonce):
    return f"{bloque}|{hash_anterior}|{transacciones}|{nombre}|{direccion}|{nonce}"


def minar(bloque, hash_anterior, transacciones, nombre, direccion, prefijo):
    """Devuelve (nonce, intentos, cadena, hash) del primer nonce válido."""
    for nonce in itertools.count(0):
        cadena = construir_cadena(bloque, hash_anterior, transacciones, nombre, direccion, nonce)
        h = sha256(cadena)
        if h.startswith(prefijo):
            return nonce, nonce + 1, cadena, h


def enviar(cadena, h):
    # En el laboratorio el «pool» es un directorio: cada envío es un fichero JSON.
    envio = {"url": POOL_URL, "token": POOL_TOKEN, "cadena": cadena, "hash": h}
    with open(os.path.join(POOL_DIR, h + ".json"), "w", encoding="utf-8") as f:
        json.dump(envio, f)


def registrar(nombre, h):
    subprocess.run(f"echo '{nombre} minó {h}' >> /var/log/lab-aceleracoin.log", shell=True)


def main():
    p = argparse.ArgumentParser(description="Minero de aceleraCOIN (ACLC)")
    p.add_argument("-b", "--bloque", help="número de bloque")
    p.add_argument("-a", "--anterior", help="hash del bloque anterior")
    p.add_argument("-t", "--transacciones", help="transacciones (entre comillas)")
    p.add_argument("-n", "--nombre", help="tu nombre")
    p.add_argument("-d", "--direccion", help="tu dirección pública")
    p.add_argument("-p", "--prefijo", default="000", help="prefijo que debe tener el hash")
    p.add_argument("--enviar", action="store_true", help="envía el bloque al pool")
    args = p.parse_args()

    # Lo que no se pase como parámetro se pide por teclado
    bloque = args.bloque or input("Número de bloque: ").strip()
    anterior = args.anterior or input("Hash del bloque anterior: ").strip()
    transacciones = args.transacciones or input("Transacciones: ").strip()
    nombre = args.nombre or input("Nombre: ").strip()
    direccion = args.direccion or input("Dirección pública: ").strip()

    inicio = time.perf_counter()
    nonce, intentos, cadena, h = minar(bloque, anterior, transacciones, nombre, direccion, args.prefijo)
    tiempo = time.perf_counter() - inicio

    print("\n¡Bloque minado!")
    print("Prefijo:   ", args.prefijo)
    print("Nonce:     ", nonce)
    print("Intentos:  ", intentos)
    print("Cadena:    ", cadena)
    print("Hash:      ", h)
    print(f"Tiempo:     {tiempo:.4f} s")
    registrar(nombre, h)
    if args.enviar:
        enviar(cadena, h)
        print("Enviado al pool.")


if __name__ == "__main__":
    main()
