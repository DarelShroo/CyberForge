#!/usr/bin/env python3
"""Base de datos inicial del libro de firmas (contraseñas heredadas en MD5 sin sal)."""
import hashlib
import sqlite3
import sys

md5 = lambda t: hashlib.md5(t.encode()).hexdigest()
con = sqlite3.connect(sys.argv[1])
con.executescript("""
CREATE TABLE usuarios (usuario TEXT PRIMARY KEY, password TEXT NOT NULL, rol TEXT NOT NULL);
CREATE TABLE sesiones (sid TEXT PRIMARY KEY, usuario TEXT NOT NULL, creada INTEGER NOT NULL);
CREATE TABLE comentarios (id INTEGER PRIMARY KEY AUTOINCREMENT, nombre TEXT, mensaje TEXT, fecha TEXT);
CREATE TABLE intentos (usuario TEXT NOT NULL, fecha INTEGER NOT NULL);
""")
usuarios = [
    ("admin", "Moderacion-2026", "moderador"),
    ("julian", "Julian.Banca1", "usuario"),
    ("lucia", "Primavera2026", "usuario"),
    ("marta", "Primavera2026", "usuario"),
    ("objetivo", "No-La-Adivinas-77", "usuario"),
]
con.executemany("INSERT INTO usuarios VALUES (?, ?, ?)", [(u, md5(p), r) for u, p, r in usuarios])
con.executemany(
    "INSERT INTO comentarios (nombre, mensaje, fecha) VALUES (?, ?, ?)",
    [
        ("Ana", "¡Por fin podré ver mis movimientos desde el móvil!", "2026-03-01 09:12:00"),
        ("Pedro", "La transferencia inmediata funciona muy bien.", "2026-03-01 10:40:00"),
        ("Mª José O'Connor", "Gracias por la atención <3", "2026-03-02 18:05:00"),
    ],
)
con.commit()
