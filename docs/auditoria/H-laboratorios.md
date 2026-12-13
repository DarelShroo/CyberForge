# H. Inventario de laboratorios

> Generado por `scripts/auditoria/generar_informes.py` a partir de `docs/auditoria/datos/`. No editar a mano.

Estados: `validated` = práctica completa ejecutada desde estado limpio (API y terminal interactiva), errores típicos rechazados y reinicio comprobado; `proposed` = diseño de esta auditoría, sin implementar. No hay laboratorios en estado intermedio.

## Existentes

| Laboratorio | Módulo | Actividades | CE que trabaja | Estado | Evidencia |
|:--|:--|--:|:--|:--|:--|
| `linux-service-hardening` — Bastionado de srv-intranet-01 | 5022 | 6 | 5022 RA7 a, 5022 RA7 c | validated | tests/e2e/02-lab.test.js (prueba específica) |
| `ssh-autenticacion-fuerte` — Autenticación fuerte en SSH: clave pública, TOTP y autorización | 5022 | 4 | 5022 RA2 a, 5022 RA2 d, 5022 RA7 c | validated | tests/e2e/labs/ssh-autenticacion-fuerte.json: 10 errores típicos, solución por API y terminal, reinicio |
| `credenciales-pki-radius` — Credenciales: CA interna, validación de certificados y RADIUS | 5022 | 4 | 5022 RA2 c, 5022 RA3 b, 5022 RA3 c, 5022 RA3 d, 5022 RA3 e | validated | tests/e2e/labs/credenciales-pki-radius.json: 15 errores típicos, solución por API y terminal, reinicio |
| `cortafuegos-dmz` — Cortafuegos del servidor web de la DMZ | 5022 | 4 | 5022 RA5 a, 5022 RA5 d, 5021 RA3 e | validated | tests/e2e/labs/cortafuegos-dmz.json: 23 errores típicos, solución por API y terminal, reinicio |
| `integrity-backup` — Integridad, permisos y copias en una gestoría | 5022 | 4 | 5022 RA7 e, 5021 RA4 b, 5021 RA4 d | validated | tests/e2e/labs/integrity-backup.json: 16 errores típicos, solución por API y terminal, reinicio |
| `analisis-registros-ddos` — Incidentes del SOC: DDoS por UDP y ataque a la web | 5022 | 7 | 5022 RA5 c, 5022 RA5 d, 5021 RA2 b, 5021 RA3 b, 5021 RA3 c | validated | tests/e2e/labs/analisis-registros-ddos.json: 17 errores típicos, solución por API y terminal, reinicio |
| `auditoria-permisos-suid` — Auditoría de permisos del servidor de I+D | 5022 | 6 | 5022 RA6 e | validated | tests/e2e/labs/auditoria-permisos-suid.json: 16 errores típicos, solución por API y terminal, reinicio |
| `bastionado-ssh-acme` — Bastionado del servicio SSH de ACME: las 10 medidas del responsable de seguridad | 5022 | 8 | 5022 RA7 c | validated | tests/e2e/labs/bastionado-ssh-acme.json: 19 errores típicos, solución por API y terminal, reinicio |
| `superficie-hids-copias` — Superficie de exposición, HIDS con AIDE y copias 3-2-1 | 5022 | 5 | 5022 RA7 a, 5022 RA7 d, 5022 RA7 e | validated | tests/e2e/labs/superficie-hids-copias.json: 16 errores típicos, solución por API y terminal, reinicio |
| `vulnerability-prioritization` — Priorización de vulnerabilidades con SBOM, CVSS, EPSS y KEV | 5023 | 4 | 5023 RA2 d, 5025 RA1 f, 5025 RA1 h | validated | tests/e2e/labs/vulnerability-prioritization.json: 11 errores típicos, solución por API y terminal, reinicio |
| `pruebas-unitarias-fibonacci` — Pruebas unitarias de verdad: Fibonacci, mutantes y credenciales en el código | 5023 | 5 | 5023 RA1 c, 5023 RA1 d | validated | tests/e2e/labs/pruebas-unitarias-fibonacci.json: 10 errores típicos, solución por API y terminal, reinicio |
| `inyeccion-sql-directorio` — Inyección SQL: probar, entender y corregir | 5023 | 4 | 5023 RA2 d, 5023 RA3 a, 5023 RA3 b | validated | tests/e2e/labs/inyeccion-sql-directorio.json: 13 errores típicos, solución por API y terminal, reinicio |

## Propuestos (por prioridad)

| Prioridad | Laboratorio | Módulo | CE | Complejidad | Herramientas |
|:--|:--|:--|:--|:--|:--|
| alta | `ids-suricata` — IDS de red con reglas propias | 5021 | 2: 5021 RA2 b, 5022 RA5 e | alta | Suricata (imagen oficial; no está en Debian 12), o Snort 3 |
| alta | `triaje-alertas` — Triaje y clasificación de incidentes | 5021 | 2: 5021 RA2 a, 5021 RA2 e | baja | jq, python3 |
| alta | `triaje-host-comprometido` — Investigación de un host comprometido | 5021 | 4: 5021 RA3 a, 5021 RA3 b, 5021 RA3 c, 5021 RA3 e | media | ps, ss, sha256sum, find, journal, nftables |
| alta | `analisis-trafico-tshark` — Errores de configuración en capturas de tráfico | 5022 | 1: 5022 RA5 b | media | tshark, tcpdump |
| alta | `politica-contrasenas-pam` — Política de contraseñas con PAM | 5022 | 1: 5022 RA2 b | baja | libpam-pwquality, passwd, login |
| alta | `segmentacion-enrutamiento` — Segmentación, VLAN y subnetting | 5022 | 3: 5022 RA4 a, 5022 RA4 b, 5022 RA4 c | alta | iproute2, nftables |
| alta | `contrasenas-roles-antibots` — Contraseñas, roles y anti-automatización | 5023 | 3: 5023 RA3 d, 5023 RA3 e, 5023 RA3 g | media | python3 (hashlib.scrypt) |
| alta | `git-ci-despliegue` — Control de versiones, CI y despliegue | 5023 | 5: 5023 RA5 b, 5023 RA5 c, 5023 RA5 d, 5023 RA5 e, 5023 RA5 f | alta | git, python3, ansible |
| alta | `xss-sesiones-cabeceras` — XSS, sesiones y cabeceras de seguridad | 5023 | 4: 5023 RA3 a, 5023 RA3 b, 5023 RA3 c, 5023 RA3 f | media | python3, curl, nginx-light |
| alta | `adquisicion-imagen-custodia` — Adquisición, custodia y línea temporal | 5024 | 6: 5024 RA1 a, 5024 RA1 b, 5024 RA1 c, 5024 RA1 d, 5024 RA1 e, 5024 RA1 g | media | dd/dcfldd, sha256sum, sleuthkit (fls, mactime), autopsy (CLI) |
| alta | `auditoria-contrasenas` — Auditoría de contraseñas | 5025 | 1: 5025 RA4 b | baja | john, hashcat (CPU) |
| alta | `explotacion-servicio` — Explotación controlada de un servicio | 5025 | 1: 5025 RA3 e | alta | nmap, hydra, curl, python3 |
| alta | `reconocimiento-enumeracion` — Reconocimiento y enumeración | 5025 | 3: 5025 RA2 f, 5025 RA3 a, 5025 RA3 b | alta | nmap, curl, smbclient |
| alta | `web-pentest` — Auditoría de una aplicación web | 5025 | 6: 5025 RA5 a, 5025 RA5 b, 5025 RA5 c, 5025 RA5 d, 5025 RA5 e, 5025 RA5 f | alta | curl, sqlmap, python3 |
| media | `notificacion-incidentes` — Notificación de incidentes | 5021 | 5: 5021 RA5 a, 5021 RA5 b, 5021 RA5 c, 5021 RA5 d, 5021 RA5 e | baja | Formulario estructurado (JSON/YAML) |
| media | `osint-offline` — OSINT sin conexión | 5021 | 3: 5021 RA2 d, 5025 RA3 a, 5025 RA3 b | media | exiftool, grep, jq, git |
| media | `respuesta-recuperacion` — Erradicación, recuperación y lecciones aprendidas | 5021 | 5: 5021 RA4 a, 5021 RA4 b, 5021 RA4 d, 5021 RA4 e, 5021 RA4 f | media | systemd-like scripts, rsync, nftables |
| media | `siem-ligero` — Correlación y cuadro de monitorización | 5021 | 1: 5021 RA2 b | media | jq, sqlite3 (o Loki/Vector si se amplía) |
| media | `certificados-acceso-remoto` — Certificados como medio de acceso remoto | 5022 | 1: 5022 RA3 b | baja | openssh (ssh-keygen -s), openssl |
| media | `registros-cortafuegos` — Registros de cortafuegos | 5022 | 1: 5022 RA5 c | media | nftables (log), journal o ulogd |
| media | `riesgos-plan-medidas` — Análisis de riesgos y plan de medidas de una pyme | 5022 | 5: 5022 RA1 a, 5022 RA1 b, 5022 RA1 c, 5022 RA1 d, 5022 RA1 e | media | jq, python3, ficheros CSV/JSON |
| media | `tunel-vpn-sedes` — Túnel seguro entre dos sedes | 5022 | 1: 5022 RA4 e | alta | wireguard-tools o openvpn |
| media | `apk-fugas-informacion` — Fugas de información en un APK | 5023 | 1: 5023 RA4 e | alta | apktool (Debian 12), unzip, grep |
| media | `compras-integradas-servidor` — Validación de compras en el servidor | 5023 | 1: 5023 RA4 c | media | python3 |
| media | `dockerfile-revision` — Revisión y endurecimiento de un Dockerfile | 5023 | 3: 5023 RA5 b, 5023 RA5 c, 5023 RA5 d | baja | Analizador propio (hadolint no está en Debian 12) |
| media | `trafico-app-movil` — Tráfico de una app móvil | 5023 | 1: 5023 RA4 d | baja | tshark |
| media | `cloud-registros-auditoria` — Forense en la nube con registros de auditoría | 5024 | 5: 5024 RA3 a, 5024 RA3 b, 5024 RA3 c, 5024 RA3 d, 5024 RA3 f | baja | jq |
| media | `firmware-iot` — Firmware de un dispositivo IoT | 5024 | 9: 5024 RA4 a, 5024 RA4 b, 5024 RA4 c, 5024 RA4 d, 5024 RA4 e, 5024 RA4 f, 5024 RA4 g, 5024 RA4 h, 5024 RA4 i | media | binwalk o unsquashfs, strings |
| media | `informe-pericial` — Informe pericial | 5024 | 7: 5024 RA1 f, 5024 RA5 a, 5024 RA5 b, 5024 RA5 c, 5024 RA5 d, 5024 RA5 e, 5024 RA5 f | baja | Plantilla estructurada |
| media | `movil-copia-sqlite` — Copia de un dispositivo móvil | 5024 | 4: 5024 RA2 a, 5024 RA2 b, 5024 RA2 c, 5024 RA2 d | media | sqlite3, python3 |
| media | `intercepcion-mitm` — Interceptación y ataque de intermediario | 5025 | 2: 5025 RA3 c, 5025 RA3 d | alta | ettercap/bettercap/dsniff, tcpdump |
| media | `post-explotacion-pivotaje` — Post-explotación y pivotaje | 5025 | 3: 5025 RA4 a, 5025 RA4 c, 5025 RA4 d | alta | ssh -J/-D, socat, chisel (opcional) |
| media | `wifi-capturas` — Auditoría Wi-Fi con capturas | 5025 | 7: 5022 RA4 d, 5025 RA2 a, 5025 RA2 b, 5025 RA2 c, 5025 RA2 d, 5025 RA2 e, 5025 RA2 g | media | aircrack-ng (sobre ficheros), tshark |
| media | `eipd-tratamientos` — EIPD de tratamientos de datos | 5026 | 7: 5026 RA4 a, 5026 RA4 b, 5026 RA4 c, 5026 RA4 d, 5026 RA4 e, 5026 RA4 f, 5026 RA4 g | media | Plantillas |
| media | `matriz-riesgos-cumplimiento` — Matriz de riesgos de cumplimiento y penal | 5026 | 8: 5026 RA2 a, 5026 RA2 b, 5026 RA2 c, 5026 RA2 d, 5026 RA3 a, 5026 RA3 b, 5026 RA3 c, 5026 RA3 d | baja | Plantillas CSV/JSON |
| media | `plan-revision-normativa` — Plan de revisión normativa y ENS | 5026 | 5: 5026 RA5 a, 5026 RA5 b, 5026 RA5 c, 5026 RA5 d, 5026 RA5 e | media | Plantillas; herramienta ENS del material (xlsx) |
| baja | `plan-concienciacion` — Plan de concienciación y auditoría de cumplimiento | 5021 | 5: 5021 RA1 a, 5021 RA1 b, 5021 RA1 c, 5021 RA1 d, 5021 RA1 e | baja | Plantillas estructuradas |
| baja | `endurecimiento-procesos` — Hardening de procesos | 5022 | 1: 5022 RA7 b | media | sysctl (lectura), checksec/readelf |
| baja | `grub-cifrado-config` — Arranque protegido y cifrado (configuración) | 5022 | 2: 5022 RA6 c, 5022 RA6 d | baja | grub-common, cryptsetup (solo herramientas) |
| baja | `monitorizacion-servicios` — Monitorización de servicios | 5022 | 1: 5022 RA5 e | media | monit (o equivalente ligero) |
| baja | `memoria-volatil` — Análisis de memoria | 5024 | 6: 5024 RA1 a, 5024 RA1 b, 5024 RA1 c, 5024 RA1 d, 5024 RA1 e, 5024 RA1 g | alta | volatility3 (pip; no está en Debian 12) |

## Fichas de los laboratorios propuestos

### `ids-suricata` — IDS de red con reglas propias

- **Módulo**: 5021 · **prioridad** alta · **complejidad** alta
- **Objetivos**: Escribir reglas (ping, SSH, phpMyAdmin) y verificar alertas con tráfico generado.
- **CE**: 5021 RA2 b, 5022 RA5 e
- **Herramientas**: Suricata (imagen oficial; no está en Debian 12), o Snort 3
- **Arquitectura**: Topología multicontenedor por sesión: atacante/administrador + objetivo(s) en 1-2 redes internas propias (requiere ampliar lab-manager); sensor en la red del escenario
- **Dependencias**: Imagen adicional y más memoria (≥512 MB)
- **Riesgos técnicos**: Memoria y CPU; mantener reglas en solo lectura del sensor salvo las del alumno.
- **Validación**: eve.json contiene las alertas esperadas con los SID del alumno y ninguna falsa.

### `triaje-alertas` — Triaje y clasificación de incidentes

- **Módulo**: 5021 · **prioridad** alta · **complejidad** baja
- **Objetivos**: Clasificar alertas con la taxonomía de la Guía nacional y valorar peligrosidad/impacto.
- **CE**: 5021 RA2 a, 5021 RA2 e
- **Herramientas**: jq, python3
- **Arquitectura**: Contenedor Debian 12 por sesión (lab-manager), red interna sin Internet, 256 MB, 0,5 CPU, cap_drop ALL + 12 capacidades; alertas generadas
- **Dependencias**: Ninguna
- **Riesgos técnicos**: Ambigüedad de la taxonomía: aceptar las categorías equivalentes.
- **Validación**: Clasificación y nivel de cada alerta comparados con la solución.

### `triaje-host-comprometido` — Investigación de un host comprometido

- **Módulo**: 5021 · **prioridad** alta · **complejidad** media
- **Objetivos**: Recoger evidencias con hash, reconstruir la cronología (binario troyanizado, conexión 6666/TCP) y contener.
- **CE**: 5021 RA3 a, 5021 RA3 b, 5021 RA3 c, 5021 RA3 e
- **Herramientas**: ps, ss, sha256sum, find, journal, nftables
- **Arquitectura**: Contenedor Debian 12 por sesión (lab-manager), red interna sin Internet, 256 MB, 0,5 CPU, cap_drop ALL + 12 capacidades; proceso y persistencia simulados e inocuos
- **Dependencias**: Ninguna
- **Riesgos técnicos**: El artefacto debe ser inocuo y no salir de la red interna.
- **Validación**: Hashes y cadena de custodia en el informe; proceso detenido; persistencia retirada; regla de bloqueo.

### `analisis-trafico-tshark` — Errores de configuración en capturas de tráfico

- **Módulo**: 5022 · **prioridad** alta · **complejidad** media
- **Objetivos**: Encontrar en pcap servicios en claro, DHCP/ARP anómalos y configuraciones erróneas.
- **CE**: 5022 RA5 b
- **Herramientas**: tshark, tcpdump
- **Arquitectura**: Contenedor Debian 12 por sesión (lab-manager), red interna sin Internet, 256 MB, 0,5 CPU, cap_drop ALL + 12 capacidades; capturas generadas en la construcción y declaradas
- **Dependencias**: Paquete tshark (disponible en Debian 12)
- **Riesgos técnicos**: Capturas grandes: limitar tamaño.
- **Validación**: Respuestas exactas (IP, puerto, credencial expuesta) y regla correctora aplicada.

### `politica-contrasenas-pam` — Política de contraseñas con PAM

- **Módulo**: 5022 · **prioridad** alta · **complejidad** baja
- **Objetivos**: Aplicar pam_pwquality, caducidad (chage), bloqueo por intentos (pam_faillock) e historial.
- **CE**: 5022 RA2 b
- **Herramientas**: libpam-pwquality, passwd, login
- **Arquitectura**: Contenedor Debian 12 por sesión (lab-manager), red interna sin Internet, 256 MB, 0,5 CPU, cap_drop ALL + 12 capacidades
- **Dependencias**: Ninguna (paquetes ya en la imagen)
- **Riesgos técnicos**: Bloquear la cuenta de la plataforma: usar cuentas del escenario.
- **Validación**: passwd rechaza contraseñas débiles; chage -l; faillock tras N intentos con su real.

### `segmentacion-enrutamiento` — Segmentación, VLAN y subnetting

- **Módulo**: 5022 · **prioridad** alta · **complejidad** alta
- **Objetivos**: Dividir una red plana en subredes enrutadas, VLAN 802.1Q y reglas entre segmentos.
- **CE**: 5022 RA4 a, 5022 RA4 b, 5022 RA4 c
- **Herramientas**: iproute2, nftables
- **Arquitectura**: Topología multicontenedor por sesión: atacante/administrador + objetivo(s) en 1-2 redes internas propias (requiere ampliar lab-manager); enlaces VLAN con ip link type vlan sobre la red interna
- **Dependencias**: lab-manager multicontenedor; NET_ADMIN en el router del escenario
- **Riesgos técnicos**: Que el alumno rompa la conectividad del agente: red de control separada.
- **Validación**: Ping/tcp entre segmentos según la matriz de flujos; direcciones dentro de las subredes calculadas.

### `contrasenas-roles-antibots` — Contraseñas, roles y anti-automatización

- **Módulo**: 5023 · **prioridad** alta · **complejidad** media
- **Objetivos**: Migrar contraseñas a scrypt/argon2 con sal, aplicar control de acceso por roles y limitar intentos.
- **CE**: 5023 RA3 d, 5023 RA3 e, 5023 RA3 g
- **Herramientas**: python3 (hashlib.scrypt)
- **Arquitectura**: Contenedor Debian 12 por sesión (lab-manager), red interna sin Internet, 256 MB, 0,5 CPU, cap_drop ALL + 12 capacidades
- **Dependencias**: Ninguna
- **Riesgos técnicos**: -
- **Validación**: Hashes con sal y coste; acceso denegado por rol; bloqueo tras N intentos.

### `git-ci-despliegue` — Control de versiones, CI y despliegue

- **Módulo**: 5023 · **prioridad** alta · **complejidad** alta
- **Objetivos**: Repositorio con ramas protegidas por roles, CI local (hooks o runner mínimo), despliegue automatizado con vuelta atrás.
- **CE**: 5023 RA5 b, 5023 RA5 c, 5023 RA5 d, 5023 RA5 e, 5023 RA5 f
- **Herramientas**: git, python3, ansible
- **Arquitectura**: Contenedor Debian 12 por sesión (lab-manager), red interna sin Internet, 256 MB, 0,5 CPU, cap_drop ALL + 12 capacidades; servidor git y runner locales
- **Dependencias**: Ninguna (git y ansible en Debian 12)
- **Riesgos técnicos**: No es Jenkins/GitLab real: declararlo.
- **Validación**: Un cambio que rompe las pruebas no se despliega; despliegue y rollback verificados.

### `xss-sesiones-cabeceras` — XSS, sesiones y cabeceras de seguridad

- **Módulo**: 5023 · **prioridad** alta · **complejidad** media
- **Objetivos**: Detectar un XSS almacenado en una aplicación propia y corregirlo (codificación de salida), proteger la cookie de sesión y añadir CSP/HSTS.
- **CE**: 5023 RA3 a, 5023 RA3 b, 5023 RA3 c, 5023 RA3 f
- **Herramientas**: python3, curl, nginx-light
- **Arquitectura**: Contenedor Debian 12 por sesión (lab-manager), red interna sin Internet, 256 MB, 0,5 CPU, cap_drop ALL + 12 capacidades; aplicación propia con navegador sin interfaz opcional
- **Dependencias**: Ninguna (nginx-light en la imagen)
- **Riesgos técnicos**: No enseñar robo de credenciales reales: el foco es detectar y corregir.
- **Validación**: Pruebas automáticas: la carga ya no se ejecuta/refleja, cookie HttpOnly/Secure/SameSite, cabeceras presentes, uso legítimo intacto.

### `adquisicion-imagen-custodia` — Adquisición, custodia y línea temporal

- **Módulo**: 5024 · **prioridad** alta · **complejidad** media
- **Objetivos**: Adquirir una imagen de un disco de pruebas, calcular hashes, documentar la custodia y construir la línea temporal.
- **CE**: 5024 RA1 a, 5024 RA1 b, 5024 RA1 c, 5024 RA1 d, 5024 RA1 e, 5024 RA1 g
- **Herramientas**: dd/dcfldd, sha256sum, sleuthkit (fls, mactime), autopsy (CLI)
- **Arquitectura**: Contenedor Debian 12 por sesión (lab-manager), red interna sin Internet, 256 MB, 0,5 CPU, cap_drop ALL + 12 capacidades; imagen de disco generada en la construcción
- **Dependencias**: Ninguna (sleuthkit en la imagen)
- **Riesgos técnicos**: Imagen pequeña para no superar los límites.
- **Validación**: Hash de la copia = original; ficheros borrados recuperados; respuestas de la línea temporal.

### `auditoria-contrasenas` — Auditoría de contraseñas

- **Módulo**: 5025 · **prioridad** alta · **complejidad** baja
- **Objetivos**: Romper hashes propios (MD5, SHA-512 crypt, NTLM) por diccionario, reglas y fuerza bruta acotada.
- **CE**: 5025 RA4 b
- **Herramientas**: john, hashcat (CPU)
- **Arquitectura**: Contenedor Debian 12 por sesión (lab-manager), red interna sin Internet, 256 MB, 0,5 CPU, cap_drop ALL + 12 capacidades
- **Dependencias**: Diccionario pequeño propio (rockyou es grande)
- **Riesgos técnicos**: CPU limitada: hashes elegidos para tiempos cortos.
- **Validación**: Contraseñas recuperadas exactas.

### `explotacion-servicio` — Explotación controlada de un servicio

- **Módulo**: 5025 · **prioridad** alta · **complejidad** alta
- **Objetivos**: Explotar un servicio vulnerable propio (configuración débil, versión vulnerable simulada) y obtener una bandera.
- **CE**: 5025 RA3 e
- **Herramientas**: nmap, hydra, curl, python3
- **Arquitectura**: Topología multicontenedor por sesión: atacante/administrador + objetivo(s) en 1-2 redes internas propias (requiere ampliar lab-manager)
- **Dependencias**: Objetivo vulnerable construido por el proyecto (Metasploit no está en Debian 12)
- **Riesgos técnicos**: No exponer el objetivo fuera de la red de la sesión.
- **Validación**: Bandera aleatoria por sesión.

### `reconocimiento-enumeracion` — Reconocimiento y enumeración

- **Módulo**: 5025 · **prioridad** alta · **complejidad** alta
- **Objetivos**: Inventariar equipos, servicios, versiones y cuentas de una red objetivo propia.
- **CE**: 5025 RA2 f, 5025 RA3 a, 5025 RA3 b
- **Herramientas**: nmap, curl, smbclient
- **Arquitectura**: Topología multicontenedor por sesión: atacante/administrador + objetivo(s) en 1-2 redes internas propias (requiere ampliar lab-manager)
- **Dependencias**: lab-manager multicontenedor
- **Riesgos técnicos**: Que el escaneo salga de la red del alumno: redes internas sin salida.
- **Validación**: Inventario exacto (hosts, puertos, versiones).

### `web-pentest` — Auditoría de una aplicación web

- **Módulo**: 5025 · **prioridad** alta · **complejidad** alta
- **Objetivos**: Inventariar, analizar el flujo HTTP y encontrar vulnerabilidades manualmente y con herramientas.
- **CE**: 5025 RA5 a, 5025 RA5 b, 5025 RA5 c, 5025 RA5 d, 5025 RA5 e, 5025 RA5 f
- **Herramientas**: curl, sqlmap, python3
- **Arquitectura**: Topología multicontenedor por sesión: atacante/administrador + objetivo(s) en 1-2 redes internas propias (requiere ampliar lab-manager)
- **Dependencias**: Aplicación vulnerable propia (DVWA no está en la imagen)
- **Riesgos técnicos**: Herramientas solo contra el objetivo de la sesión.
- **Validación**: Banderas por vulnerabilidad e informe.

### `notificacion-incidentes` — Notificación de incidentes

- **Módulo**: 5021 · **prioridad** media · **complejidad** baja
- **Objetivos**: Decidir destinatarios y plazos y rellenar formularios de notificación (INCIBE-CERT, AEPD).
- **CE**: 5021 RA5 a, 5021 RA5 b, 5021 RA5 c, 5021 RA5 d, 5021 RA5 e
- **Herramientas**: Formulario estructurado (JSON/YAML)
- **Arquitectura**: Contenedor Debian 12 por sesión (lab-manager), red interna sin Internet, 256 MB, 0,5 CPU, cap_drop ALL + 12 capacidades
- **Dependencias**: Ninguna
- **Riesgos técnicos**: Normativa cambiante: fechar las reglas.
- **Validación**: Plazos y destinatarios correctos según el caso.

### `osint-offline` — OSINT sin conexión

- **Módulo**: 5021 · **prioridad** media · **complejidad** media
- **Objetivos**: Investigar una organización ficticia en un corpus local (web, DNS, metadatos, repositorios).
- **CE**: 5021 RA2 d, 5025 RA3 a, 5025 RA3 b
- **Herramientas**: exiftool, grep, jq, git
- **Arquitectura**: Contenedor Debian 12 por sesión (lab-manager), red interna sin Internet, 256 MB, 0,5 CPU, cap_drop ALL + 12 capacidades; corpus ficticio sin Internet
- **Dependencias**: Ninguna
- **Riesgos técnicos**: No usar datos de personas reales.
- **Validación**: Hallazgos exactos (correos, versiones, credenciales filtradas).

### `respuesta-recuperacion` — Erradicación, recuperación y lecciones aprendidas

- **Módulo**: 5021 · **prioridad** media · **complejidad** media
- **Objetivos**: Aplicar un playbook, restaurar el servicio y documentar lecciones aprendidas.
- **CE**: 5021 RA4 a, 5021 RA4 b, 5021 RA4 d, 5021 RA4 e, 5021 RA4 f
- **Herramientas**: systemd-like scripts, rsync, nftables
- **Arquitectura**: Contenedor Debian 12 por sesión (lab-manager), red interna sin Internet, 256 MB, 0,5 CPU, cap_drop ALL + 12 capacidades
- **Dependencias**: Ninguna
- **Riesgos técnicos**: -
- **Validación**: Servicio restaurado y verificado; informe con campos obligatorios.

### `siem-ligero` — Correlación y cuadro de monitorización

- **Módulo**: 5021 · **prioridad** media · **complejidad** media
- **Objetivos**: Ingerir registros de varias fuentes, normalizar campos y contar eventos (equivalente a la tarea ELK).
- **CE**: 5021 RA2 b
- **Herramientas**: jq, sqlite3 (o Loki/Vector si se amplía)
- **Arquitectura**: Contenedor Debian 12 por sesión (lab-manager), red interna sin Internet, 256 MB, 0,5 CPU, cap_drop ALL + 12 capacidades
- **Dependencias**: ELK necesita ≥2 GB: perfil ampliado opcional
- **Riesgos técnicos**: Simplificar en exceso: declarar la equivalencia con ELK.
- **Validación**: Consultas y contadores exactos sobre los registros del escenario.

### `certificados-acceso-remoto` — Certificados como medio de acceso remoto

- **Módulo**: 5022 · **prioridad** media · **complejidad** baja
- **Objetivos**: Acceso SSH con certificados de usuario firmados por una CA (y/o TLS mutuo).
- **CE**: 5022 RA3 b
- **Herramientas**: openssh (ssh-keygen -s), openssl
- **Arquitectura**: Contenedor Debian 12 por sesión (lab-manager), red interna sin Internet, 256 MB, 0,5 CPU, cap_drop ALL + 12 capacidades
- **Dependencias**: Ampliación de credenciales-pki-radius
- **Riesgos técnicos**: Ninguno relevante.
- **Validación**: Conexión real con certificado válido; rechazo de caducado/revocado (KRL).

### `registros-cortafuegos` — Registros de cortafuegos

- **Módulo**: 5022 · **prioridad** media · **complejidad** media
- **Objetivos**: Activar log en nftables, generar tráfico y detectar comportamientos no deseados.
- **CE**: 5022 RA5 c
- **Herramientas**: nftables (log), journal o ulogd
- **Arquitectura**: Contenedor Debian 12 por sesión (lab-manager), red interna sin Internet, 256 MB, 0,5 CPU, cap_drop ALL + 12 capacidades
- **Dependencias**: Recepción de logs del núcleo en contenedor (nflog/ulogd)
- **Riesgos técnicos**: El log del núcleo puede no llegar al contenedor: usar nflog + ulogd2.
- **Validación**: Reglas con log presentes; IP/puertos anómalos identificados; contramedida aplicada.

### `riesgos-plan-medidas` — Análisis de riesgos y plan de medidas de una pyme

- **Módulo**: 5022 · **prioridad** media · **complejidad** media
- **Objetivos**: Inventariar activos, valorar amenazas y riesgo (inherente/residual) y priorizar medidas.
- **CE**: 5022 RA1 a, 5022 RA1 b, 5022 RA1 c, 5022 RA1 d, 5022 RA1 e
- **Herramientas**: jq, python3, ficheros CSV/JSON
- **Arquitectura**: Contenedor Debian 12 por sesión (lab-manager), red interna sin Internet, 256 MB, 0,5 CPU, cap_drop ALL + 12 capacidades; entregables estructurados (CSV/JSON) en /root/informe
- **Dependencias**: Ninguna
- **Riesgos técnicos**: Comprobaciones demasiado rígidas: aceptar rangos y justificaciones por campos cerrados.
- **Validación**: Valores calculados (probabilidad × impacto) y orden de prioridades comprobados contra los datos del escenario.

### `tunel-vpn-sedes` — Túnel seguro entre dos sedes

- **Módulo**: 5022 · **prioridad** media · **complejidad** alta
- **Objetivos**: Unir dos redes con WireGuard u OpenVPN y comprobar cifrado y rutas.
- **CE**: 5022 RA4 e
- **Herramientas**: wireguard-tools o openvpn
- **Arquitectura**: Topología multicontenedor por sesión: atacante/administrador + objetivo(s) en 1-2 redes internas propias (requiere ampliar lab-manager); requiere /dev/net/tun (OpenVPN/wireguard-go) o el módulo del núcleo
- **Dependencias**: Dispositivo tun en el contenedor (decisión de seguridad del anfitrión)
- **Riesgos técnicos**: Exponer dispositivos del anfitrión; limitar a /dev/net/tun.
- **Validación**: Tráfico entre sedes solo por el túnel (captura sin texto claro).

### `apk-fugas-informacion` — Fugas de información en un APK

- **Módulo**: 5023 · **prioridad** media · **complejidad** alta
- **Objetivos**: Descompilar un APK de prácticas propio y localizar secretos, permisos excesivos y tráfico en claro.
- **CE**: 5023 RA4 e
- **Herramientas**: apktool (Debian 12), unzip, grep
- **Arquitectura**: Contenedor Debian 12 por sesión (lab-manager), red interna sin Internet, 256 MB, 0,5 CPU, cap_drop ALL + 12 capacidades; APK de prácticas construido por el proyecto
- **Dependencias**: Construir y versionar un APK propio (SDK solo en construcción)
- **Riesgos técnicos**: Tamaño de la imagen; licencias.
- **Validación**: Respuestas exactas (clave, URL HTTP, permiso) y manifiesto corregido.

### `compras-integradas-servidor` — Validación de compras en el servidor

- **Módulo**: 5023 · **prioridad** media · **complejidad** media
- **Objetivos**: Validar recibos de compras integradas en el servidor (firma, reutilización, importe).
- **CE**: 5023 RA4 c
- **Herramientas**: python3
- **Arquitectura**: Contenedor Debian 12 por sesión (lab-manager), red interna sin Internet, 256 MB, 0,5 CPU, cap_drop ALL + 12 capacidades
- **Dependencias**: Ninguna
- **Riesgos técnicos**: -
- **Validación**: Pruebas automáticas con recibos válidos, falsificados y reutilizados.

### `dockerfile-revision` — Revisión y endurecimiento de un Dockerfile

- **Módulo**: 5023 · **prioridad** media · **complejidad** baja
- **Objetivos**: Corregir un Dockerfile inseguro (usuario root, secretos, etiquetas latest, ADD remoto).
- **CE**: 5023 RA5 b, 5023 RA5 c, 5023 RA5 d
- **Herramientas**: Analizador propio (hadolint no está en Debian 12)
- **Arquitectura**: Contenedor Debian 12 por sesión (lab-manager), red interna sin Internet, 256 MB, 0,5 CPU, cap_drop ALL + 12 capacidades; sin Docker dentro del laboratorio
- **Dependencias**: Ninguna
- **Riesgos técnicos**: Docker dentro del contenedor no es seguro: análisis estático.
- **Validación**: Analizador sin hallazgos y Dockerfile sintácticamente válido.

### `trafico-app-movil` — Tráfico de una app móvil

- **Módulo**: 5023 · **prioridad** media · **complejidad** baja
- **Objetivos**: Detectar protocolos inseguros en una captura de una app.
- **CE**: 5023 RA4 d
- **Herramientas**: tshark
- **Arquitectura**: Contenedor Debian 12 por sesión (lab-manager), red interna sin Internet, 256 MB, 0,5 CPU, cap_drop ALL + 12 capacidades
- **Dependencias**: tshark
- **Riesgos técnicos**: -
- **Validación**: Respuestas exactas sobre la captura.

### `cloud-registros-auditoria` — Forense en la nube con registros de auditoría

- **Módulo**: 5024 · **prioridad** media · **complejidad** baja
- **Objetivos**: Reconstruir un incidente a partir de registros tipo CloudTrail.
- **CE**: 5024 RA3 a, 5024 RA3 b, 5024 RA3 c, 5024 RA3 d, 5024 RA3 f
- **Herramientas**: jq
- **Arquitectura**: Contenedor Debian 12 por sesión (lab-manager), red interna sin Internet, 256 MB, 0,5 CPU, cap_drop ALL + 12 capacidades
- **Dependencias**: Conjunto sintético
- **Riesgos técnicos**: -
- **Validación**: Cronología y causa exactas.

### `firmware-iot` — Firmware de un dispositivo IoT

- **Módulo**: 5024 · **prioridad** media · **complejidad** media
- **Objetivos**: Extraer un firmware sintético y localizar sistema de ficheros, usuarios y servicios.
- **CE**: 5024 RA4 a, 5024 RA4 b, 5024 RA4 c, 5024 RA4 d, 5024 RA4 e, 5024 RA4 f, 5024 RA4 g, 5024 RA4 h, 5024 RA4 i
- **Herramientas**: binwalk o unsquashfs, strings
- **Arquitectura**: Contenedor Debian 12 por sesión (lab-manager), red interna sin Internet, 256 MB, 0,5 CPU, cap_drop ALL + 12 capacidades
- **Dependencias**: Paquetes squashfs-tools/binwalk en la imagen
- **Riesgos técnicos**: -
- **Validación**: Respuestas exactas (SO, FS, usuarios, servicios).

### `informe-pericial` — Informe pericial

- **Módulo**: 5024 · **prioridad** media · **complejidad** baja
- **Objetivos**: Redactar un informe con los apartados del RD (objeto, alcance, antecedentes, normas, conclusiones).
- **CE**: 5024 RA1 f, 5024 RA5 a, 5024 RA5 b, 5024 RA5 c, 5024 RA5 d, 5024 RA5 e, 5024 RA5 f
- **Herramientas**: Plantilla estructurada
- **Arquitectura**: Contenedor Debian 12 por sesión (lab-manager), red interna sin Internet, 256 MB, 0,5 CPU, cap_drop ALL + 12 capacidades
- **Dependencias**: Ninguna
- **Riesgos técnicos**: Evaluación de redacción: rúbrica + campos obligatorios.
- **Validación**: Campos y referencias obligatorias presentes y coherentes con las evidencias.

### `movil-copia-sqlite` — Copia de un dispositivo móvil

- **Módulo**: 5024 · **prioridad** media · **complejidad** media
- **Objetivos**: Analizar una copia sintética (SMS, contactos, ubicaciones en SQLite) manteniendo la custodia.
- **CE**: 5024 RA2 a, 5024 RA2 b, 5024 RA2 c, 5024 RA2 d
- **Herramientas**: sqlite3, python3
- **Arquitectura**: Contenedor Debian 12 por sesión (lab-manager), red interna sin Internet, 256 MB, 0,5 CPU, cap_drop ALL + 12 capacidades
- **Dependencias**: Generar el conjunto sintético
- **Riesgos técnicos**: No usar copias reales con datos personales.
- **Validación**: Respuestas exactas y hash de la evidencia sin cambios.

### `intercepcion-mitm` — Interceptación y ataque de intermediario

- **Módulo**: 5025 · **prioridad** media · **complejidad** alta
- **Objetivos**: Envenenamiento ARP entre dos contenedores propios y lectura/modificación de tráfico en claro.
- **CE**: 5025 RA3 c, 5025 RA3 d
- **Herramientas**: ettercap/bettercap/dsniff, tcpdump
- **Arquitectura**: Topología multicontenedor por sesión: atacante/administrador + objetivo(s) en 1-2 redes internas propias (requiere ampliar lab-manager); NET_RAW en el atacante
- **Dependencias**: lab-manager multicontenedor
- **Riesgos técnicos**: Aislamiento estricto: red propia de la sesión.
- **Validación**: Credencial de prueba capturada; cadena modificada en tránsito.

### `post-explotacion-pivotaje` — Post-explotación y pivotaje

- **Módulo**: 5025 · **prioridad** media · **complejidad** alta
- **Objetivos**: Administrar remotamente el sistema comprometido, pivotar a una segunda red y detectar/retirar persistencia.
- **CE**: 5025 RA4 a, 5025 RA4 c, 5025 RA4 d
- **Herramientas**: ssh -J/-D, socat, chisel (opcional)
- **Arquitectura**: Topología multicontenedor por sesión: atacante/administrador + objetivo(s) en 1-2 redes internas propias (requiere ampliar lab-manager); dos redes internas
- **Dependencias**: lab-manager multicontenedor
- **Riesgos técnicos**: Persistencia solo dentro de la sesión.
- **Validación**: Bandera de la red interna; persistencia identificada.

### `wifi-capturas` — Auditoría Wi-Fi con capturas

- **Módulo**: 5025 · **prioridad** media · **complejidad** media
- **Objetivos**: Analizar capturas 802.11 (handshake WPA2) y recuperar la clave por diccionario.
- **CE**: 5022 RA4 d, 5025 RA2 a, 5025 RA2 b, 5025 RA2 c, 5025 RA2 d, 5025 RA2 e, 5025 RA2 g
- **Herramientas**: aircrack-ng (sobre ficheros), tshark
- **Arquitectura**: Contenedor Debian 12 por sesión (lab-manager), red interna sin Internet, 256 MB, 0,5 CPU, cap_drop ALL + 12 capacidades; capturas generadas y declaradas
- **Dependencias**: Capturas propias
- **Riesgos técnicos**: Sin hardware: declarar que no hay modo monitor.
- **Validación**: Clave recuperada y ESSID/BSSID exactos.

### `eipd-tratamientos` — EIPD de tratamientos de datos

- **Módulo**: 5026 · **prioridad** media · **complejidad** media
- **Objetivos**: Registro de actividades y EIPD con la metodología de la AEPD.
- **CE**: 5026 RA4 a, 5026 RA4 b, 5026 RA4 c, 5026 RA4 d, 5026 RA4 e, 5026 RA4 f, 5026 RA4 g
- **Herramientas**: Plantillas
- **Arquitectura**: Contenedor Debian 12 por sesión (lab-manager), red interna sin Internet, 256 MB, 0,5 CPU, cap_drop ALL + 12 capacidades
- **Dependencias**: Ninguna
- **Riesgos técnicos**: -
- **Validación**: Riesgo inherente/residual calculado; bases de legitimación correctas.

### `matriz-riesgos-cumplimiento` — Matriz de riesgos de cumplimiento y penal

- **Módulo**: 5026 · **prioridad** media · **complejidad** baja
- **Objetivos**: Identificar normas, riesgos penales y de cumplimiento de ACME y proponer controles y métricas.
- **CE**: 5026 RA2 a, 5026 RA2 b, 5026 RA2 c, 5026 RA2 d, 5026 RA3 a, 5026 RA3 b, 5026 RA3 c, 5026 RA3 d
- **Herramientas**: Plantillas CSV/JSON
- **Arquitectura**: Contenedor Debian 12 por sesión (lab-manager), red interna sin Internet, 256 MB, 0,5 CPU, cap_drop ALL + 12 capacidades
- **Dependencias**: Ninguna
- **Riesgos técnicos**: Evaluación de juicio: aceptar rangos y catálogos cerrados.
- **Validación**: Riesgos con probabilidad/impacto calculados, controles asociados, delitos aplicables a personas jurídicas.

### `plan-revision-normativa` — Plan de revisión normativa y ENS

- **Módulo**: 5026 · **prioridad** media · **complejidad** media
- **Objetivos**: Plan de vigilancia normativa, categorización ENS y controles NIST CSF/ISO 27001.
- **CE**: 5026 RA5 a, 5026 RA5 b, 5026 RA5 c, 5026 RA5 d, 5026 RA5 e
- **Herramientas**: Plantillas; herramienta ENS del material (xlsx)
- **Arquitectura**: Contenedor Debian 12 por sesión (lab-manager), red interna sin Internet, 256 MB, 0,5 CPU, cap_drop ALL + 12 capacidades
- **Dependencias**: Ninguna
- **Riesgos técnicos**: Normativa cambiante: fechar.
- **Validación**: Categoría ENS y medidas aplicables correctas para el caso.

### `plan-concienciacion` — Plan de concienciación y auditoría de cumplimiento

- **Módulo**: 5021 · **prioridad** baja · **complejidad** baja
- **Objetivos**: Diseñar acciones de concienciación y auditar su cumplimiento con indicadores.
- **CE**: 5021 RA1 a, 5021 RA1 b, 5021 RA1 c, 5021 RA1 d, 5021 RA1 e
- **Herramientas**: Plantillas estructuradas
- **Arquitectura**: Contenedor Debian 12 por sesión (lab-manager), red interna sin Internet, 256 MB, 0,5 CPU, cap_drop ALL + 12 capacidades
- **Dependencias**: Ninguna
- **Riesgos técnicos**: -
- **Validación**: Campos obligatorios, indicadores calculados.

### `endurecimiento-procesos` — Hardening de procesos

- **Módulo**: 5022 · **prioridad** baja · **complejidad** media
- **Objetivos**: Revisar ASLR, volcados de memoria, ptrace y hardening de binarios (checksec).
- **CE**: 5022 RA7 b
- **Herramientas**: sysctl (lectura), checksec/readelf
- **Arquitectura**: Contenedor Debian 12 por sesión (lab-manager), red interna sin Internet, 256 MB, 0,5 CPU, cap_drop ALL + 12 capacidades; los sysctl del núcleo son de solo lectura en el contenedor
- **Dependencias**: Ninguna
- **Riesgos técnicos**: No se puede cambiar el núcleo del anfitrión: trabajar con límites (ulimit, prctl) y binarios.
- **Validación**: Binarios compilados con PIE/RELRO/canario verificados con readelf; core dumps desactivados para el servicio.

### `grub-cifrado-config` — Arranque protegido y cifrado (configuración)

- **Módulo**: 5022 · **prioridad** baja · **complejidad** baja
- **Objetivos**: Contraseña PBKDF2 de GRUB y análisis de configuración LUKS/crypttab sin arrancar.
- **CE**: 5022 RA6 c, 5022 RA6 d
- **Herramientas**: grub-common, cryptsetup (solo herramientas)
- **Arquitectura**: Contenedor Debian 12 por sesión (lab-manager), red interna sin Internet, 256 MB, 0,5 CPU, cap_drop ALL + 12 capacidades; ficheros de configuración, sin dispositivos de bloque
- **Dependencias**: Ninguna
- **Riesgos técnicos**: No es una práctica de arranque real: declararlo.
- **Validación**: Fichero grub.cfg con superusers y hash válido; respuestas sobre luksDump.

### `monitorizacion-servicios` — Monitorización de servicios

- **Módulo**: 5022 · **prioridad** baja · **complejidad** media
- **Objetivos**: Instalar y configurar monitorización (p. ej. monit o Prometheus node exporter ligero) y alertas.
- **CE**: 5022 RA5 e
- **Herramientas**: monit (o equivalente ligero)
- **Arquitectura**: Contenedor Debian 12 por sesión (lab-manager), red interna sin Internet, 256 MB, 0,5 CPU, cap_drop ALL + 12 capacidades
- **Dependencias**: Paquete adicional en la imagen
- **Riesgos técnicos**: Consumo de memoria.
- **Validación**: Alertas generadas al parar un servicio.

### `memoria-volatil` — Análisis de memoria

- **Módulo**: 5024 · **prioridad** baja · **complejidad** alta
- **Objetivos**: Analizar memoria con Volatility 3 (procesos, conexiones, comandos).
- **CE**: 5024 RA1 a, 5024 RA1 b, 5024 RA1 c, 5024 RA1 d, 5024 RA1 e, 5024 RA1 g
- **Herramientas**: volatility3 (pip; no está en Debian 12)
- **Arquitectura**: Contenedor Debian 12 por sesión (lab-manager), red interna sin Internet, 256 MB, 0,5 CPU, cap_drop ALL + 12 capacidades; volcado pequeño propio
- **Dependencias**: Volcado de memoria de tamaño manejable (los reales pesan GB)
- **Riesgos técnicos**: Tamaño y licencia del volcado del material (enlace externo).
- **Validación**: Respuestas exactas (PID, IP, comando).

