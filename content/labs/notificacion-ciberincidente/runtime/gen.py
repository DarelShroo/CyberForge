#!/usr/bin/env python3
"""Genera el escenario del laboratorio «Notificar un ciberincidente» (IC05).

Agencia de Trámites Digitales (ATD), organismo público autonómico ficticio
sujeto al ENS. Cronología fija; las magnitudes que fijan el NIVEL DE IMPACTO
(equipos afectados, horas de interrupción, jornadas-persona) cambian en cada
reinicio. Las respuestas esperadas se guardan en /var/log/lab-ic05.
"""
import csv
import json
import random
import sys
from datetime import datetime, timedelta
from pathlib import Path

N = Path("/root/notificacion")
EST = Path("/var/log/lab-ic05")
r = random.Random()
FMT = "%Y-%m-%d %H:%M"

ATAC = f"198.51.100.{r.randint(20, 220)}"
TICKET = f"CCN-CERT#2026-{r.randint(100000, 999999)}"
CUENTA = "adm.sistemas"

# --- Inventario (40 equipos) ---------------------------------------------------
inv = ([("SRV-SEDE-01", "Sede electrónica (web)"), ("SRV-SEDE-02", "Sede electrónica (aplicación)"),
        ("SRV-BD-01", "Base de datos de expedientes"), ("SRV-BD-02", "Base de datos de registro"),
        ("SRV-AD-01", "Controlador de dominio"), ("SRV-AD-02", "Controlador de dominio"),
        ("SRV-VPN-01", "Concentrador VPN"), ("SRV-CORREO-01", "Correo")]
       + [(f"SRV-FICH-{i:02d}", "Servidor de ficheros") for i in range(1, 7)]
       + [(f"PC-TRAM-{i:02d}", "Puesto de tramitación") for i in range(1, 21)]
       + [(f"PC-DIR-{i:02d}", "Puesto de dirección") for i in range(1, 7)])
assert len(inv) == 40

# --- Magnitudes variables ------------------------------------------------------
afect_n = r.choice([9, 12, 16, 19, 23, 26, 31, 33])          # 22,5 % … 82,5 %
horas = r.choice([0.5, 2, 3.5, 6, 9.5, 12])
usuarios_pct = r.randint(30, 60)
jp_horas = r.choice([28, 52, 96, 180, 260, 300])               # 3,5 … 37,5 jornadas
obligatorios = ["SRV-SEDE-01", "SRV-BD-01", "SRV-FICH-01"]
resto = [h for h, _ in inv if h not in obligatorios and h not in ("SRV-VPN-01", "SRV-AD-01")]
afectados = obligatorios + r.sample(resto, afect_n - len(obligatorios))

pct = afect_n * 100 / 40
jp = jp_horas / 8
NIV = ["sin impacto", "bajo", "medio", "alto", "muy alto", "crítico"]


def nivel_sistemas(p):
    return 4 if p > 75 else 3 if p > 50 else 2 if p > 20 else 1


def nivel_interrupcion(h, u):
    return 4 if h > 8 and u > 35 else 3 if h > 1 and u > 10 else 2 if u > 5 else 1


def nivel_jp(j):
    return 4 if j > 30 else 3 if j > 5 else 2 if j >= 1 else 1


imp = max(nivel_sistemas(pct), nivel_interrupcion(horas, usuarios_pct), nivel_jp(jp))
PELIG = 3                                                    # alto (ver conclusión)
notif = max(imp, PELIG)

# --- Cronología ----------------------------------------------------------------
t_phish = datetime(2026, 12, 9, 22, 10)
t_vpn = datetime(2026, 12, 9, 23, 2)
t_dump = datetime(2026, 12, 9, 23, 41)
t_cifrado = datetime(2026, 12, 10, 2, 30)
t_down = datetime(2026, 12, 10, 2, 35)
t_up = t_down + timedelta(hours=horas)
t_det = datetime(2026, 12, 10, 2, 31)
t_inicial = datetime(2026, 12, 10, 8, 30)

N.mkdir(parents=True, exist_ok=True)
for d in ("/var/log/siem", "/var/log/edr", "/var/log/monitor"):
    Path(d).mkdir(parents=True, exist_ok=True)

# SIEM (NDJSON): solo lo marcado como alerta lo vio el SOC en el momento.
ev = [
    (t_phish, "pasarela-correo", False, f"Usuario {CUENTA} abre enlace de 'Renovación de certificado' (dominio atd-certificados.example)"),
    (t_phish + timedelta(minutes=3), "proxy", False, f"POST de credenciales a atd-certificados.example desde PC-DIR-02 (sesión {CUENTA})"),
    (t_vpn, "SRV-VPN-01", False, f"Inicio de sesión VPN correcto de {CUENTA} desde {ATAC} (geolocalización: fuera de la UE)"),
    (t_vpn + timedelta(minutes=9), "SRV-AD-01", False, f"{CUENTA} añadido al grupo 'Admins. del dominio' por {CUENTA}"),
    (t_dump, "SRV-BD-01", False, f"Exportación completa de la tabla 'expedientes_ciudadanos' (148.230 filas: DNI, nombre, domicilio, expediente) por {CUENTA}"),
    (t_dump + timedelta(minutes=22), "cortafuegos", False, f"Salida de 2,1 GB por HTTPS desde SRV-BD-01 hacia {ATAC}"),
    (t_cifrado, "edr", False, "Proceso 'svc_upd.exe' renombrando ficheros a *.locked en SRV-FICH-01"),
    (t_det, "siem", True, "ALERTA ALTA: cifrado masivo de ficheros en varios equipos (regla R-112)"),
    (t_down, "monitor", True, "ALERTA: sede electrónica sin servicio (HTTP 503)"),
]
with open("/var/log/siem/eventos.ndjson", "w") as f:
    for t, src, al, msg in ev:
        f.write(json.dumps({"@timestamp": t.strftime("%Y-%m-%dT%H:%M:00+01:00"), "origen": src, "alerta": al, "mensaje": msg}, ensure_ascii=False) + "\n")

with open(N / "inventario.csv", "w", newline="") as f:
    w = csv.writer(f, delimiter=";")
    w.writerow(["equipo", "funcion"])
    w.writerows(inv)
with open("/var/log/edr/estado-equipos.csv", "w", newline="") as f:
    w = csv.writer(f, delimiter=";")
    w.writerow(["equipo", "estado", "ultima_vez"])
    for h, _ in inv:
        w.writerow([h, "CIFRADO" if h in afectados else "LIMPIO", "2026-12-10 07:00"])

with open("/var/log/monitor/sede.log", "w") as f:
    t = datetime(2026, 12, 10, 0, 0)
    while t < datetime(2026, 12, 10, 23, 59):
        f.write(f"{t.strftime(FMT)} sede-electronica {'DOWN 503' if t_down <= t < t_up else 'OK 200'}\n")
        t += timedelta(minutes=5)

# Partes de horas del equipo de respuesta.
partes, quedan = [], jp_horas
tec = ["tecnico1", "tecnico2", "tecnico3", "analista1", "analista2"]
dia = datetime(2026, 12, 10)
while quedan > 0:
    for p in tec:
        h = min(quedan, 8)
        if h <= 0:
            break
        partes.append((p, dia.strftime("%Y-%m-%d"), h))
        quedan -= h
    dia += timedelta(days=1)
with open(N / "partes-horas.csv", "w", newline="") as f:
    w = csv.writer(f, delimiter=";")
    w.writerow(["persona", "fecha", "horas"])
    w.writerows(partes)

(N / "correo-ccn-cert.eml").write_text(f"""From: incidentes@ccn-cert.example
To: seguridad@atd.example
Date: Thu, 10 Dec 2026 09:12:00 +0100
Subject: [{TICKET}] Recibida notificación de ciberincidente - ATD

Buenos días:

Hemos registrado su notificación inicial con el identificador {TICKET}.
Mantenga este identificador, sin modificarlo, en el asunto de todas las
comunicaciones relativas a este ciberincidente.

Clasificación y valores iniciales asignados: pendientes de su valoración.

Un saludo,
Equipo de gestión de incidentes
""")

(N / "caso.txt").write_text(f"""AGENCIA DE TRÁMITES DIGITALES (ATD) — organismo público autonómico (ficticio)
Ámbito: una comunidad autónoma. Sujeto al Esquema Nacional de Seguridad
(categoría MEDIA). No es operador de servicios esenciales ni infraestructura
crítica. Responsable de Seguridad (ENS), Responsable del Sistema y Delegado
de Protección de Datos (dpd@atd.example) designados.

Datos para valorar el IMPACTO (Tabla 5 de la Guía Nacional):
- Inventario: inventario.csv (todos los sistemas de la organización).
- Estado tras el incidente: /var/log/edr/estado-equipos.csv.
- Disponibilidad de la sede: /var/log/monitor/sede.log (comprobación cada
  5 min). La interrupción va desde la primera comprobación DOWN hasta la
  primera OK posterior.
- La sede electrónica concentra el {usuarios_pct} % de los usuarios de la ATD.
- Esfuerzo de resolución: partes-horas.csv (1 jornada-persona = 8 horas).
- Impacto económico estimado: 85.000 €. Sin cobertura en medios por ahora.

Eventos: /var/log/siem/eventos.ndjson («alerta»: true = lo que vio el SOC).

La notificación inicial al CSIRT se envió el 2026-12-10 a las 08:30.
Respuesta del CSIRT: correo-ccn-cert.eml.
""")

esperado = {
    "atacante": ATAC, "ticket": TICKET, "afectados": sorted(afectados),
    "pct": pct, "horas": horas, "usuarios_pct": usuarios_pct, "jp": jp,
    "impacto": NIV[imp], "peligrosidad": NIV[PELIG], "nivel": NIV[notif],
    "fecha_incidente": [t_phish.strftime(FMT), t_vpn.strftime(FMT)],
    "fecha_deteccion": t_det.strftime(FMT), "inicial": t_inicial.strftime(FMT),
    "intermedia": (t_inicial + timedelta(hours=72)).strftime(FMT) if notif == 4 else None,
    "final": (t_inicial + timedelta(days=40)).strftime(FMT) if notif == 4 else None,
    "cierre_dias": {3: 45, 4: 90}[notif],
}
EST.mkdir(mode=0o700, parents=True, exist_ok=True)
(EST / "esperado.json").write_text(json.dumps(esperado, ensure_ascii=False))
print(f"impacto {NIV[imp]} ({pct:.1f} % equipos, {horas} h, {jp:.1f} JP); nivel {NIV[notif]}", file=sys.stderr)
