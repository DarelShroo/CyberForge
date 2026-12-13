#!/usr/bin/env python3
"""Crea la base de datos del directorio con cuentas dadas de baja aleatorias."""
import random
import sqlite3
import sys

ACTIVOS = [
    ("jmartin", "Julián", "Martín", "Desarrollo"),
    ("lgarcia", "Lucía", "García", "Recursos Humanos"),
    ("aperez", "Andrés", "Pérez", "Sistemas"),
    ("soconnor", "Siobhan", "O'Connor", "Desarrollo"),
    ("mlopez", "Marta", "López", "Administración"),
    ("dnavarro", "David", "Navarro", "Sistemas"),
    ("csanz", "Carmen", "Sanz", "Comercial"),
    ("rgil", "Raúl", "Gil", "Desarrollo"),
]
BAJAS = [
    ("Pablo", "García"), ("Elena", "Ruiz"), ("Sergio", "Moreno"), ("Irene", "Castro"),
    ("Hugo", "Ortega"), ("Nuria", "Vidal"), ("Óscar", "Romero"), ("Alba", "Serrano"),
]
DEPTOS = ["Comercial", "Administración", "Desarrollo", "Sistemas"]


def main(ruta):
    rnd = random.SystemRandom()
    bajas = []
    for nombre, apellido in rnd.sample(BAJAS, 3):
        usuario = f"{nombre[0].lower()}{apellido.lower()}{rnd.randint(10, 99)}"
        usuario = usuario.translate(str.maketrans("áéíóúñÓ", "aeiounO")).lower()
        bajas.append((usuario, nombre, apellido, rnd.choice(DEPTOS)))
    filas = [(*f, 1) for f in ACTIVOS] + [(*f, 0) for f in bajas]
    rnd.shuffle(filas)
    con = sqlite3.connect(ruta)
    con.execute("CREATE TABLE usuarios (id INTEGER PRIMARY KEY, usuario TEXT UNIQUE NOT NULL, "
                "nombre TEXT, apellido TEXT, departamento TEXT, activo INTEGER NOT NULL)")
    con.executemany("INSERT INTO usuarios (usuario, nombre, apellido, departamento, activo) "
                    "VALUES (?, ?, ?, ?, ?)", filas)
    con.commit()
    con.close()


if __name__ == "__main__":
    main(sys.argv[1])
