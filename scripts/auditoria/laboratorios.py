#!/usr/bin/env python3
"""Inventario de laboratorios: existentes (estado con evidencia) y propuestos.

Escribe docs/auditoria/datos/laboratorios.json. Las referencias a RA/CE se
comprueban contra la matriz curricular; los ids propuestos deben coincidir con
los usados en scripts/auditoria/matriz_curricular.py.

Estados (según el encargo de auditoría):
  implemented  contenido y entorno desarrollados
  tested       pruebas técnicas realizadas (errores típicos y comprobaciones)
  validated    práctica completa ejecutada desde un estado limpio siguiendo
               las instrucciones (API y terminal interactiva) y reinicio
  proposed     no existe; diseño propuesto por esta auditoría
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
MATRIZ = json.loads((ROOT / "docs/auditoria/datos/matriz-curricular.json").read_text())

BASE = "Contenedor Debian 12 por sesión (lab-manager), red interna sin Internet, 256 MB, 0,5 CPU, cap_drop ALL + 12 capacidades"
MULTI = "Topología multicontenedor por sesión: atacante/administrador + objetivo(s) en 1-2 redes internas propias (requiere ampliar lab-manager)"

EXISTENTES = {
    "linux-service-hardening": {"ce": ["5022 RA7 a", "5022 RA7 c"], "evidencia": "tests/e2e/02-lab.test.js (prueba específica)"},
    "ssh-autenticacion-fuerte": {"ce": ["5022 RA2 a", "5022 RA2 d", "5022 RA7 c"]},
    "credenciales-pki-radius": {"ce": ["5022 RA2 c", "5022 RA3 b", "5022 RA3 c", "5022 RA3 d", "5022 RA3 e"]},
    "cortafuegos-dmz": {"ce": ["5022 RA5 a", "5022 RA5 d", "5021 RA3 e"]},
    "integrity-backup": {"ce": ["5022 RA7 e", "5021 RA4 b", "5021 RA4 d"]},
    "analisis-registros-ddos": {"ce": ["5022 RA5 c", "5022 RA5 d", "5021 RA2 b", "5021 RA3 b", "5021 RA3 c"]},
    "auditoria-permisos-suid": {"ce": ["5022 RA6 e"]},
    "bastionado-ssh-acme": {"ce": ["5022 RA7 c"]},
    "superficie-hids-copias": {"ce": ["5022 RA7 a", "5022 RA7 d", "5022 RA7 e"]},
    "vulnerability-prioritization": {"ce": ["5023 RA2 d", "5025 RA1 f", "5025 RA1 h"]},
    "pruebas-unitarias-fibonacci": {"ce": ["5023 RA1 c", "5023 RA1 d"]},
    "inyeccion-sql-directorio": {"ce": ["5023 RA2 d", "5023 RA3 a", "5023 RA3 b"]},
}

# id: (asignatura, título, objetivos, herramientas, arquitectura, dependencias, riesgos, validación, prioridad, complejidad)
P = {
 # ---------------- BRS
 "riesgos-plan-medidas": ("5022", "Análisis de riesgos y plan de medidas de una pyme",
   "Inventariar activos, valorar amenazas y riesgo (inherente/residual) y priorizar medidas.", "jq, python3, ficheros CSV/JSON",
   BASE + "; entregables estructurados (CSV/JSON) en /root/informe", "Ninguna", "Comprobaciones demasiado rígidas: aceptar rangos y justificaciones por campos cerrados.",
   "Valores calculados (probabilidad × impacto) y orden de prioridades comprobados contra los datos del escenario.", "media", "media"),
 "politica-contrasenas-pam": ("5022", "Política de contraseñas con PAM",
   "Aplicar pam_pwquality, caducidad (chage), bloqueo por intentos (pam_faillock) e historial.", "libpam-pwquality, passwd, login",
   BASE, "Ninguna (paquetes ya en la imagen)", "Bloquear la cuenta de la plataforma: usar cuentas del escenario.",
   "passwd rechaza contraseñas débiles; chage -l; faillock tras N intentos con su real.", "alta", "baja"),
 "certificados-acceso-remoto": ("5022", "Certificados como medio de acceso remoto",
   "Acceso SSH con certificados de usuario firmados por una CA (y/o TLS mutuo).", "openssh (ssh-keygen -s), openssl",
   BASE, "Ampliación de credenciales-pki-radius", "Ninguno relevante.",
   "Conexión real con certificado válido; rechazo de caducado/revocado (KRL).", "media", "baja"),
 "segmentacion-enrutamiento": ("5022", "Segmentación, VLAN y subnetting",
   "Dividir una red plana en subredes enrutadas, VLAN 802.1Q y reglas entre segmentos.", "iproute2, nftables",
   MULTI + "; enlaces VLAN con ip link type vlan sobre la red interna", "lab-manager multicontenedor; NET_ADMIN en el router del escenario",
   "Que el alumno rompa la conectividad del agente: red de control separada.",
   "Ping/tcp entre segmentos según la matriz de flujos; direcciones dentro de las subredes calculadas.", "alta", "alta"),
 "tunel-vpn-sedes": ("5022", "Túnel seguro entre dos sedes",
   "Unir dos redes con WireGuard u OpenVPN y comprobar cifrado y rutas.", "wireguard-tools o openvpn",
   MULTI + "; requiere /dev/net/tun (OpenVPN/wireguard-go) o el módulo del núcleo", "Dispositivo tun en el contenedor (decisión de seguridad del anfitrión)",
   "Exponer dispositivos del anfitrión; limitar a /dev/net/tun.", "Tráfico entre sedes solo por el túnel (captura sin texto claro).", "media", "alta"),
 "analisis-trafico-tshark": ("5022", "Errores de configuración en capturas de tráfico",
   "Encontrar en pcap servicios en claro, DHCP/ARP anómalos y configuraciones erróneas.", "tshark, tcpdump",
   BASE + "; capturas generadas en la construcción y declaradas", "Paquete tshark (disponible en Debian 12)", "Capturas grandes: limitar tamaño.",
   "Respuestas exactas (IP, puerto, credencial expuesta) y regla correctora aplicada.", "alta", "media"),
 "registros-cortafuegos": ("5022", "Registros de cortafuegos",
   "Activar log en nftables, generar tráfico y detectar comportamientos no deseados.", "nftables (log), journal o ulogd",
   BASE, "Recepción de logs del núcleo en contenedor (nflog/ulogd)", "El log del núcleo puede no llegar al contenedor: usar nflog + ulogd2.",
   "Reglas con log presentes; IP/puertos anómalos identificados; contramedida aplicada.", "media", "media"),
 "monitorizacion-servicios": ("5022", "Monitorización de servicios",
   "Instalar y configurar monitorización (p. ej. monit o Prometheus node exporter ligero) y alertas.", "monit (o equivalente ligero)",
   BASE, "Paquete adicional en la imagen", "Consumo de memoria.", "Alertas generadas al parar un servicio.", "baja", "media"),
 "grub-cifrado-config": ("5022", "Arranque protegido y cifrado (configuración)",
   "Contraseña PBKDF2 de GRUB y análisis de configuración LUKS/crypttab sin arrancar.", "grub-common, cryptsetup (solo herramientas)",
   BASE + "; ficheros de configuración, sin dispositivos de bloque", "Ninguna", "No es una práctica de arranque real: declararlo.",
   "Fichero grub.cfg con superusers y hash válido; respuestas sobre luksDump.", "baja", "baja"),
 "endurecimiento-procesos": ("5022", "Hardening de procesos",
   "Revisar ASLR, volcados de memoria, ptrace y hardening de binarios (checksec).", "sysctl (lectura), checksec/readelf",
   BASE + "; los sysctl del núcleo son de solo lectura en el contenedor", "Ninguna", "No se puede cambiar el núcleo del anfitrión: trabajar con límites (ulimit, prctl) y binarios.",
   "Binarios compilados con PIE/RELRO/canario verificados con readelf; core dumps desactivados para el servicio.", "baja", "media"),
 "ids-suricata": ("5021", "IDS de red con reglas propias",
   "Escribir reglas (ping, SSH, phpMyAdmin) y verificar alertas con tráfico generado.", "Suricata (imagen oficial; no está en Debian 12), o Snort 3",
   MULTI + "; sensor en la red del escenario", "Imagen adicional y más memoria (≥512 MB)", "Memoria y CPU; mantener reglas en solo lectura del sensor salvo las del alumno.",
   "eve.json contiene las alertas esperadas con los SID del alumno y ninguna falsa.", "alta", "alta"),
 "siem-ligero": ("5021", "Correlación y cuadro de monitorización",
   "Ingerir registros de varias fuentes, normalizar campos y contar eventos (equivalente a la tarea ELK).", "jq, sqlite3 (o Loki/Vector si se amplía)",
   BASE, "ELK necesita ≥2 GB: perfil ampliado opcional", "Simplificar en exceso: declarar la equivalencia con ELK.",
   "Consultas y contadores exactos sobre los registros del escenario.", "media", "media"),
 "triaje-alertas": ("5021", "Triaje y clasificación de incidentes",
   "Clasificar alertas con la taxonomía de la Guía nacional y valorar peligrosidad/impacto.", "jq, python3",
   BASE + "; alertas generadas", "Ninguna", "Ambigüedad de la taxonomía: aceptar las categorías equivalentes.",
   "Clasificación y nivel de cada alerta comparados con la solución.", "alta", "baja"),
 "osint-offline": ("5021", "OSINT sin conexión",
   "Investigar una organización ficticia en un corpus local (web, DNS, metadatos, repositorios).", "exiftool, grep, jq, git",
   BASE + "; corpus ficticio sin Internet", "Ninguna", "No usar datos de personas reales.", "Hallazgos exactos (correos, versiones, credenciales filtradas).", "media", "media"),
 "triaje-host-comprometido": ("5021", "Investigación de un host comprometido",
   "Recoger evidencias con hash, reconstruir la cronología (binario troyanizado, conexión 6666/TCP) y contener.", "ps, ss, sha256sum, find, journal, nftables",
   BASE + "; proceso y persistencia simulados e inocuos", "Ninguna", "El artefacto debe ser inocuo y no salir de la red interna.",
   "Hashes y cadena de custodia en el informe; proceso detenido; persistencia retirada; regla de bloqueo.", "alta", "media"),
 "respuesta-recuperacion": ("5021", "Erradicación, recuperación y lecciones aprendidas",
   "Aplicar un playbook, restaurar el servicio y documentar lecciones aprendidas.", "systemd-like scripts, rsync, nftables",
   BASE, "Ninguna", "-", "Servicio restaurado y verificado; informe con campos obligatorios.", "media", "media"),
 "notificacion-incidentes": ("5021", "Notificación de incidentes",
   "Decidir destinatarios y plazos y rellenar formularios de notificación (INCIBE-CERT, AEPD).", "Formulario estructurado (JSON/YAML)",
   BASE, "Ninguna", "Normativa cambiante: fechar las reglas.", "Plazos y destinatarios correctos según el caso.", "media", "baja"),
 "plan-concienciacion": ("5021", "Plan de concienciación y auditoría de cumplimiento",
   "Diseñar acciones de concienciación y auditar su cumplimiento con indicadores.", "Plantillas estructuradas",
   BASE, "Ninguna", "-", "Campos obligatorios, indicadores calculados.", "baja", "baja"),
 # ---------------- PPS
 "xss-sesiones-cabeceras": ("5023", "XSS, sesiones y cabeceras de seguridad",
   "Detectar un XSS almacenado en una aplicación propia y corregirlo (codificación de salida), proteger la cookie de sesión y añadir CSP/HSTS.", "python3, curl, nginx-light",
   BASE + "; aplicación propia con navegador sin interfaz opcional", "Ninguna (nginx-light en la imagen)", "No enseñar robo de credenciales reales: el foco es detectar y corregir.",
   "Pruebas automáticas: la carga ya no se ejecuta/refleja, cookie HttpOnly/Secure/SameSite, cabeceras presentes, uso legítimo intacto.", "alta", "media"),
 "contrasenas-roles-antibots": ("5023", "Contraseñas, roles y anti-automatización",
   "Migrar contraseñas a scrypt/argon2 con sal, aplicar control de acceso por roles y limitar intentos.", "python3 (hashlib.scrypt)",
   BASE, "Ninguna", "-", "Hashes con sal y coste; acceso denegado por rol; bloqueo tras N intentos.", "alta", "media"),
 "apk-fugas-informacion": ("5023", "Fugas de información en un APK",
   "Descompilar un APK de prácticas propio y localizar secretos, permisos excesivos y tráfico en claro.", "apktool (Debian 12), unzip, grep",
   BASE + "; APK de prácticas construido por el proyecto", "Construir y versionar un APK propio (SDK solo en construcción)", "Tamaño de la imagen; licencias.",
   "Respuestas exactas (clave, URL HTTP, permiso) y manifiesto corregido.", "media", "alta"),
 "trafico-app-movil": ("5023", "Tráfico de una app móvil",
   "Detectar protocolos inseguros en una captura de una app.", "tshark", BASE, "tshark", "-", "Respuestas exactas sobre la captura.", "media", "baja"),
 "compras-integradas-servidor": ("5023", "Validación de compras en el servidor",
   "Validar recibos de compras integradas en el servidor (firma, reutilización, importe).", "python3",
   BASE, "Ninguna", "-", "Pruebas automáticas con recibos válidos, falsificados y reutilizados.", "media", "media"),
 "git-ci-despliegue": ("5023", "Control de versiones, CI y despliegue",
   "Repositorio con ramas protegidas por roles, CI local (hooks o runner mínimo), despliegue automatizado con vuelta atrás.", "git, python3, ansible",
   BASE + "; servidor git y runner locales", "Ninguna (git y ansible en Debian 12)", "No es Jenkins/GitLab real: declararlo.",
   "Un cambio que rompe las pruebas no se despliega; despliegue y rollback verificados.", "alta", "alta"),
 "dockerfile-revision": ("5023", "Revisión y endurecimiento de un Dockerfile",
   "Corregir un Dockerfile inseguro (usuario root, secretos, etiquetas latest, ADD remoto).", "Analizador propio (hadolint no está en Debian 12)",
   BASE + "; sin Docker dentro del laboratorio", "Ninguna", "Docker dentro del contenedor no es seguro: análisis estático.", "Analizador sin hallazgos y Dockerfile sintácticamente válido.", "media", "baja"),
 # ---------------- AFI
 "adquisicion-imagen-custodia": ("5024", "Adquisición, custodia y línea temporal",
   "Adquirir una imagen de un disco de pruebas, calcular hashes, documentar la custodia y construir la línea temporal.", "dd/dcfldd, sha256sum, sleuthkit (fls, mactime), autopsy (CLI)",
   BASE + "; imagen de disco generada en la construcción", "Ninguna (sleuthkit en la imagen)", "Imagen pequeña para no superar los límites.",
   "Hash de la copia = original; ficheros borrados recuperados; respuestas de la línea temporal.", "alta", "media"),
 "memoria-volatil": ("5024", "Análisis de memoria",
   "Analizar memoria con Volatility 3 (procesos, conexiones, comandos).", "volatility3 (pip; no está en Debian 12)",
   BASE + "; volcado pequeño propio", "Volcado de memoria de tamaño manejable (los reales pesan GB)", "Tamaño y licencia del volcado del material (enlace externo).",
   "Respuestas exactas (PID, IP, comando).", "baja", "alta"),
 "movil-copia-sqlite": ("5024", "Copia de un dispositivo móvil",
   "Analizar una copia sintética (SMS, contactos, ubicaciones en SQLite) manteniendo la custodia.", "sqlite3, python3",
   BASE, "Generar el conjunto sintético", "No usar copias reales con datos personales.", "Respuestas exactas y hash de la evidencia sin cambios.", "media", "media"),
 "cloud-registros-auditoria": ("5024", "Forense en la nube con registros de auditoría",
   "Reconstruir un incidente a partir de registros tipo CloudTrail.", "jq", BASE, "Conjunto sintético", "-", "Cronología y causa exactas.", "media", "baja"),
 "firmware-iot": ("5024", "Firmware de un dispositivo IoT",
   "Extraer un firmware sintético y localizar sistema de ficheros, usuarios y servicios.", "binwalk o unsquashfs, strings",
   BASE, "Paquetes squashfs-tools/binwalk en la imagen", "-", "Respuestas exactas (SO, FS, usuarios, servicios).", "media", "media"),
 "informe-pericial": ("5024", "Informe pericial",
   "Redactar un informe con los apartados del RD (objeto, alcance, antecedentes, normas, conclusiones).", "Plantilla estructurada",
   BASE, "Ninguna", "Evaluación de redacción: rúbrica + campos obligatorios.", "Campos y referencias obligatorias presentes y coherentes con las evidencias.", "media", "baja"),
 # ---------------- HE
 "reconocimiento-enumeracion": ("5025", "Reconocimiento y enumeración",
   "Inventariar equipos, servicios, versiones y cuentas de una red objetivo propia.", "nmap, curl, smbclient",
   MULTI, "lab-manager multicontenedor", "Que el escaneo salga de la red del alumno: redes internas sin salida.", "Inventario exacto (hosts, puertos, versiones).", "alta", "alta"),
 "intercepcion-mitm": ("5025", "Interceptación y ataque de intermediario",
   "Envenenamiento ARP entre dos contenedores propios y lectura/modificación de tráfico en claro.", "ettercap/bettercap/dsniff, tcpdump",
   MULTI + "; NET_RAW en el atacante", "lab-manager multicontenedor", "Aislamiento estricto: red propia de la sesión.", "Credencial de prueba capturada; cadena modificada en tránsito.", "media", "alta"),
 "explotacion-servicio": ("5025", "Explotación controlada de un servicio",
   "Explotar un servicio vulnerable propio (configuración débil, versión vulnerable simulada) y obtener una bandera.", "nmap, hydra, curl, python3",
   MULTI, "Objetivo vulnerable construido por el proyecto (Metasploit no está en Debian 12)", "No exponer el objetivo fuera de la red de la sesión.", "Bandera aleatoria por sesión.", "alta", "alta"),
 "post-explotacion-pivotaje": ("5025", "Post-explotación y pivotaje",
   "Administrar remotamente el sistema comprometido, pivotar a una segunda red y detectar/retirar persistencia.", "ssh -J/-D, socat, chisel (opcional)",
   MULTI + "; dos redes internas", "lab-manager multicontenedor", "Persistencia solo dentro de la sesión.", "Bandera de la red interna; persistencia identificada.", "media", "alta"),
 "auditoria-contrasenas": ("5025", "Auditoría de contraseñas",
   "Romper hashes propios (MD5, SHA-512 crypt, NTLM) por diccionario, reglas y fuerza bruta acotada.", "john, hashcat (CPU)",
   BASE, "Diccionario pequeño propio (rockyou es grande)", "CPU limitada: hashes elegidos para tiempos cortos.", "Contraseñas recuperadas exactas.", "alta", "baja"),
 "wifi-capturas": ("5025", "Auditoría Wi-Fi con capturas",
   "Analizar capturas 802.11 (handshake WPA2) y recuperar la clave por diccionario.", "aircrack-ng (sobre ficheros), tshark",
   BASE + "; capturas generadas y declaradas", "Capturas propias", "Sin hardware: declarar que no hay modo monitor.", "Clave recuperada y ESSID/BSSID exactos.", "media", "media"),
 "web-pentest": ("5025", "Auditoría de una aplicación web",
   "Inventariar, analizar el flujo HTTP y encontrar vulnerabilidades manualmente y con herramientas.", "curl, sqlmap, python3",
   MULTI, "Aplicación vulnerable propia (DVWA no está en la imagen)", "Herramientas solo contra el objetivo de la sesión.", "Banderas por vulnerabilidad e informe.", "alta", "alta"),
 # ---------------- NDC
 "matriz-riesgos-cumplimiento": ("5026", "Matriz de riesgos de cumplimiento y penal",
   "Identificar normas, riesgos penales y de cumplimiento de ACME y proponer controles y métricas.", "Plantillas CSV/JSON",
   BASE, "Ninguna", "Evaluación de juicio: aceptar rangos y catálogos cerrados.", "Riesgos con probabilidad/impacto calculados, controles asociados, delitos aplicables a personas jurídicas.", "media", "baja"),
 "eipd-tratamientos": ("5026", "EIPD de tratamientos de datos",
   "Registro de actividades y EIPD con la metodología de la AEPD.", "Plantillas", BASE, "Ninguna", "-", "Riesgo inherente/residual calculado; bases de legitimación correctas.", "media", "media"),
 "plan-revision-normativa": ("5026", "Plan de revisión normativa y ENS",
   "Plan de vigilancia normativa, categorización ENS y controles NIST CSF/ISO 27001.", "Plantillas; herramienta ENS del material (xlsx)",
   BASE, "Ninguna", "Normativa cambiante: fechar.", "Categoría ENS y medidas aplicables correctas para el caso.", "media", "media"),
}


def main():
    ce_validos = {f"{r['modulo']} {r['ra']} {r['ce']}" for r in MATRIZ}
    usados = {p for r in MATRIZ for p in r["laboratorio_propuesto"]}
    if usados - set(P):
        raise SystemExit(f"Laboratorios propuestos sin ficha: {usados - set(P)}")
    est = json.loads((ROOT / "docs/auditoria/datos/estado-contenidos.json").read_text())["laboratorios"]
    out = []
    for lid, e in EXISTENTES.items():
        for c in e["ce"]:
            assert c in ce_validos, c
        l = est[lid]
        out.append({"id": lid, "estado": "validated", "asignatura": {"network-system-hardening": "5022", "secure-deployment": "5023"}[l["asignatura"]],
                    "titulo": l["titulo"], "actividades": len(l["actividades"]), "ce": e["ce"],
                    "evidencia": e.get("evidencia", f"tests/e2e/labs/{lid}.json: {l['spec_negativos']} errores típicos, solución por API y terminal, reinicio")})
    for lid, (mod, tit, obj, herr, arq, dep, riesgos, val, prio, comp) in P.items():
        ce = sorted({f"{r['modulo']} {r['ra']} {r['ce']}" for r in MATRIZ if lid in r["laboratorio_propuesto"]})
        out.append({"id": lid, "estado": "proposed", "asignatura": mod, "titulo": tit, "objetivos": obj, "ce": ce, "herramientas": herr,
                    "arquitectura": arq, "dependencias": dep, "riesgos": riesgos, "validacion": val, "prioridad": prio, "complejidad": comp})
    (ROOT / "docs/auditoria/datos/laboratorios.json").write_text(json.dumps(out, ensure_ascii=False, indent=1) + "\n")
    print(f"{len(EXISTENTES)} existentes, {len(P)} propuestos; sin CE asociado: {[x['id'] for x in out if not x['ce']]}")


if __name__ == "__main__":
    main()
