#!/usr/bin/env python3
"""Matriz de cobertura curricular: RD 479/2020 (178 CE) frente a CETI y CyberForge.

Combina:
  - docs/auditoria/curriculo-rd479.json   (RA, CE y contenidos básicos del BOE)
  - docs/auditoria/datos/estado-contenidos.json  (temas y laboratorios reales)
  - los juicios de cobertura de este fichero (auditoría del 2026-12-11)
y escribe docs/auditoria/datos/matriz-curricular.json y .csv.

Estados de cobertura (de un CE en CyberForge):
  cubierto     teoría + ejercicios/evaluación y, si el CE exige hacer algo,
               práctica verificable (laboratorio validado o caso autocorregido)
  parcial      hay contenido relacionado, pero falta una parte del CE
               (p. ej. existe teoría del tema pero no la práctica que exige)
  teorico      solo teoría/ejercicios; el CE exige práctica y no la hay
  no-cubierto  no hay contenido que lo trabaje
"""
import csv, json, re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
RD = json.loads((ROOT / "docs/auditoria/curriculo-rd479.json").read_text())
EST = json.loads((ROOT / "docs/auditoria/datos/estado-contenidos.json").read_text())

# Unidad(es) de CETI que desarrollan cada RA (según los RA de los enunciados).
UNIDADES = {
    "5021": {"RA1": ["IC01"], "RA2": ["IC02", "IC06", "IC07"], "RA3": ["IC03"], "RA4": ["IC04"], "RA5": ["IC05"]},
    "5022": {"RA1": ["BRS01", "BRS02"], "RA2": ["BRS03"], "RA3": ["BRS04"], "RA4": ["BRS05", "BRS06", "BRS07"],
             "RA5": ["BRS06", "BRS07"], "RA6": ["BRS08"], "RA7": ["BRS09"]},
    "5023": {"RA1": ["PPS01"], "RA2": ["PPS02"], "RA3": ["PPS03"], "RA4": ["PPS04"], "RA5": ["PPS05"]},
    "5024": {"RA1": ["AFI01"], "RA2": ["AFI02"], "RA3": ["AFI03"], "RA4": ["AFI04"], "RA5": ["AFI05"]},
    "5025": {"RA1": ["HE01"], "RA2": ["HE02"], "RA3": ["HE03"], "RA4": ["HE04"], "RA5": ["HE05"]},
    "5026": {"RA1": ["NDC01"], "RA2": ["NDC02"], "RA3": ["NDC03"], "RA4": ["NDC04"], "RA5": ["NDC05"]},
}

# Cómo evaluar de forma verificable (por RA; el detalle por CE va en "evaluacion" si difiere).
EVAL = {
    "5021": {"RA1": "Caso autocorregido sobre una pyme (principios, normativa del puesto, plan y material) + rúbrica de auditoría de cumplimiento con lista de comprobación.",
             "RA2": "Laboratorio de triaje: clasificar alertas reales con taxonomía (INCIBE/ENISA) y comprobar reglas de detección contra tráfico/registros generados.",
             "RA3": "Laboratorio de investigación: evidencias con hash y cadena de custodia, cronología reconstruida y contención aplicada, verificadas sobre el estado del sistema.",
             "RA4": "Laboratorio de respuesta: erradicación y restauración comprobadas + documento de lecciones aprendidas con campos obligatorios.",
             "RA5": "Caso con plazos y destinatarios (RGPD art. 33-34, NIS2, INCIBE-CERT/CCN-CERT) autocorregido por fechas y canales."},
    "5022": {"RA1": "Caso con inventario de activos y matriz de riesgo calculada (valores comprobables) + plan priorizado.",
             "RA2": "Laboratorios de autenticación (clave, TOTP, política de contraseñas) verificados por conexiones reales.",
             "RA3": "Laboratorio PKI/RADIUS verificado con openssl/radtest.",
             "RA4": "Laboratorio de topología multicontenedor: rutas, VLAN 802.1Q, subredes y túnel verificados con tráfico real; ejercicios de subnetting con cálculo.",
             "RA5": "Laboratorios de cortafuegos, análisis de tráfico (pcap) y registros verificados por el estado de nftables y respuestas exactas.",
             "RA6": "Ejercicios de configuración (UEFI/Secure Boot, LUKS, particiones) con interpretación de salidas reales; práctica de opciones de montaje.",
             "RA7": "Laboratorios de servicios, SSH, HIDS y copias verificados en el sistema."},
    "5023": {"RA1": "Laboratorio de pruebas unitarias con mutantes.", "RA2": "Ejercicios ASVS (nivel, requisito, CWE) + laboratorio de inyección.",
             "RA3": "Laboratorios de corrección de una aplicación propia (XSS, sesión, roles, contraseñas, cabeceras, anti-bots) con pruebas automáticas de ataque y de uso legítimo.",
             "RA4": "Análisis estático de un APK propio y de una captura de tráfico de app; validación de compras en servidor con pruebas automáticas.",
             "RA5": "Laboratorio git + CI local + despliegue automatizado con prueba de fallo y recuperación."},
    "5024": {"RA1": "Laboratorio de adquisición (imagen, hash, cadena de custodia) y análisis con sleuthkit; cronología con respuestas exactas.",
             "RA2": "Análisis de una copia de dispositivo móvil sintética (SQLite) con respuestas exactas y cadena de custodia.",
             "RA3": "Análisis de registros de auditoría cloud sintéticos (JSON) con jq; caso sobre retos legales.",
             "RA4": "Análisis de firmware sintético (sistema de ficheros, usuarios, servicios) con respuestas exactas.",
             "RA5": "Informe pericial con plantilla y campos obligatorios verificados + caso de análisis de un informe."},
    "5025": {"RA1": "Casos (alcance, permisos, fases) y ejercicios de clasificación de vulnerabilidades.",
             "RA2": "Análisis de capturas inalámbricas (aircrack-ng sobre ficheros) + caso de diseño seguro.",
             "RA3": "Laboratorio con objetivo propio: inventario nmap, interceptación en red aislada y explotación controlada verificadas por evidencias (banderas, ficheros).",
             "RA4": "Laboratorio de post-explotación: cracking de hashes propios, pivotaje a una segunda red aislada, persistencia detectada y retirada.",
             "RA5": "Laboratorio contra aplicación web propia: inventario, flujo HTTP, vulnerabilidades encontradas manualmente y con herramientas (sqlmap)."},
    "5026": {"RA1": "Casos sobre ACME (compromisos, código ético, diligencia debida) con criterios cerrados.",
             "RA2": "Taller documental: matriz de riesgos de cumplimiento con probabilidad/impacto calculables y controles.",
             "RA3": "Matriz de riesgo penal (delitos del CP aplicables a personas jurídicas) y controles; ejercicios sobre UNE 19601/ISO 37001.",
             "RA4": "EIPD de tratamientos con la metodología AEPD (riesgo inherente/residual calculable) + casos de bases de legitimación.",
             "RA5": "Plan de revisión normativa + categorización ENS con la herramienta del material + controles NIST CSF/ISO 27001."},
}

# Juicio por CE: estado, temas, labs, qué falta y práctica propuesta (id del inventario de laboratorios).
J = {}


def ce(mod, ra, letras, estado, temas=(), labs=(), falta="", propuesta=(), ejercicios=""):
    for l in letras:
        J[(mod, ra, l)] = {"estado": estado, "temas_cf": list(temas), "labs_cf": list(labs), "falta": falta,
                           "laboratorio_propuesto": list(propuesta), "ejercicios_necesarios": ejercicios}


# ---------------------------------------------------------------- 5022 BRS
ce("5022", "RA1", "a", "parcial", ["planes-securizacion", "risk-resilience", "introduccion-bastionado"], [],
   "Inventario de activos, amenazas y vulnerabilidades sobre un caso con datos; hoy solo teoría y preguntas.",
   ["riesgos-plan-medidas"], "Caso con inventario de activos (tabla) y clasificación amenaza/vulnerabilidad.")
ce("5022", "RA1", "b", "parcial", ["planes-securizacion"], [], "Evaluar medidas existentes con un caso (auditoría de configuración).",
   ["riesgos-plan-medidas"], "Lista de comprobación CIS/CCN sobre una configuración dada.")
ce("5022", "RA1", "c", "parcial", ["planes-securizacion", "risk-resilience"], [], "Análisis de riesgo cuantitativo/cualitativo calculado (matriz probabilidad × impacto).",
   ["riesgos-plan-medidas"], "Ejercicios de cálculo de riesgo inherente/residual con valores.")
ce("5022", "RA1", "d", "parcial", ["planes-securizacion"], [], "Priorización razonada (incluida economía circular) sobre un caso.",
   ["riesgos-plan-medidas"], "Ordenar medidas por riesgo/coste con justificación.")
ce("5022", "RA1", "e", "parcial", ["planes-securizacion", "introduccion-bastionado"], [], "Plan de medidas técnicas como entregable estructurado.",
   ["riesgos-plan-medidas"], "Caso integrador «plan director» autocorregido por secciones.")
ce("5022", "RA1", "f", "cubierto", ["planes-securizacion", "seguridad-perimetral"], [], "Faltan las preguntas originales del examen BRS02.", [], "")
ce("5022", "RA2", "a", "cubierto", ["autenticacion-control-acceso", "defense-architecture"], ["ssh-autenticacion-fuerte"], "Faltan las preguntas originales del examen BRS03.")
ce("5022", "RA2", "b", "parcial", ["autenticacion-control-acceso"], ["linux-service-hardening"],
   "Política de contraseñas aplicada (pam_pwquality, caducidad, bloqueo) y ataques a contraseñas; no hay práctica.",
   ["politica-contrasenas-pam"], "Interpretar /etc/security/pwquality.conf y chage.")
ce("5022", "RA2", "c", "parcial", ["autenticacion-control-acceso", "credenciales-acceso"], ["credenciales-pki-radius"],
   "Tarjetas inteligentes (PKCS#11, DNIe) solo teoría.", [], "Casos sobre DNIe/tarjeta y sus ataques.")
ce("5022", "RA2", "d", "cubierto", ["autenticacion-control-acceso"], ["ssh-autenticacion-fuerte"], "")
ce("5022", "RA2", "e", "parcial", ["autenticacion-control-acceso"], [], "Biometría: políticas y ataques (FAR/FRR, suplantación) poco desarrollados.", [],
   "Ejercicios FAR/FRR/EER y ataques de presentación.")
ce("5022", "RA3", "a", "cubierto", ["credenciales-acceso"], [], "")
ce("5022", "RA3", "b", "parcial", ["credenciales-acceso"], ["credenciales-pki-radius"],
   "El CE pide certificados como medio de acceso a un servidor remoto (p. ej. certificados SSH o TLS mutuo); el lab genera la CA y el certificado web.",
   ["certificados-acceso-remoto"])
ce("5022", "RA3", "cd", "cubierto", ["credenciales-acceso"], ["credenciales-pki-radius"], "")
ce("5022", "RA3", "e", "cubierto", ["credenciales-acceso"], ["credenciales-pki-radius"], "")
ce("5022", "RA4", "abc", "teorico", ["redes-seguras", "seguridad-perimetral"], [],
   "Segmentación física/lógica, VLAN 802.1Q y subnetting sin práctica; el contenedor único no permite topologías.",
   ["segmentacion-enrutamiento"], "Ejercicios de subnetting con cálculo autocorregido (input).")
ce("5022", "RA4", "d", "teorico", ["redes-seguras"], [], "Requiere hardware inalámbrico: se sustituye por análisis de configuraciones y capturas.",
   ["wifi-capturas"], "Analizar configuraciones de AP (hostapd.conf) y elegir medidas.")
ce("5022", "RA4", "e", "teorico", ["redes-seguras"], [], "Túnel entre sedes sin práctica (necesita /dev/net/tun o xfrm y dos contenedores).",
   ["tunel-vpn-sedes"])
ce("5022", "RA5", "a", "cubierto", ["seguridad-perimetral"], ["cortafuegos-dmz"], "Faltan las preguntas originales del examen BRS06.")
ce("5022", "RA5", "b", "teorico", ["monitorizacion-soc", "seguridad-perimetral"], [], "Detección de errores de configuración mediante análisis de tráfico (pcap) sin práctica.",
   ["analisis-trafico-tshark"])
ce("5022", "RA5", "c", "parcial", ["monitorizacion-soc"], ["analisis-registros-ddos"],
   "El lab analiza registros web/DDoS; faltan registros de un cortafuegos (nftables log, iptables LOG).", ["registros-cortafuegos"])
ce("5022", "RA5", "d", "cubierto", ["monitorizacion-soc", "seguridad-perimetral"], ["analisis-registros-ddos", "cortafuegos-dmz"], "")
ce("5022", "RA5", "e", "parcial", ["monitorizacion-soc"], [], "Instalar y configurar herramientas de monitorización (IDS/SIEM ligero): solo teoría.",
   ["monitorizacion-servicios", "ids-suricata"])
ce("5022", "RA6", "a", "teorico", ["arranque-ficheros"], [], "BIOS/UEFI no reproducible en contenedor: ejercicios sobre capturas/salidas reales.", [],
   "Interpretar salidas de mokutil/efibootmgr y menús de firmware.")
ce("5022", "RA6", "b", "teorico", ["arranque-ficheros"], [], "Preparación previa a la instalación: solo teoría y casos.", [], "Lista de comprobación ordenada (order).")
ce("5022", "RA6", "c", "teorico", ["arranque-ficheros"], [], "Arranque seguro y contraseña de GRUB: posible práctica de configuración de GRUB (grub-mkpasswd-pbkdf2) sin arrancar.",
   ["grub-cifrado-config"])
ce("5022", "RA6", "d", "teorico", ["arranque-ficheros"], [], "Cifrado del sistema de ficheros: dm-crypt/LUKS no disponible en contenedor sin privilegios.",
   ["grub-cifrado-config"], "Interpretar luksDump y crypttab.")
ce("5022", "RA6", "e", "parcial", ["arranque-ficheros"], ["auditoria-permisos-suid"], "Particionado: el lab trabaja opciones de montaje, no el diseño de particiones.", [],
   "Diseñar un esquema de particiones (fstab) autocorregido.")
ce("5022", "RA7", "a", "cubierto", ["configuracion-sistemas", "linux-service-hardening"], ["linux-service-hardening", "superficie-hids-copias"], "")
ce("5022", "RA7", "b", "teorico", ["configuracion-sistemas"], [], "Hardening de procesos (ASLR, core dumps, ptrace) sin práctica: sysctl del núcleo no es modificable en el contenedor.",
   ["endurecimiento-procesos"])
ce("5022", "RA7", "c", "cubierto", ["configuracion-sistemas", "autenticacion-control-acceso"], ["bastionado-ssh-acme", "ssh-autenticacion-fuerte"], "")
ce("5022", "RA7", "d", "cubierto", ["configuracion-sistemas"], ["superficie-hids-copias"], "")
ce("5022", "RA7", "e", "cubierto", ["configuracion-sistemas", "risk-resilience"], ["superficie-hids-copias", "integrity-backup"], "")

# ---------------------------------------------------------------- 5021 IC
ce("5021", "RA1", "a", "parcial", ["social-engineering-malware"], [], "El tema IC01 de CETI (principios, política) no está integrado.", ["plan-concienciacion"],
   "Caso: principios de ciberseguridad apoyados por la dirección.")
ce("5021", "RA1", "b", "no-cubierto", [], [], "Normativa de protección del puesto de trabajo (BRS07 trata el puesto desde la técnica).", ["plan-concienciacion"])
ce("5021", "RA1", "cd", "no-cubierto", [], [], "Plan y material de concienciación.", ["plan-concienciacion"], "Diseñar acciones de concienciación (match/order).")
ce("5021", "RA1", "e", "no-cubierto", [], [], "Auditoría de cumplimiento del plan (tarea IC01).", ["plan-concienciacion"])
ce("5021", "RA2", "a", "parcial", ["attack-lifecycle-incident-response"], [], "Taxonomía de incidentes (Guía nacional de notificación y gestión) no desarrollada.",
   ["triaje-alertas"], "Clasificar incidentes por taxonomía y peligrosidad.")
ce("5021", "RA2", "b", "parcial", ["monitorizacion-soc"], ["analisis-registros-ddos"], "IDS/IPS (Snort, IC06) y SIEM (ELK, IC07) sin práctica.",
   ["ids-suricata", "siem-ligero"])
ce("5021", "RA2", "c", "no-cubierto", [], [], "Detección de incidentes de seguridad física.", [], "Casos de control de acceso físico, CCTV y registros de tornos.")
ce("5021", "RA2", "d", "no-cubierto", [], [], "OSINT para detección (IC02).", ["osint-offline"])
ce("5021", "RA2", "e", "parcial", ["attack-lifecycle-incident-response"], [], "Clasificación, valoración y seguimiento con datos reales (PILAR en la tarea IC02).",
   ["triaje-alertas"])
ce("5021", "RA3", "a", "no-cubierto", [], [], "Recopilación segura de evidencias (hash, custodia) en un incidente.", ["triaje-host-comprometido"])
ce("5021", "RA3", "bc", "parcial", ["monitorizacion-soc"], ["analisis-registros-ddos"], "Investigación de un host comprometido (tarea IC03: troyano y conexión 6666/TCP).",
   ["triaje-host-comprometido"])
ce("5021", "RA3", "d", "no-cubierto", [], [], "Intercambio de información con proveedores y organismos (CSIRT, MISP, TLP).", [], "Casos TLP y formatos (STIX/MISP).")
ce("5021", "RA3", "e", "parcial", [], ["analisis-registros-ddos", "cortafuegos-dmz"], "Contención inicial en un incidente de host.", ["triaje-host-comprometido"])
ce("5021", "RA4", "a", "parcial", ["attack-lifecycle-incident-response"], [], "Procedimientos detallados por tipo de incidente (playbooks).", ["respuesta-recuperacion"],
   "Ordenar fases de un playbook (order).")
ce("5021", "RA4", "b", "parcial", ["risk-resilience"], ["integrity-backup"], "Ciberresiliencia de servicio (continuidad).", ["respuesta-recuperacion"])
ce("5021", "RA4", "c", "no-cubierto", [], [], "Flujo de decisiones y escalado (tarea IC04 con organigrama).", [], "Caso de escalado con matriz RACI.")
ce("5021", "RA4", "d", "parcial", ["risk-resilience"], ["integrity-backup"], "Restablecimiento hasta la normalidad tras un incidente.", ["respuesta-recuperacion"])
ce("5021", "RA4", "ef", "no-cubierto", [], [], "Lecciones aprendidas y seguimiento.", ["respuesta-recuperacion"], "Informe post-incidente con campos obligatorios.")
ce("5021", "RA5", "abcde", "no-cubierto", [], [], "Procedimientos y notificación interna, a autoridades, afectados y medios (IC05).", ["notificacion-incidentes"],
   "Casos con plazos (72 h RGPD, NIS2 24 h/72 h/1 mes) y destinatarios.")

# ---------------------------------------------------------------- 5023 PPS
ce("5023", "RA1", "abcde", "cubierto", ["programacion-pruebas"], ["pruebas-unitarias-fibonacci"], "")
ce("5023", "RA2", "abc", "cubierto", ["nivel-seguridad-aplicaciones"], [], "")
ce("5023", "RA2", "d", "cubierto", ["nivel-seguridad-aplicaciones", "vulnerability-management"], ["inyeccion-sql-directorio", "vulnerability-prioritization"], "")
ce("5023", "RA3", "a", "parcial", ["nivel-seguridad-aplicaciones"], ["inyeccion-sql-directorio"], "Validación de entradas solo en el caso SQL; falta el tema PPS03.", ["xss-sesiones-cabeceras"])
ce("5023", "RA3", "b", "parcial", ["nivel-seguridad-aplicaciones"], ["inyeccion-sql-directorio"], "Inyección en cliente (XSS) sin contenido ni práctica.", ["xss-sesiones-cabeceras"])
ce("5023", "RA3", "c", "no-cubierto", [], [], "Gestión de sesión (cookies, robo de sesión).", ["xss-sesiones-cabeceras"])
ce("5023", "RA3", "de", "no-cubierto", [], [], "Roles y almacenamiento seguro de contraseñas.", ["contrasenas-roles-antibots"])
ce("5023", "RA3", "f", "no-cubierto", [], [], "Configuración de servidores web (HSTS, CSP, cabeceras, TLS).", ["xss-sesiones-cabeceras"])
ce("5023", "RA3", "g", "no-cubierto", [], [], "Medidas anti-bots (limitación de intentos, CAPTCHA).", ["contrasenas-roles-antibots"])
ce("5023", "RA4", "ab", "no-cubierto", [], [], "Modelos de permisos y almacenamiento seguro en móviles.", [], "Casos Android/iOS y OWASP MASVS.")
ce("5023", "RA4", "c", "no-cubierto", [], [], "Validación de compras integradas en servidor.", ["compras-integradas-servidor"])
ce("5023", "RA4", "d", "no-cubierto", [], [], "Tráfico de apps móviles con protocolos inseguros.", ["trafico-app-movil"])
ce("5023", "RA4", "e", "no-cubierto", [], [], "Inspección de binarios móviles (apktool disponible en Debian 12).", ["apk-fugas-informacion"])
ce("5023", "RA5", "a", "no-cubierto", [], [], "DevOps: principios y objetivos.", [], "Casos y relacionar conceptos DevOps/DevSecOps.")
ce("5023", "RA5", "bcd", "no-cubierto", [], [], "Control de versiones con roles, integración continua y despliegue automatizado.", ["git-ci-despliegue", "dockerfile-revision"])
ce("5023", "RA5", "ef", "no-cubierto", [], [], "Reacción automática a fallos y recuperación ante desastres.", ["git-ci-despliegue"])
ce("5023", "RA5", "g", "no-cubierto", [], [], "Bucles de retroalimentación ágiles.", [], "Caso sobre retrospectivas y métricas DORA.")

# ---------------------------------------------------------------- 5024 AFI (sin temas)
ce("5024", "RA1", "abcdeg", "no-cubierto", [], [], "Unidad AFI01 sin integrar (metodología, adquisición, custodia, línea temporal; la tarea es análisis de RAM con Volatility).", ["adquisicion-imagen-custodia", "memoria-volatil"])
ce("5024", "RA1", "f", "no-cubierto", [], [], "Informe técnico y ejecutivo.", ["informe-pericial"])
ce("5024", "RA2", "abcd", "no-cubierto", [], [], "AFI02 sin integrar; requiere copia de móvil sintética.", ["movil-copia-sqlite"])
ce("5024", "RA3", "abcdf", "no-cubierto", [], [], "AFI03 sin integrar.", ["cloud-registros-auditoria"])
ce("5024", "RA3", "e", "no-cubierto", [], [], "Requisitos legales (RGPD, NIS2).", [], "Casos sobre responsabilidades en la nube.")
ce("5024", "RA4", "abcdefghi", "no-cubierto", [], [], "AFI04 sin integrar.", ["firmware-iot"])
ce("5024", "RA5", "abcdef", "no-cubierto", [], [], "AFI05 sin integrar (estructura del informe pericial).", ["informe-pericial"])

# ---------------------------------------------------------------- 5025 HE
ce("5025", "RA1", "a", "parcial", ["roles-legal-framework"], [], "Terminología esencial (tema HE01 de CETI sin integrar).", [], "Relacionar términos.")
ce("5025", "RA1", "bc", "parcial", ["roles-legal-framework"], [], "Alcance, permisos y condiciones de un test (tarea HE01).", [], "Caso de reglas de compromiso.")
ce("5025", "RA1", "d", "cubierto", ["security-fundamentals"], [], "")
ce("5025", "RA1", "e", "parcial", ["attack-lifecycle-incident-response"], [], "Fases del hacking desde el punto de vista del auditor.")
ce("5025", "RA1", "fgh", "parcial", ["vulnerability-management"], ["vulnerability-prioritization"], "Tipos de vulnerabilidades y ataques del HE01.")
ce("5025", "RA1", "i", "no-cubierto", [], [], "Herramientas de monitorización del mercado según la organización.")
ce("5025", "RA2", "abcdeg", "no-cubierto", [], [], "Sin hardware inalámbrico: análisis de capturas y configuraciones.", ["wifi-capturas"])
ce("5025", "RA2", "f", "no-cubierto", [], [], "Técnicas de equipo rojo y azul.", ["reconocimiento-enumeracion"])
ce("5025", "RA3", "ab", "no-cubierto", [], [], "Reconocimiento pasivo y activo.", ["reconocimiento-enumeracion", "osint-offline"])
ce("5025", "RA3", "cd", "no-cubierto", [], [], "Interceptación y ataque de intermediario en red aislada.", ["intercepcion-mitm"])
ce("5025", "RA3", "e", "no-cubierto", [], [], "Explotación de un servicio vulnerable propio.", ["explotacion-servicio"])
ce("5025", "RA4", "acd", "no-cubierto", [], [], "Administración remota, pivotaje y persistencia.", ["post-explotacion-pivotaje"])
ce("5025", "RA4", "b", "no-cubierto", [], [], "Ataques a contraseñas (diccionario, rainbow, fuerza bruta).", ["auditoria-contrasenas"])
ce("5025", "RA5", "abcdef", "no-cubierto", [], [], "Hacking de aplicaciones web (HE05).", ["web-pentest"])

# ---------------------------------------------------------------- 5026 NDC (sin temas)
ce("5026", "RA1", "abcde", "no-cubierto", [], [], "NDC01 sin integrar.", [], "Casos sobre ACME.")
ce("5026", "RA2", "abcd", "no-cubierto", [], [], "NDC02 sin integrar.", ["matriz-riesgos-cumplimiento"])
ce("5026", "RA3", "abcd", "no-cubierto", [], [], "NDC03 sin integrar.", ["matriz-riesgos-cumplimiento"])
ce("5026", "RA4", "abcdefg", "no-cubierto", [], [], "NDC04 sin integrar (en la biblioteca solo hay fichas RGPD/AEPD).", ["eipd-tratamientos"])
ce("5026", "RA5", "abcde", "no-cubierto", [], [], "NDC05 sin integrar (ENS solo como ficha).", ["plan-revision-normativa"])

PRACTICA = re.compile(r"\b(configurad|instalad|implementad|implantad|realizad|generad|utilizad|comprobad|detectad|ejecutad|"
                      r"comprometid|accedid|interceptad|extraíd|establecid|desarrollad|elaborad|documentad|preparad|"
                      r"particionad|incrementad|optimizad|adaptad|recopilad|iniciad|llevado a cabo|notificad|creado|inspeccionad|examinad|usado)", re.I)


def main():
    temas_por_id = {t["id"]: (s["id"], t) for s in EST["asignaturas"] for t in s["temas"]}
    filas = []
    for m in RD["modulos"]:
        for i, ra in enumerate(m["ra"]):
            bloque = m["contenidos"][i] if i < len(m["contenidos"]) else None
            for c in ra["ce"]:
                j = J.get((m["codigo"], ra["id"], c["id"]))
                if not j:
                    raise SystemExit(f"Falta juicio para {m['codigo']} {ra['id']} {c['id']}")
                for t in j["temas_cf"]:
                    if t not in temas_por_id:
                        raise SystemExit(f"Tema inexistente {t}")
                for l in j["labs_cf"]:
                    if l not in EST["laboratorios"]:
                        raise SystemExit(f"Lab inexistente {l}")
                filas.append({
                    "modulo": m["codigo"], "modulo_nombre": m["nombre"], "ra": ra["id"], "ra_texto": ra["texto"],
                    "ce": c["id"], "ce_texto": c["texto"],
                    "contenidos_rd": (bloque or {}).get("items", []), "bloque_rd": (bloque or {}).get("bloque"),
                    "requiere_practica": bool(PRACTICA.search(c["texto"])),
                    "unidades_ceti": UNIDADES[m["codigo"]][ra["id"]],
                    **j,
                    "ejercicios_cf": sum(temas_por_id[t][1].get("ejercicios", 0) for t in j["temas_cf"]),
                    "evaluacion": EVAL[m["codigo"]][ra["id"]],
                })
    dest = ROOT / "docs/auditoria/datos"
    (dest / "matriz-curricular.json").write_text(json.dumps(filas, ensure_ascii=False, indent=1) + "\n")
    with open(dest / "matriz-curricular.csv", "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(["modulo", "ra", "ce", "ce_texto", "requiere_practica", "unidades_ceti", "estado", "temas_cf", "labs_cf",
                    "falta", "laboratorio_propuesto", "ejercicios_necesarios", "evaluacion"])
        for r in filas:
            w.writerow([r["modulo"], r["ra"], r["ce"], r["ce_texto"], "sí" if r["requiere_practica"] else "no", " ".join(r["unidades_ceti"]),
                        r["estado"], " ".join(r["temas_cf"]), " ".join(r["labs_cf"]), r["falta"], " ".join(r["laboratorio_propuesto"]),
                        r["ejercicios_necesarios"], r["evaluacion"]])
    from collections import Counter
    tot = Counter(r["estado"] for r in filas)
    print(len(filas), dict(tot))
    for m in RD["modulos"]:
        c = Counter(r["estado"] for r in filas if r["modulo"] == m["codigo"])
        print(m["codigo"], m["nombre"], dict(c))


if __name__ == "__main__":
    main()
