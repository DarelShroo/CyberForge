# Clase del 2026-12-10 — Fundamentos de ciberseguridad (inventario de conceptos)

Fuente académica de los temas integrados a partir de la clase. Es el
inventario de conceptos **tal como lo entregó el alumno** (apartados 3 y 4 del
encargo del 2026-12-10). Los temas de CyberForge citan sus apartados en la
trazabilidad («Apuntes de clase, apartados x.y»). No se han añadido conceptos;
la matriz de cobertura está en [`2026-12-10-coverage.md`](2026-12-10-coverage.md).

## Bloque 1. Fundamentos de ciberseguridad, información y riesgo

### 1.1. Seguridad informática, ciberseguridad y ciberdefensa
Diferencias entre seguridad informática, ciberseguridad y ciberdefensa: qué
protege cada disciplina y cuál es su ámbito de actuación.

### 1.2. Los tres estados de la información
Data at Rest (en reposo), Data in Transit (en tránsito) y Data in Use (en uso):
definición, ejemplos reales, amenazas asociadas y medidas de protección.
Tecnologías: BitLocker, LUKS, TLS/HTTPS, SSH, VPN/WireGuard, aislamiento de
procesos, contenedores, control de accesos.

### 1.3. Tríada CIA ampliada
- **Confidencialidad**: qué garantiza, amenazas, salvaguardas, AES y TLS,
  control de acceso y permisos.
- **Integridad**: qué garantiza, amenazas, SHA-256, firma digital, control de
  cambios.
- **Disponibilidad**: qué garantiza, amenazas, ransomware, DDoS, fallos de
  hardware, copias de seguridad, alta disponibilidad y balanceo.
- **Principios complementarios A·N·T**: autenticación, no repudio,
  trazabilidad; amenazas y medidas asociadas.
- Interdependencia entre estos principios.

### 1.4. Arquitectura segura
Mínimo privilegio, defensa en profundidad, superficie de ataque. Gestión de
identidades (IAM) y ciclo de vida de los accesos: onboarding, offboarding,
cuentas nominales, prohibición de cuentas genéricas compartidas, segregación
de funciones, revocación de credenciales, tokens y accesos remotos.

### 1.5. Clasificación de medidas de seguridad
Preventivas, detectivas y correctivas. Firewall tradicional (L3/L4) frente a
WAF (L7): SQL Injection, XSS, protección de APIs. IDS frente a IPS: detección
pasiva, prevención activa, ubicación en la infraestructura, diferencias
operativas.

### 1.6. Modelo OSI y modelo TCP/IP
Correspondencia entre las siete capas OSI y las cuatro TCP/IP, con protocolos,
unidades y defensas:
- **Aplicación**: HTTP/HTTPS, DNS, SSH, SMTP, TLS, APIs REST, WAF, proxy
  inverso, JWT.
- **Transporte**: TCP, UDP, puertos, firewall stateful, IDS/IPS, SYN Flood,
  UDP Flood.
- **Red**: IPv4, IPv6, ICMP, IPsec, enrutamiento, ACL, LAN, DMZ, VPN.
- **Enlace y física**: Ethernet, Wi-Fi WPA3, ARP, MAC, VLAN, 802.1X, Port
  Security, Dynamic ARP Inspection (DAI), seguridad física.
Tabla de equivalencias OSI/TCP-IP.

### 1.7. Gestión del riesgo
Activo, amenaza, vulnerabilidad, riesgo inherente, salvaguardas, riesgo
residual. Relación: Activo + Amenaza + Vulnerabilidad → Riesgo inherente −
Salvaguardas → Riesgo residual. Diferencia entre reducir probabilidad y
reducir impacto.

### 1.8. Resiliencia y copias de seguridad
Regla 3-2-1, RPO, RTO, cifrado de disco completo, BitLocker, LUKS.

### 1.9. Zero Trust
Nunca confiar, verificar siempre; modelo tradicional de castillo y foso;
verificación de cada petición; identidad; estado del dispositivo; permisos
mínimos.
- **Authentication (AuthN)**: verificación de identidad, contraseña, MFA,
  certificados, claves SSH, HTTP 401.
- **Authorization (AuthZ)**: permisos, RBAC, ACL, permisos POSIX, HTTP 403.

### 1.10. Resiliencia avanzada frente a ransomware
Regla 3-2-1-1-0, copias inmutables, Air-Gapped, WORM (Write Once, Read Many),
verificación de restauraciones, diferencia entre sincronización y backup.
Ejemplos: OneDrive, Google Drive, Dropbox, S3 Object Lock, Hardened
Repository, chattr +i, XFS/ext4, ZFS/NAS. Por qué la sincronización no
equivale a una copia de seguridad; funcionamiento de la inmutabilidad y las
ventanas de retención.

### 1.11. Práctica de clase
**Dictamen Técnico de CIA, Arquitectura de Defensas y Resiliencia.**

## Bloque 2. Roles profesionales, marco legal, ingeniería social y vulnerabilidades

### 2.1. Equipos y perfiles profesionales
Red Team, Blue Team, SOC, Purple Team, GRC, auditoría: responsabilidades y
colaboración.

### 2.2. Marco legal español
Código Penal art. 197 bis (acceso no autorizado) y art. 264 (daños o
interrupciones de servicios informáticos). Autorización expresa y por escrito.
Rules of Engagement (RoE): alcance exacto, ventana temporal, técnicas
permitidas y prohibidas, contacto de emergencia. Ecosistema institucional:
INCIBE-CERT, CCN-CERT, AEPD, RGPD, ENS. Notificación de brechas de datos
personales en un máximo de 72 horas cuando corresponda.

### 2.3. Ingeniería social
Phishing, Spear Phishing, Smishing, Vishing, Pretexting, MFA Fatigue. Urgencia
artificial, autoridad percibida, miedo a sanciones, manipulación de la
confianza, verificación mediante un segundo canal independiente. Medidas
técnicas: Number Matching, FIDO2, WebAuthn.

### 2.4. Taxonomía del malware
Principales: ransomware, infostealer, spyware, troyano, RAT, gusano, virus.
Adicionales: rootkit, bootkit, malware de firmware, fileless malware, botnet,
wiper, backdoor, webshell, cryptojacker, adware, scareware. Para cada familia:
definición, funcionamiento, impacto, ejemplo de comportamiento y diferencias.

### 2.5. Gestión y clasificación de vulnerabilidades
CVE (identificador; ejemplo CVE-2024-3094), CWE (clasificación de debilidades;
CWE-89, CWE-78), CVSS v3.1 (escala 0-10; severidad baja, media, alta y crítica;
vector e interpretación). Vector visto en clase:
`CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H` (AV, AC, PR, UI, S, C, I, A).
CISA KEV e importancia de identificar vulnerabilidades explotadas activamente.

### 2.6. Anatomía de un ataque
Reconocimiento, armamentización, entrega, explotación, instalación, mando y
control, movimiento lateral, acciones sobre el objetivo. Relación Cyber Kill
Chain – MITRE ATT&CK: tácticas, técnicas y procedimientos (TTP).

### 2.7. Respuesta a incidentes
Ciclo: preparación; detección y análisis; contención; erradicación y
recuperación; lecciones aprendidas. Triaje, IOC, preservación de evidencias,
aislamiento, recuperación desde copias limpias, informe post-incidente.
Relación con NIST e INCIBE.

### 2.8. Glosario SOC
SOC, SIEM, EDR, XDR, IOC, Zero-Day, RoE, RTO, RPO: nombre completo,
definición, utilidad práctica y ejemplo contextual.

### 2.9. Priorización avanzada de vulnerabilidades
CVSS v3.1, CVSS v4.0, EPSS (probabilidad de explotación en los próximos 30
días), CISA KEV: qué mide cada uno, cómo se complementan y por qué la
priorización no depende solo de la puntuación CVSS.

### 2.10. Cadena de suministro y SBOM
Supply Chain Attacks, dependencias de software, paquetes npm y PyPI, XZ Utils,
CVE-2024-3094, Software Bill of Materials (SBOM): qué es y para qué sirve.

## Criptografía (alcance de la clase)
Solo lo que aparece asociado a los mecanismos anteriores: AES, TLS, SHA-256,
cifrado, hash, firma digital (asimétrica), BitLocker, LUKS, SSH, VPN/WireGuard,
y su relación con confidencialidad, integridad, no repudio y protección de la
información en reposo y en tránsito. **Fuera de alcance**: RSA, ECC,
Diffie-Hellman, PKI, curvas elípticas, modos de AES.
