# Riesgos residuales

Lo que las medidas actuales no resuelven. **Nadie los ha aceptado todavía**: lo
tiene que hacer quien administra la instancia, y poner aquí su nombre y la fecha.

| Id | Riesgo | Sev. | Qué lo reduce hoy | Qué haría falta | Aceptado por |
|:--|:--|:--|:--|:--|:--|
| R1 | **Un fallo de KVM o de QEMU puede permitir salir de la microVM.** Con KVM, que está en el núcleo del equipo, no queda otra barrera; con QEMU quedan un usuario sin privilegios, seccomp y AppArmor | Media | Una microVM por alumno, QEMU sin funciones sobrantes, vida corta | Equipo dedicado, y aplicar los parches del núcleo y de Kata en días | |
| R2 | `lab-runner` comprometido equivale a root en el equipo | Alta | Sin red, socket con permisos y token, dos parámetros validados, servicio recortado | Equipo de laboratorios separado de la plataforma | |
| R3 | Un alumno puede falsear las comprobaciones de **su** máquina, y leerlas | Media | Solo se engaña a sí mismo | No usar los laboratorios como única nota | |
| R4 | Con varias cuentas se pueden ocupar las 8 plazas | Media | Límite de inicios y caducidad | `CYBERFORGE_REGISTRATION=closed` y altas por el profesorado | |
| R5 | Kata, containerd y CNI **no se actualizan con apt** | Media | Versiones y huellas fijadas, actualización probada en VM | Suscribirse a sus avisos y revisar cada mes | |
| R6 | No hay segundo factor, tampoco para administradores | Media | Argon2id, límites, revocación inmediata | TOTP para `ADMIN` y `TEACHER` | |
| R7 | Canales laterales de CPU entre máquinas del mismo equipo. Sin probar | Baja | Mitigaciones del núcleo | Desactivar SMT o un equipo por grupo | |
| R8 | Paquetes de Debian 12 con avisos sin parche | Baja | No se ha encontrado uso de la función afectada en el crítico (`CVE-2026-5450`) | Pasar las imágenes a Debian 13 | |
| R9 | Imágenes base por versión, no por resumen; paquetes de Debian sin fijar | Baja | Versiones exactas, `npm ci`, acciones por hash | Fijar resúmenes con una herramienta que los actualice | |
| R10 | Las copias de seguridad no van cifradas | Media | Permisos 0600 | Cifrarlas antes de sacarlas del equipo | |
| R11 | Secretos en variables de entorno, visibles con `docker inspect` | Baja | Solo los ve quien ya controla Docker | La API admite `NOMBRE_FILE` para secretos de Docker | |
| R12 | La virtualización anidada (la VM pública dentro de Proxmox) añade el KVM del nodo a la superficie de ataque | Media | Solo una VM la tiene | Equipo físico para los laboratorios | |
| R13 | `api` comprometida puede usar y destruir las máquinas de todos los alumnos | Media | No puede elegir qué se ejecuta ni llegar al equipo | Credencial por alumno entre `api` y `lab-runner` | |
| R14 | Quien rota direcciones IPv6 puede seguir añadiendo filas anónimas a la auditoría: el rechazo sin sesión se agrupa por dirección completa, no por /64. Los rechazos 403 (CSRF, permisos) tampoco cuentan para el límite por usuario | Baja | Una fila por hito (1, 10, 100…) y motivo en cada ventana de 15 minutos; límite por IP; `audit:prune` | Agrupar por /64 las direcciones IPv6 y contar los 403 en un límite propio | |
| R15 | Si el contenido reescribe o reordena las opciones de una pregunta sin cambiar cuántas son mientras un intento está abierto, ese intento se corrige con el orden antiguo y puede acertar o fallar de forma injusta | Baja | Solo se detecta un cambio en el número de opciones (cuenta como no acertada) | No cambiar las opciones de preguntas publicadas, o guardar un resumen de la pregunta en el intento | |

R1 y R2 deciden el despliegue: **no ejecutes los laboratorios en un equipo con otros
servicios o datos que importen.** Kata reduce mucho la probabilidad de un escape; no la elimina.
