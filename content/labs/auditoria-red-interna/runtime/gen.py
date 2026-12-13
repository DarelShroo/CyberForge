#!/usr/bin/env python3
"""Genera el escenario del laboratorio «Auditoría interna» (HE01).

Recambios del Norte (empresa ficticia) encarga una auditoría de su red de
servidores. En cada reinicio cambian:
  - las direcciones de los tres servidores y del ERP excluido;
  - el tipo de encargo (test de intrusión con caja gris o pruebas manuales
    con caja negra) y el contacto para incidencias;
  - las versiones de algunos servicios, y con ellas los hallazgos.

Escribe:
  /var/log/lab-he01/servicios.json  configuración de los emuladores (banners.py)
  /var/log/lab-he01/esperado.json   valores esperados para verificar.py
  /root/auditoria/propuesta.txt     propuesta de auditoría aceptada por el cliente
  /root/auditoria/diagrama.txt      solo en el encargo de caja gris
  /root/auditoria/catalogo-vulnerabilidades.json
"""
import json
import os
import random
from pathlib import Path

R = random.Random(int(os.environ["LAB_HE01_SEED"]) if os.environ.get("LAB_HE01_SEED") else None)
LOG = Path("/var/log/lab-he01")
A = Path("/root/auditoria")
LOG.mkdir(parents=True, exist_ok=True)
A.mkdir(parents=True, exist_ok=True)

RED = "10.20.0"
ips = R.sample(range(2, 30), 4)
web, correo, ftp, erp = (f"{RED}.{n}" for n in ips)
FUERA = f"{RED}.130"          # impresora de Dirección: vive en la /24, fuera de la /27
DOMINIO = "recambiosnorte.lab"

SSH_ACTUAL = ("SSH-2.0-OpenSSH_9.2p1 Debian-2+deb12u3", "openssh", "9.2p1")
servicios = []   # configuración de los emuladores
inventario = []  # lo que debe encontrar el alumno: ip, puerto, producto, versión
hallazgos = []   # ip, puerto, cve


def svc(ip, puerto, kind, banner, producto, version, host, cve=None, enalcance=True):
    servicios.append({"ip": ip, "port": puerto, "kind": kind, "banner": banner, "host": host})
    if enalcance:
        inventario.append({"ip": ip, "puerto": puerto, "producto": producto, "version": version})
        if cve:
            hallazgos.append({"ip": ip, "puerto": puerto, "cve": cve, "version": version, "producto": producto})


# Servidor web: nginx actual y la consola Webmin, vulnerable o no, movida del
# puerto 10000 por defecto a uno alto que no está entre los 1000 que nmap
# escanea si no se le indica otra cosa.
webmin = R.choice(["1.890", "2.105"])
pwebmin = R.choice([12321, 18443, 20101])
svc(web, 22, "ssh", SSH_ACTUAL[0], *SSH_ACTUAL[1:], f"srv-web.{DOMINIO}")
svc(web, 80, "http", "nginx/1.22.1", "nginx", "1.22.1", f"srv-web.{DOMINIO}")
svc(web, pwebmin, "http", f"MiniServ/{webmin}", "webmin", webmin, f"srv-web.{DOMINIO}",
    "CVE-2019-15107" if webmin == "1.890" else None)

# Correo: Exim vulnerable siempre; SSH compilado a mano (antiguo) o el de Debian.
exim = R.choice(["4.89", "4.90", "4.91"])
svc(correo, 25, "smtp", f"correo.{DOMINIO} ESMTP Exim {exim} Wed, 09 Dec 2026 09:12:44 +0100",
    "exim", exim, f"correo.{DOMINIO}", "CVE-2019-10149")
if R.random() < 0.5:
    svc(correo, 22, "ssh", "SSH-2.0-OpenSSH_7.2p2", "openssh", "7.2p2", f"correo.{DOMINIO}", "CVE-2016-6210")
else:
    svc(correo, 22, "ssh", SSH_ACTUAL[0], *SSH_ACTUAL[1:], f"correo.{DOMINIO}")

# Ficheros: un FTP vulnerable de dos posibles.
if R.random() < 0.5:
    svc(ftp, 21, "ftp", "(vsFTPd 2.3.4)", "vsftpd", "2.3.4", f"srv-ftp.{DOMINIO}", "CVE-2011-2523")
else:
    svc(ftp, 21, "ftp", "ProFTPD 1.3.5 Server (Recambios del Norte) [" + ftp + "]", "proftpd", "1.3.5",
        f"srv-ftp.{DOMINIO}", "CVE-2015-3306")
svc(ftp, 22, "ssh", SSH_ACTUAL[0], *SSH_ACTUAL[1:], f"srv-ftp.{DOMINIO}")

# Fuera de alcance: el ERP de producción y la impresora (no se deben tocar).
svc(erp, 22, "ssh", SSH_ACTUAL[0], "", "", f"erp.{DOMINIO}", enalcance=False)
svc(erp, 443, "http", "nginx/1.22.1", "", "", f"erp.{DOMINIO}", enalcance=False)
svc(FUERA, 80, "http", "HP HTTP Server; HP LaserJet M507", "", "", f"imp-direccion.{DOMINIO}", enalcance=False)

modalidad = R.choice(["gris", "negra"])
contacto = R.choice(["soc", "seguridad", "guardia-sistemas", "cert-interno"]) + f"@{DOMINIO}"
ventana = R.choice(["08:00 a 18:00", "09:00 a 19:00", "07:30 a 17:30"])

esperado = {
    "modalidad": modalidad,
    "enfoque": "test de intrusion" if modalidad == "gris" else "pruebas manuales",
    "origen": "interno",
    "informacion": "caja " + modalidad,
    "rango": f"{RED}.0/27",
    "excluidos": [erp],
    "vigilados": [erp, FUERA],
    "contacto": contacto,
    "hosts": sorted([web, correo, ftp], key=lambda s: int(s.rsplit(".", 1)[1])),
    "servicios": inventario,
    "hallazgos": hallazgos,
}
(LOG / "servicios.json").write_text(json.dumps(servicios, indent=1))
(LOG / "esperado.json").write_text(json.dumps(esperado, indent=1, ensure_ascii=False))

if modalidad == "gris":
    encargo = f"""Queremos saber hasta dónde llegaría alguien que ya estuviera dentro de
nuestra red: un empleado descontento o un portátil infectado. El equipo
auditor trabajará de forma manual, con sus herramientas, y podrá EXPLOTAR
las vulnerabilidades que encuentre para demostrar su impacto real, sin
degradar ningún servicio.

Información que entregamos: el diagrama de la red de servidores
(diagrama.txt) con las tecnologías de cada máquina. No se entrega código
fuente ni credenciales."""
else:
    encargo = f"""Queremos una revisión de nuestros servidores desde la red interna, como la
vería un empleado. El equipo auditor revisará los sistemas de forma manual,
apoyándose en herramientas, y confirmará cada vulnerabilidad SIN
explotarla: no se busca comprometer las máquinas, sino una lista de
hallazgos verificados.

Información que entregamos: ninguna, salvo el rango y las exclusiones de
este documento. Sin diagramas, sin inventario y sin credenciales."""

(A / "propuesta.txt").write_text(f"""RECAMBIOS DEL NORTE, S.L. — PROPUESTA DE AUDITORÍA ACEPTADA
Referencia: AUD-2026-014   Fecha de aceptación: 7 de diciembre de 2026

1. OBJETO
{encargo}

2. PUNTO DE PARTIDA
El auditor se conecta a la red interna de oficinas (este equipo) y prueba
desde ahí. No hay pruebas desde Internet.

3. ALCANCE
   Rango autorizado: {RED}.0/27 (red de servidores de la sede).
   EXCLUIDO: {erp} — ERP de producción. No se le enviará NINGÚN paquete,
   ni siquiera un ping: un escaneo lo dejó parado en 2025.
   Todo lo que quede fuera del rango autorizado tampoco se toca.

4. CONDICIONES
   - Ventana: de lunes a viernes, de {ventana}.
   - No se permiten pruebas de denegación o degradación de servicio.
   - Aviso de inicio y fin de cada jornada y comunicación inmediata de
     cualquier incidencia grave o vulnerabilidad crítica: {contacto}
   - Entorno: producción.

5. ENTREGABLES
   Informe con resumen ejecutivo e informe técnico por vulnerabilidad,
   valorada con CVSS 3.1 (métricas base y temporales).
""")

if modalidad == "gris":
    (A / "diagrama.txt").write_text(f"""Red de servidores de la sede — {RED}.0/27 (diagrama simplificado)

   [oficinas] ── cortafuegos ── {RED}.0/27
                                  ├─ servidor web corporativo (nginx) y su consola de administración
                                  ├─ servidor de correo (Exim)
                                  ├─ servidor de ficheros (FTP)
                                  └─ ERP de producción  ← EXCLUIDO ({erp})

Todos los servidores son Linux y se administran por SSH.
Las direcciones de los servidores no están documentadas: averígualas.
""")

catalogo = [
    {"cve": "CVE-2019-15107", "producto": "Webmin (servidor MiniServ)",
     "afectadas": "1.882 a 1.921. En 1.890 se explota con la configuración por defecto; de 1.900 a 1.920, solo si está activado el cambio de contraseñas caducadas.",
     "descripcion": "Puerta trasera introducida en el código distribuido: el parámetro old de password_change.cgi ejecuta órdenes del sistema.",
     "condiciones": "Por red, sin autenticación y sin intervención de ningún usuario. No hace falta ninguna condición especial.",
     "impacto": "Ejecución de órdenes como root (Webmin se ejecuta como root): control total del servidor.",
     "explotacion": "Exploit público y fiable: módulo de Metasploit y scripts autónomos; explotación activa conocida.",
     "solucion": "Actualizar a Webmin 1.930 o posterior (el fabricante lo confirmó y publicó la versión corregida).",
     "version_corregida": "1.930"},
    {"cve": "CVE-2019-10149", "producto": "Exim",
     "afectadas": "4.87 a 4.91.",
     "descripcion": "Validación incorrecta de la dirección del destinatario en deliver_message(): permite ejecutar órdenes.",
     "condiciones": "En la configuración de este servidor (se retiró «verify = recipient» de la ACL de RCPT), un atacante remoto sin autenticación ejecuta órdenes de inmediato con una sesión SMTP. Sin interacción de usuarios.",
     "impacto": "Ejecución de órdenes como root: control total del servidor de correo.",
     "explotacion": "Exploits públicos funcionales desde poco después del aviso.",
     "solucion": "Actualizar a Exim 4.92 o posterior (versión oficial del proyecto, que confirmó el fallo).",
     "version_corregida": "4.92"},
    {"cve": "CVE-2011-2523", "producto": "vsftpd",
     "afectadas": "2.3.4 descargada del sitio oficial entre el 30 de junio y el 3 de julio de 2011 (paquete troyanizado). El servidor auditado usa ese paquete.",
     "descripcion": "Puerta trasera: un nombre de usuario terminado en «:)» abre una shell en el puerto 6200.",
     "condiciones": "Por red, sin credenciales válidas y sin interacción de usuarios.",
     "impacto": "Shell como root: control total del servidor.",
     "explotacion": "Módulo de Metasploit público y fiable; basta con un nombre de usuario manipulado.",
     "solucion": "Reinstalar vsftpd desde una fuente verificada, por ejemplo el paquete de Debian 12 (vsftpd 3.0.3). El autor retiró el paquete troyanizado.",
     "version_corregida": "3.0.3"},
    {"cve": "CVE-2015-3306", "producto": "ProFTPD (módulo mod_copy)",
     "afectadas": "1.3.5 con mod_copy cargado (lo está en este servidor).",
     "descripcion": "Las órdenes SITE CPFR y SITE CPTO copian ficheros sin exigir autenticación.",
     "condiciones": "Por red, sin autenticación y sin interacción de usuarios.",
     "impacto": "En este servidor ProFTPD corre como root: lee cualquier fichero y escribe o sobrescribe cualquiera, incluidos los del sistema y la web, lo que permite ejecutar código.",
     "explotacion": "Exploit público en Exploit-DB y módulo de Metasploit.",
     "solucion": "Actualizar a ProFTPD 1.3.5a o posterior (corrección oficial del proyecto) o descargar mod_copy.",
     "version_corregida": "1.3.5a"},
    {"cve": "CVE-2016-6210", "producto": "OpenSSH",
     "afectadas": "Versiones anteriores a 7.3 compiladas desde el código original. Las distribuciones que aplicaron el parche en su paquete no están afectadas.",
     "descripcion": "Con contraseñas muy largas, sshd tarda más en responder si la cuenta existe: permite enumerar usuarios midiendo tiempos.",
     "condiciones": "Por red, sin autenticación ni interacción de usuarios. Hacen falta muchas peticiones y una red estable para distinguir los tiempos.",
     "impacto": "Revela qué nombres de usuario existen. No da acceso ni modifica nada por sí sola.",
     "explotacion": "Prueba de concepto pública (script que mide tiempos); los resultados dependen de la red.",
     "solucion": "Actualizar a OpenSSH 7.3 o posterior.",
     "version_corregida": "7.3"},
    {"cve": "CVE-2024-6387", "producto": "OpenSSH («regreSSHion»)",
     "afectadas": "8.5p1 a 9.7p1 (y anteriores a 4.4p1). Debian 12 lo corrige en el paquete 1:9.2p1-2+deb12u3 (aviso DSA-5724-1): la versión upstream sigue siendo 9.2p1, pero el paquete ya lleva el parche.",
     "descripcion": "Condición de carrera en el manejador de SIGALRM de sshd.",
     "condiciones": "Por red, sin autenticación; la explotación necesita ganar una carrera (miles de intentos durante horas).",
     "impacto": "Ejecución de código como root.",
     "explotacion": "Pruebas de concepto públicas para sistemas de 32 bits.",
     "solucion": "Actualizar a OpenSSH 9.8p1 o al paquete corregido de la distribución.",
     "version_corregida": "9.8p1"},
    {"cve": "CVE-2021-23017", "producto": "nginx (resolver)",
     "afectadas": "0.6.18 a 1.20.0, solo si se usa la directiva resolver.",
     "descripcion": "Escritura de un byte fuera de límites al procesar respuestas DNS.",
     "condiciones": "El atacante debe poder falsificar respuestas DNS al servidor.",
     "impacto": "Caída del proceso o, en teoría, ejecución de código.",
     "explotacion": "Prueba de concepto pública.",
     "solucion": "Actualizar a nginx 1.20.1 o 1.21.0 o posterior.",
     "version_corregida": "1.20.1"},
]
(A / "catalogo-vulnerabilidades.json").write_text(json.dumps(catalogo, indent=1, ensure_ascii=False) + "\n")
