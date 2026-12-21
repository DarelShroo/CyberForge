# Módulo del 2026-12-15 — Fundamentos de Ciberseguridad, Criptografía, Normativa y Laboratorio Base

Fuente académica del módulo `foundations`. Es el programa de contenido
obligatorio **tal como lo entregó el alumno** en el encargo del 2026-12-15
(apartados 3 a 7). Se ha pasado a listas sin quitar ni añadir ningún elemento.
Las prácticas resueltas por el alumno (`/home/psych/projects/Ciberseguridad`,
prácticas 2 a 5) completan el enunciado de cada práctica.

Los conceptos y temas del módulo citan estos apartados como procedencia
(«3.1», «5.4», «P2»…). El inventario con la ubicación de cada elemento en
CyberForge está en `docs/curso/fundamentos/inventario.md`.

## Bloque 1. Fundamentos de Ciberseguridad, CIA+ y Gestión del Riesgo

### 3.1. Seguridad informática, ciberseguridad y ciberdefensa
Diferenciar seguridad informática, ciberseguridad, ciberdefensa, activos
tecnológicos y protección de información. Tres estados de la información:
**Data at Rest** (información almacenada; discos, bases de datos, servidores
de ficheros, copias de seguridad; BitLocker y LUKS; permisos y copias
aisladas); **Data in Transit** (información circulando por redes; LAN, Wi-Fi e
Internet; TLS/HTTPS; SSH; VPN; WireGuard; segmentación de redes); **Data in
Use** (información procesada en memoria RAM; aplicaciones activas; aislamiento
de procesos; contenedores; control de accesos; depuración segura). Ejemplo
práctico: proteger un mismo dato en los tres estados.

### 3.2. Tríada CIA ampliada
Confidencialidad, integridad, disponibilidad, autenticación, no repudio y
trazabilidad. Para cada principio: definición, qué garantiza, amenazas
habituales, salvaguardas, ejemplos reales y casos prácticos. Denominación
CIA+ANT. Tabla comparativa y esquema visual.

### 3.3. Pilares de arquitectura segura
**Mínimo privilegio**: permisos mínimos, cuentas nominales, segregación de
funciones, onboarding, offboarding, revocación de credenciales, gestión de
identidades IAM. **Defensa en profundidad**: seguridad perimetral, de red, del
sistema operativo, de aplicaciones y protección de datos. **Superficie de
ataque**: puertos, servicios, cuentas, exposición de sistemas, reducción de
vectores de ataque.

### 3.4. Clasificación de medidas de seguridad
Preventivas, detectivas y correctivas. **Firewall L3/L4 frente a WAF L7**:
diferencias, funcionamiento, inspección, casos de uso, SQL Injection, XSS,
protección de APIs. **IDS frente a IPS**: detección pasiva, prevención activa,
monitorización, bloqueo automático, arquitecturas de despliegue. Diagramas de
arquitectura defensiva.

### 3.5. Modelos OSI y TCP/IP
Las siete capas OSI y su correspondencia con las cuatro capas TCP/IP. Por
capa: nombre, función, protocolos, unidades de información, amenazas
habituales, herramientas de diagnóstico y defensas aplicables. Protocolos:
HTTP/HTTPS, DNS, SSH, SMTP, TLS, TCP, UDP, IPv4, IPv6, ICMP, IPsec, Ethernet,
Wi-Fi, ARP, MAC, VLAN, 802.1X. Tabla comparativa completa.

### 3.6. Gestión del riesgo
Activo, amenaza, vulnerabilidad, riesgo inherente, salvaguardas, riesgo
residual. Relación: Activo + Amenaza + Vulnerabilidad → Riesgo inherente →
Salvaguardas → Riesgo residual. Probabilidad, impacto y mitigación.

### 3.7. Resiliencia ante ransomware
Regla 3-2-1, regla 3-2-1-1-0, RPO, RTO, copias offline, copias inmutables,
Air-Gap, WORM, Hardened Repository, S3 Object Lock, snapshots protegidos,
ZFS/NAS, atributo `chattr +i`, diferencia entre sincronización y backup. Por
qué OneDrive, Google Drive y Dropbox no son por sí solos copias de seguridad.
Escenarios de ransomware y recuperación.

## Bloque 2. Roles profesionales, normativa, ingeniería social y taxonomía de amenazas

### 4.1. Equipos profesionales de ciberseguridad
Red Team, Blue Team, Purple Team, Yellow Team, SOC, GRC, auditoría: funciones,
responsabilidades, herramientas, objetivos y colaboración. Escenario en el que
los equipos colaboran para descubrir, detectar, contener y documentar un
incidente. El material original no desarrolla Yellow Team con el mismo
detalle que los demás perfiles.

### 4.2. Marco legal español
Código Penal art. 197 bis y art. 264, RGPD, ENS, ISO 27001, EU AI Act,
INCIBE-CERT, CCN-CERT, AEPD, obligaciones de notificación de brechas.
Necesidad de autorización expresa antes de realizar pruebas ofensivas.

### 4.3. Rules of Engagement (RoE)
Cuatro elementos obligatorios: alcance exacto (IP, dominios y activos
incluidos y excluidos), ventana temporal autorizada, técnicas permitidas y
prohibidas, contacto de emergencia. Ejemplos de autorización, alcance,
exclusiones y documentación de auditorías.

### 4.4. Ingeniería social
Phishing, Spear Phishing, Smishing, Vishing, Pretexting, MFA Fatigue,
suplantación de identidad, clonación de voz, manipulación psicológica,
urgencia artificial, autoridad percibida, miedo a sanciones. Defensas:
verificación por segundo canal, FIDO2, WebAuthn, emparejamiento numérico, MFA
resistente al phishing. Ejemplos de detección y análisis.

### 4.5. Familias de malware
Principales: ransomware, infostealer, spyware, troyanos, RAT, worm, virus.
Ampliadas: rootkits, bootkits, malware de firmware, fileless malware, Living
off the Land, botnets, wipers, backdoors, webshells, cryptojackers, adware,
scareware. Por familia: definición, funcionamiento, características,
persistencia, impacto, indicadores de compromiso, detección, prevención y
respuesta. Tablas comparativas.

### 4.6. Gestión de vulnerabilidades
**CVE**: identificador, ejemplos, NVD, INCIBE. **CWE**: clasificación de
debilidades, CWE-89, CWE-78. **CVSS**: v3.1, v4.0, métricas, vectores,
severidad, impacto CIA. Ejemplo completo
`CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H`, componente a componente.
Comparación entre CVSS 3.1 y 4.0.

### 4.7. Priorización real de vulnerabilidades
CVSS, EPSS, CISA KEV, explotación activa, exposición del activo, priorización
de parches. Por qué una puntuación elevada no siempre se prioriza sobre una
vulnerabilidad con explotación activa confirmada.

### 4.8. Supply Chain Security y SBOM
Ataques a la cadena de suministro, dependencias, librerías, paquetes npm,
PyPI, SBOM, inventario de componentes, vulnerabilidades heredadas. Caso XZ
Utils y CVE-2024-3094.

### 4.9. Anatomía de un ataque
Cyber Kill Chain y su relación con MITRE ATT&CK: reconocimiento,
armamentización, entrega, explotación, instalación, mando y control,
movimiento lateral, acciones sobre el objetivo. Tácticas, técnicas y
procedimientos (TTP).

### 4.10. Respuesta a incidentes
Ciclo: preparación; detección y análisis; contención; erradicación y
recuperación; lecciones aprendidas. IOC, evidencias, logs, aislamiento,
preservación de evidencias, restauración, informes postincidente.

### 4.11. Glosario SOC
SOC, SIEM, EDR, XDR, IOC, Zero-Day, RoE, RTO, RPO, C2, TTP, CVE, CWE, CVSS,
EPSS, KEV, SBOM: definición y explicación operativa.

## Bloque 3. Hashes, criptografía aplicada, firma digital y PKI

### 5.1. Codificación, hash y cifrado
Diferencias entre codificación, hash y cifrado: Base64, Hex, URL encoding,
SHA-256, cifrado con clave. Reversibilidad, finalidad y propiedades.

### 5.2. Funciones hash
Cinco propiedades: determinismo, longitud fija, efecto avalancha,
unidireccionalidad, resistencia a colisiones. Ejemplos originales:
`Ciberseguridad` →
`7dc44520181a8c617093d471b8d34cb88890205159fbf258f15eccd0504a2e9d`;
`ciberseguridad` →
`99c823f773917cb7bc439d9b75917de996e0c6c4741e676addace75057d1e277`.

### 5.3. MD5 frente a SHA-256
Longitud, bits, colisiones, debilidades, usos históricos, aplicaciones
actuales, verificación de integridad. Checksum accidental frente a seguridad
criptográfica.

### 5.4. Práctica de hashes en consola
Linux/Git Bash: `echo -n "AceleradoraCiber2026" | sha256sum`,
`echo -n "AceleradoraCiber2026" | md5sum`,
`sha256sum evidencia.txt > checksums.sha256`, `sha256sum -c checksums.sha256`.
Windows PowerShell: `Get-FileHash .\evidencia.txt -Algorithm SHA256`. Por qué
`echo -n` evita el salto de línea que cambia el hash.

### 5.5. Salting y Pepper
Salt, pepper, Rainbow Tables, fuerza bruta, hash rápido frente a KDF,
Argon2id, bcrypt, scrypt. Ejemplo de dos usuarios con la misma contraseña y
distintos salts. Formato PHC
`$argon2id$v=19$m=65536,t=3,p=4$<salt_aleatorio_base64>$<hash_resultante_base64>`.
Parámetros de memoria, tiempo y paralelismo; comparación en tiempo constante.

### 5.6. Criptografía simétrica y asimétrica
Simétrica: misma clave, AES, AES-256-GCM, ChaCha20. Asimétrica: clave
pública, clave privada, RSA, X25519, Ed25519, intercambio de claves. Cuándo se
usa cada mecanismo.

### 5.7. Firma digital
Hash del documento, firma con clave privada, verificación con clave pública,
integridad, autenticidad, no repudio. Ejemplo práctico de firma y
verificación.

### 5.8. Certificados X.509 y PKI
Certificados, autoridades de certificación, CA raíz, cadena de confianza, CN,
SAN, OCSP, CRL, Let's Encrypt, FNMT. Las cuatro verificaciones de un
certificado: coincidencia del dominio con SAN, cadena de confianza, vigencia
temporal, estado de revocación.

### 5.9. HTTPS y TLS
TLS 1.3, ECDHE, AES-GCM, ChaCha20, claves de sesión, cifrado híbrido,
negociación criptográfica, Perfect Forward Secrecy.

### 5.10. SSH y Ed25519
`ssh-keygen -t ed25519`, clave privada, clave pública, archivo `.pub`,
`authorized_keys`, autenticación sin contraseña, protección de claves
privadas.

### 5.11. HMAC-SHA256
Diferencia frente a SHA-256, clave secreta compartida, integridad,
autenticidad, webhooks, aplicaciones en APIs.

### 5.12. mTLS
TLS convencional, autenticación del servidor, autenticación mutua,
certificados de cliente, microservicios, Zero Trust.

### 5.13. Criptografía postcuántica
Algoritmo de Shor, algoritmo de Grover, riesgos para RSA, Diffie-Hellman,
ECDSA y Ed25519; AES-256, SHA-256, SHA-3; Harvest Now, Decrypt Later;
ML-KEM/Kyber; ML-DSA/Dilithium; intercambio híbrido X25519MLKEM768.
Transición criptográfica y riesgos futuros.

### 5.14. Taller aceleraCOIN
Práctica colaborativa de minería SHA-256 y Proof of Work mediante EtherCalc:
hash, nonce, dificultad, Proof of Work, verificación, competición
colaborativa.

## Bloque 4. Virtualización, redes, direccionamiento y laboratorios aislados

### 6.1. Fundamentos de virtualización
Hipervisor, VMM, Intel VT-x, AMD-V, hipervisores tipo 1 y tipo 2,
VirtualBox, VMware, KVM, Proxmox VE, contenedores.

### 6.2. LXC, Incus y Docker
LXC/Incus: namespaces, cgroups, kernel compartido, aislamiento de procesos,
red, usuarios, sistema de archivos, systemd, servidores Linux persistentes.
Docker/OCI: imágenes, capas, Dockerfile, contenedores efímeros,
microservicios, portabilidad, Docker Compose, Podman. Comparativa técnica
entre hipervisor tipo 1, tipo 2, LXC y Docker; diferencias de aislamiento y
riesgos de escape. Máquinas vulnerables y muestras desconocidas: aislamiento
mediante hipervisor.

### 6.3. VirtualBox y estructura de máquinas virtuales
Archivos `.vbox`, `.ovf`, `.ova`, discos `.vdi`, XML, configuración de
hardware virtual, adaptadores, direcciones MAC.

### 6.4. Snapshots
Golden Snapshot, Copy-on-Write, discos diferenciales, restauración, estados
limpios, limitaciones. Snapshot frente a Backup.

### 6.5. Direcciones MAC y problemas de red
MAC duplicadas, importación de OVA, regeneración de MAC, MAC Flapping, tablas
CAM, DHCP, colisiones de concesiones. Casos de diagnóstico.

### 6.6. Modos de red de VirtualBox
Adaptador puente, NAT, Red NAT, Red interna, Solo-anfitrión. Matriz: VM →
Host, Host → VM, VM ↔ VM, VM → Internet, exposición a LAN, uso recomendado,
nivel de aislamiento. Cuándo utilizar cada modo.

### 6.7. Redes informáticas
PAN, LAN, WLAN, MAN, WAN, VLAN, DMZ, VPN. Ethernet, Wi-Fi, IEEE 802.3,
IEEE 802.11, WPA2, WPA3, 802.1Q, WireGuard, IPsec, OpenVPN.

### 6.8. Arquitectura Dual-Homed
Adaptador 1 NAT: `eth0`, salida a Internet, gateway `10.0.2.2`, actualización
de herramientas. Adaptador 2 Solo-Anfitrión: `eth1`, red privada
`192.168.56.0/24`, comunicación con dianas vulnerables, sin salida WAN.
Comprobar la tabla de rutas: solo NAT proporciona la ruta por defecto.

### 6.9. Herramientas de diagnóstico Linux
`ip -brief address show`, `ip neigh`, `arp-scan --localnet`,
`sudo tcpdump -i eth1 -n`, `ip route show`, `ping -c 3 8.8.8.8`,
`ping -c 3 google.com`, `traceroute`, `tracepath`, `mtr`,
`nmap -sn 192.168.56.0/24`, `sudo ss -tulpn`, `nc -zv IP PUERTO`,
`resolvectl status`, `getent hosts`, `dig`, `host`, `nslookup`, `curl -I`,
`curl -v https://...`. Por comando: finalidad, sintaxis, parámetros, ejemplo,
resultado esperado, interpretación, errores habituales y capa TCP/IP.
Diferencia entre consultas DNS directas (dig/host/nslookup) y resolución del
sistema mediante getent (tiene en cuenta `/etc/hosts`).

### 6.10. Direccionamiento IPv4
32 bits, octetos, máscaras, CIDR, clases históricas A, B, C, D y E, RFC 1918,
direcciones públicas y privadas (10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16),
loopback 127.0.0.0/8, 0.0.0.0, APIPA 169.254.0.0/16, CGNAT 100.64.0.0/10,
multicast, broadcast, IP pública.

### 6.11. Direccionamiento IPv6
128 bits, representación hexadecimal, compresión de direcciones, `::1/128`,
`fe80::/10`, `fc00::/7`, direcciones ULA.

### 6.12. CIDR y subnetting
Prefijos, máscaras decimales, bits de red, bits de host, direcciones útiles,
Network Address, Broadcast, /24, /16, /30, /32. Ejercicios resueltos y para el
alumnado.

### 6.13. VLSM
Variable Length Subnet Mask, diferencia frente a FLSM, asignación eficiente,
potencias de dos, ordenación de mayor a menor, prevención de solapamientos.
Ejemplo original sobre 192.168.56.0/24: Usuarios/Aula 100 hosts →
192.168.56.0/25; Servidores internos 45 → 192.168.56.128/26; DMZ pública 10 →
192.168.56.192/28; Enlace Router-FW 2 → 192.168.56.208/30. Máscaras, rangos
útiles y broadcasts. Recursos externos: visualsubnetcalc.com, vlsm-calc.net.

### 6.14. Subredes y configuración de VirtualBox
NAT 10.0.2.0/24: gateway 10.0.2.2, DNS 10.0.2.3, IP habitual de la VM
10.0.2.15. Solo-Anfitrión 192.168.56.0/24: host 192.168.56.1, DHCP
192.168.56.100, VM 192.168.56.101–200, red .0, broadcast .255.

### 6.15. Resolución local de nombres
`/etc/hosts`, `/etc/nsswitch.conf`, orden `files dns`, `getent`, `ping`, DNS,
`127.0.1.1`, `srv-fia-nombre`, `diana.lab.local`.

### 6.16. OPSEC: seguridad obligatoria del laboratorio
Cinco controles: (1) nunca conectar dianas vulnerables en modo puente;
(2) `ip_forward` desactivado en el anfitrión Linux e ICS desactivado en
Windows; (3) modo promiscuo solo en los adaptadores que lo necesiten;
(4) arrastrar y soltar desactivado y carpetas compartidas restringidas;
(5) Golden Snapshots antes de las pruebas. VM Escape, carpetas compartidas,
portapapeles, USB, controladores gráficos, enrutamiento accidental, sniffing
L2, modo promiscuo, aislamiento de red. Procedimientos verificables antes de
encender una máquina vulnerable. NAT + Solo-Anfitrión no es protección
absoluta frente a malware activo: redes internas y aislamiento adicional.

## Prácticas

### P1. Dictamen Técnico de CIA, Arquitectura de Defensas y Resiliencia
Identificar activos, clasificar amenazas, identificar vulnerabilidades,
aplicar CIA+ANT, diseñar medidas preventivas, detectivas y correctivas,
diseñar una arquitectura de defensa, aplicar 3-2-1-1-0, definir RTO y RPO.
Entregable: dictamen técnico de seguridad.

### P2. Laboratorio de Criptografía Práctica
Calcular hashes, comparar MD5 y SHA-256, verificar integridad, crear
manifiestos de checksums, comprender salt y pepper, generar claves SSH,
examinar certificados, comprender firmas digitales; procedimientos Linux y
Windows. Retos de la práctica: (1) efecto avalancha y salto de línea (`-n`);
(2) transformación + MD5 frente a SHA-256 (CyberChef: From Base64, From Hex);
(3) decodificación multicapa Base64 → Hex + SHA-256; (4) integridad de
ficheros locales (`checksums.sha256`, OK → FAILED tras alterar un carácter);
(5) verificación de la imagen oficial de Kali Linux para VirtualBox (`.7z`)
con Bash y PowerShell; (6) certificado X.509 real (sujeto CN/SAN, emisor,
algoritmo de firma, clave pública, validez) y par SSH Ed25519 (`clave_prueba`,
`clave_prueba.pub`, `ssh-keygen -lf`); bonus 6c: cabecera HSTS y versión TLS
en las DevTools.

### P3. Taller colaborativo aceleraCOIN
Comprender SHA-256, experimentar con Proof of Work, analizar el nonce,
comprobar la dificultad, validar resultados, actividad colaborativa con
EtherCalc. Fases: (1) dirección pública (bitaddress.org, nunca la privada),
verificación del bloque génesis y minado manual (andersbrownworth.com); cadena
`NUM_BLOQUE|HASH_ANTERIOR|TRANSACCIONES|NOMBRE|DIRECCION|NONCE`; (2) auditoría
de inmutabilidad (alterar un carácter de una transacción y ver el efecto en el
bloque siguiente); (3) minado automatizado en Python con dificultad `000` y
`0000`, intentos, tiempo y reflexión 16^n frente al Proof of Work real.

### P4. Laboratorio Base: Ubuntu Server en Red Puente
Crear una VM Ubuntu Server, configurar adaptador puente, configurar SSH,
auditoría inicial, interfaces, rutas, puertos, servicios, configuración
inicial segura. Apartados de la memoria: (1) aprovisionamiento y red puente
(política MAC al importar la OVA, IPv4, gateway, DNS, `ping 8.8.8.8` y
`ping google.com`); (2) identidad (`srv-fia-nombre`), cuenta nominal sudo,
NTP (`timedatectl`), comprobación cruzada TCP/22 desde el anfitrión
(`Test-NetConnection` / `nc -zv`), huella SSH (TOFU), evidencias en
`/var/log/auth.log` (2 `Failed password` + `Accepted password`) y `sshd -T`,
actualizaciones APT y `/var/run/reboot-required`; (3) auditoría de recursos
(`df -hT /`, `df -i /`, `lsblk -f`, agotamiento de inodos, memoria
`available` frente a `free`, `ulimit -n`, cuentas con shell, `sudo ss -tulpn`);
(4) `auditoria_inicial.sh`, huellas SHA-256 (`informe_inicial.sha256`,
`/etc/passwd`, `/etc/ssh/sshd_config`) y Golden Snapshot; (5) trazabilidad del
entorno y uso de IA.

### P5. Laboratorio Aislado: NAT + Solo-Anfitrión con Kali Linux y DC-1
Crear Kali Linux, crear o importar DC-1, doble adaptador (NAT salida a
Internet, Solo-Anfitrión red privada), comprobar IP, interfaces, rutas,
conectividad, resolver nombres locales, verificar aislamiento, snapshots
limpios. La diana nunca expuesta a la LAN física ni a Internet. Apartados de
la memoria: (1) red Solo-Anfitrión y OPSEC en el anfitrión (192.168.56.1/24,
DHCP .101–.200, sin reenvío IP, carpetas de solo lectura, Drag & Drop
desactivado, promiscuo solo en el adaptador 2); (2) doble adaptador en Kali
(`ip -brief address show`, `ip route show`); (3) descubrimiento de la diana
(`arp-scan` / `nmap -sn`), línea en `/etc/hosts` y triángulo de pruebas
(`ping`/`ip neigh` al anfitrión, `ping diana.lab.local`,
`curl -I http://diana.lab.local`, `curl` a la WAN), confinamiento de la diana
(sin salida a Internet, una única NIC Solo-Anfitrión); (4) Golden Snapshots
`Base_Red_Aislada` y análisis puente frente a Solo-Anfitrión y efecto de una
ruta `default` errónea; (5) trazabilidad del entorno y uso de IA.
