# Compatibilidad de los 28 laboratorios con Kata

**28 de 28 compatibles**, probados uno a uno el 12-12-2026 en una VM Debian 13 con Kata 4.4.0.
Uno necesitó un cambio. Ninguno tiene alternativa con Docker.

## Común a todos

| Aspecto | Valor |
|:--|:--|
| Imagen original | `cyberforge-lab`, construida desde `lab-env/` (Debian 12). Es la misma para los 28 y sigue siéndolo |
| Cambios en la imagen | `tini` como proceso 1 y, en el agente, el DNS interno. Las herramientas son las mismas |
| Arquitectura | x86_64, una microVM por alumno y laboratorio |
| Dependencias externas | Ninguna: sin Internet, sin base de datos y sin otros contenedores |
| Variables | `CYBERFORGE_PLATFORM_IP`, que pone `lab-runner`; las de la imagen |
| Volúmenes | `/labs` (guiones de ese laboratorio y `_common`), disco de solo lectura. Nada se conserva |
| Puerto común | 7070/tcp, el agente. Los demás son del ejercicio y no salen de la máquina |
| Capacidades comunes | CHOWN, DAC_OVERRIDE, FOWNER, FSETID, KILL, SETUID, SETGID, NET_BIND_SERVICE, SYS_CHROOT, AUDIT_WRITE |
| Recursos | 256 MB, 0,5 CPU, 256 procesos, 1 GB de disco |
| Restricciones | Las que ya tenían: sin systemd, sin Internet y 15 s por orden en la consola |

## Uno a uno

- **Memoria**: MB usados dentro tras preparar el escenario / máximo en el equipo, QEMU incluido.
- **Inicio**: segundos desde que se pide hasta tener el escenario listo.
- **5/5**: estado inicial, rechazo de errores típicos, solución completa, la misma solución tecleada
  en la terminal y reinicio. `linux-service-hardening` se prueba en `02-lab.test.js` y `07-terminal.test.js`.

| Laboratorio | Act. | Puertos del ejercicio | Capacidades extra | Uso de la red | Memoria | Inicio | Prueba | Estado | Notas |
|:--|--:|:--|:--|:--|:--|--:|:--|:--|:--|
| `analisis-registros-ddos` | 7 | — | NET_ADMIN | Reglas de nftables propias | 54 / 264 | 3,7 | 5/5 | **Compatible** | |
| `app-movil-gastos` | 6 | tcp/8081 tcp/8443 | NET_RAW | `tcpdump` en `lo` | 73 / 284 | 3,5 | 5/5 | **Compatible** | |
| `auditoria-decalogo` | 6 | tcp/8000 | NET_ADMIN | Reglas de nftables propias | 64 / 278 | 4,1 | 5/5 | **Compatible** | |
| `auditoria-permisos-suid` | 6 | — | — | Ninguna | 63 / 274 | 3,7 | 5/5 | **Compatible** | |
| `auditoria-red-interna` | 5 | tcp/20101 tcp/21 tcp/22 tcp/25 tcp/443 tcp/80 (varían) | NET_ADMIN, NET_RAW | Red 10.20.0.0/24 simulada; `nmap` | 62 / 272 | 2,8 | 5/5 | **Compatible** | **Necesitó un cambio**: puente en vez de interfaz `dummy` |
| `bastionado-ssh-acme` | 8 | tcp/22 | — | Servicios en la propia máquina | 67 / 280 | 4,4 | 5/5 | **Compatible** | |
| `cortafuegos-dmz` | 4 | tcp/22 tcp/3306 tcp/443 tcp/80 tcp/8080 | NET_ADMIN | Reglas, rutas y direcciones simuladas; nombre `web` | 68 / 280 | 4,2 | 5/5 | **Compatible** | El DNS `web` lo da ahora el agente |
| `credenciales-pki-radius` | 4 | tcp/443 udp/1812 udp/1813 udp/18120 | — | Servicios en la propia máquina | 133 / 348 | 4,3 | 5/5 | **Compatible** | El que más memoria usa |
| `evidencias-servidor-banca` | 6 | tcp/31337 | — | Servicios en la propia máquina | 56 / 286 | 3,9 | 5/5 | **Compatible** | |
| `extraccion-movil-ios` | 5 | — | — | Ninguna | 54 / 264 | 3,7 | 5/5 | **Compatible** | |
| `firmware-camara-ip` | 6 | — | — | Ninguna | 57 / 266 | 3,5 | 5/5 | **Compatible** | |
| `informe-pericial-fuga` | 4 | — | — | Ninguna | 60 / 270 | 2,5 | 5/5 | **Compatible** | |
| `integrity-backup` | 4 | — | — | Ninguna | 64 / 276 | 2,9 | 5/5 | **Compatible** | |
| `investigacion-puerta-trasera` | 6 | tcp/6666 | — | Servicios en la propia máquina | 60 / 280 | 3,8 | 5/5 | **Compatible** | |
| `inyeccion-sql-directorio` | 4 | tcp/8000 | — | Servicios en la propia máquina | 62 / 270 | 3,9 | 5/5 | **Compatible** | |
| `linux-service-hardening` | 6 | tcp/22 tcp/8080 | — | Servicios en la propia máquina | 63 / 274 | 3,9 | `02-lab` | **Compatible** | |
| `notificacion-ciberincidente` | 5 | — | — | Ninguna | 53 / 260 | 3,6 | 5/5 | **Compatible** | |
| `pipeline-despliegue` | 6 | tcp/8090 | — | Servicios en la propia máquina | 67 / 294 | 4,0 | 5/5 | **Compatible** | |
| `pruebas-unitarias-fibonacci` | 5 | — | — | Ninguna | 52 / 260 | 2,4 | 5/5 | **Compatible** | |
| `recuperacion-ransomware` | 6 | — | NET_ADMIN | Reglas de nftables propias | 65 / 276 | 4,0 | 5/5 | **Compatible** | |
| `registros-nube-aws` | 5 | — | — | Ninguna | 53 / 260 | 3,6 | 5/5 | **Compatible** | |
| `reglas-ids-dmz` | 5 | — | — | Ninguna | 53 / 260 | 3,6 | 5/5 | **Compatible** | |
| `siem-correlacion-sondas` | 5 | — | — | Ninguna | 53 / 262 | 2,5 | 5/5 | **Compatible** | |
| `ssh-autenticacion-fuerte` | 4 | tcp/22 | — | Servicios en la propia máquina | 64 / 274 | 3,7 | 5/5 | **Compatible** | |
| `superficie-hids-copias` | 5 | tcp/22 tcp/23 tcp/7 udp/69 | NET_ADMIN | Reglas de nftables y servicios locales | 58 / 272 | 4,8 | 5/5 | **Compatible** | |
| `triage-incidentes-osint` | 4 | — | — | Ninguna | 54 / 262 | 3,5 | 5/5 | **Compatible** | |
| `vulnerability-prioritization` | 4 | — | — | Ninguna | 51 / 260 | 2,6 | 5/5 | **Compatible** | |
| `xss-sesiones-libro-firmas` | 8 | tcp/8080 | — | Servicios en la propia máquina | 62 / 274 | 3,8 | 5/5 | **Compatible** | |

## Diferencias que puede notar un alumno

| Antes | Ahora |
|:--|:--|
| Iniciar o reiniciar era más rápido (no se midió) | Entre 2,5 y 5 s |
| `uname -r` mostraba el núcleo del servidor | Muestra 6.18, el de Kata |
| `nft flush ruleset` dejaba la máquina sin DNS (efecto de Docker, no del ejercicio) | Ya no |
| Reiniciar la plataforma cerraba la máquina | La máquina sigue abierta |

## Al crear laboratorios nuevos

El núcleo de Kata trae pocos controladores: hay `bridge`, `veth`, `tun` y `macvlan`, pero no `dummy`.
Prueba cada laboratorio con `CYBERFORGE_LABS=<id> scripts/kata/test-vm.sh test tests/e2e/10-labs.test.js`.
