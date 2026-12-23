# Defectos abiertos y trampas conocidas

Registro vivo: lo que hay que saber antes de investigar un fallo o diseñar una prueba. Una
fila se borra cuando se corrige y hay una prueba que lo demuestra. El detalle está en la
auditoría enlazada; los riesgos de seguridad aceptables, en
[RESIDUAL_RISKS](../security/RESIDUAL_RISKS.md).

## Defectos

De la [auditoría del 2026-12-22](../auditoria/AUDITORIA_INGENIERIA_2026-12-22.md#7-problemas-demostrados).
«En curso»: ese día había una corrección **sin confirmar** en el árbol de trabajo.

| Id | Qué pasa | Estado |
|:--|:--|:--|
| E-1 | Retirar preguntas con un intento abierto puede aprobar a quien suspendía | En curso |
| E-2 | La nota se redondea antes de compararla con el mínimo | En curso |
| S-1 | Aviso alto de `mysql2`, que llega con `prisma`: CI en rojo | En curso |
| S-2 | Cada rechazo de CSRF o de permisos escribe una fila de auditoría | En curso |
| T-1, T-2 | Huecos en las pruebas de administradores y de `exam.ts` | En curso |
| T-3 | Esperas fijas en e2e | En curso |
| L-1 | `linux-service-hardening`: la recarga de `sshd` se deduce de la fecha de `/run/sshd.pid` (`_lib.sh:34-43`), así que un `touch` la imita; y `legacy-service.sh:12` ignora todo lo que escuche en `127.0.0.11`. El alumno solo se engaña a sí mismo ([R3](../security/RESIDUAL_RISKS.md)), pero la prueba da por bueno un sistema sin aplicar | Abierto. Leído en el código, **sin reproducir en Kata** |
| C-1 | `web/` sin Prettier ni lint con tipos y con pocas unitarias; `web/src/api/types.ts` se mantiene a mano | Abierto |

## Trampas

| Dónde | Qué ocurre | Qué hacer |
|:--|:--|:--|
| Jest en el backend | `npm run test:unit -- ruta` no filtra: ejecuta todas | `-- --testPathPatterns=<nombre>` |
| Integración | Usa `dist/`: sin compilar, prueba el código anterior | `npm run build --prefix backend` antes |
| Node | Producción y CI usan Node 24; `engines` admite 22.22 | No uses una API sin mirar las dos versiones |
| Laboratorios: escaneo de puertos | El agente escucha en `0.0.0.0:7070` y aparece en todas las direcciones; `nmap -sV` se atasca con él | Rechazarlo con `tcp reset` en las direcciones del escenario |
| Laboratorios: subred simulada | Las direcciones libres esperan un ARP que no llega y el escaneo no cabe en 15 s | Cada dirección viva como `/32` y ruta `blackhole` para la subred |
| Laboratorios: servicio imitado con `nmap -sV` | Si no responde a una conexión en silencio, nmap espera; si la cierra sin datos, la marca `tcpwrapped` | Responder un 400 con cabecera `Server` |
| VM de pruebas de Kata | La batería completa tarda unas 2 h | Un laboratorio: `CYBERFORGE_LABS=<id>` |
| Este árbol | Suele haber varias sesiones a la vez y trabajo sin confirmar | `git status` antes de empezar; nada de `git stash`, `restore` ni `checkout .` |
