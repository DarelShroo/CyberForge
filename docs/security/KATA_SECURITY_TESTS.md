# Pruebas de seguridad de los laboratorios

```bash
scripts/kata/test-vm.sh up
scripts/kata/test-vm.sh test tests/e2e/11-isolation.test.js tests/e2e/12-kata-isolation.test.js
```

Solo en un equipo desechable: reinician servicios, matan microVM y dejan `/dev/kvm` sin permisos.
Las medidas se toman **desde fuera** de la máquina (procesos, espacios de red, cgroups, contadores),
no por lo que ella diga de sí misma ni por lo que diga la configuración.

**Dónde se ha probado** (12-12-2026): VM Debian 13, núcleo 6.12, 8 vCPU y 8 GB, con virtualización
anidada sobre un AMD Ryzen. En la VM pública solo se ha
pasado `verify-runtime.sh` (12 comprobaciones), no esta batería. Con Intel no se ha probado.

Estados: **Probado** · **Parcial** (se ha probado una parte, se dice cuál) · **Sin probar**.

## Lo pedido

| # | Comprobación | Cómo | Estado |
|:--|:--|:--|:--|
| 1 | Los 28 usan Kata | Se abre cada uno; el proceso real es el QEMU de Kata y el núcleo no es el del equipo | Probado |
| 2 | Sin alternativa con runc | Se retira KVM y se pide un laboratorio: error, y no queda contenedor, proceso ni red. `runtime: runc` en la petición: 400 | Probado |
| 3 | Sin acceso a lo de otro alumno | Con la clave de A, las 8 operaciones sobre la máquina de B dan 404; no se ven identificadores en el navegador | Probado |
| 4 | Sin socket de containerd | No existe dentro; fuera, `660 root`; ningún contenedor lo monta; nada escucha en la red | Probado |
| 5 | Sin interfaces de administración | Puertos del gestor, PostgreSQL, Redis, API y métricas, inalcanzables por IP | Probado |
| 6 | Aislamiento de red | El equipo no tiene interfaz ni ruta; las tres cadenas del cortafuegos, en `drop`; contador de descartes mayor que cero | Probado |
| 7 | Límites de CPU y memoria | Cuatro bucles: entre 0,3 y 0,6 CPU medidas en el equipo. Reservar 1 GB mata ese proceso, no la máquina | Probado |
| 8 | Límite de almacenamiento | Escribir 2,4 GB: el disco no pasa de 1 GB y el espacio vuelve al destruirla | Probado |
| 9 | Sin red doméstica | Conexiones a 192.168.x, 10.x y metadatos fallan, también tras añadir rutas y direcciones con `NET_ADMIN` | Parcial: en la VM de pruebas, no en la red real |
| 10 | Sin acceso al equipo | Un servicio de prueba escucha en todas sus direcciones; responde desde el equipo y no desde la máquina | Probado |
| 11 | Destrucción completa | Desaparecen proceso, espacios de red, cgroup y disco | Probado |
| 12 | Recuperación del gestor | Reinicio, `kill -9` y reinicio de containerd: misma microVM, mismos datos | Probado |
| 13 | Sin comunicación entre laboratorios | Con `NET_ADMIN` y `NET_RAW`: otra IP, ARP falso y `nmap`. Se cuentan los paquetes que llegan a la otra | Probado |
| 14 | Parar uno no afecta a otros | El vecino conserva proceso y datos | Probado |

## Además

| Comprobación | Cómo | Estado |
|:--|:--|:--|
| QEMU sin privilegios | Usuario propio por máquina, 0 capacidades, seccomp, AppArmor en `enforce` | Probado |
| AppArmor contiene a QEMU | El mismo binario, **como root**, no lee `shadow` ni secretos, no ejecuta programas ni abre conexiones; una copia sin perfil sí (control) | Probado |
| QEMU no abre discos ajenos | Con el usuario de una máquina, leer el disco de otra | Probado |
| Escalada dentro de la máquina | Espacios de nombres, módulos, `sysctl`, `sysrq`, `mknod`, remontar `/labs`, `nsenter`: rechazado | Probado |
| Capacidades por laboratorio | Las efectivas coinciden con la política, y no se heredan al cambiar de laboratorio | Probado |
| Opciones de ejecución | Imagen, montajes, privilegios, entorno, red u orden en la petición: 400 | Probado |
| Bomba de procesos y salida infinita | La máquina vecina responde; el gestor no pasa de 100 MB | Probado |
| Ocho a la vez y la novena | 8 arrancan en 4,4 s; la novena recibe un mensaje claro | Probado (a mano) |
| Muerte súbita de una microVM | Se detecta y se limpia en menos de un minuto | Probado |
| Huérfanos y gestor caído | Redes sueltas eliminadas; el barrido periódico destruye lo caducado | Probado |
| Reinicio del equipo | Vuelve solo, sin restos; se puede iniciar un laboratorio | Probado (a mano) |
| Límites de ancho de banda y de E/S de disco | Están aplicados; no se ha medido su efecto | Parcial |
| Memoria compartida y canales laterales de CPU | | **Sin probar** |
| Ataques a KVM, a QEMU o al núcleo invitado | No se han intentado: ninguna prueba demuestra que no tengan fallos | **Sin probar** |
| Carga sostenida durante una clase | | **Sin probar** |

## Fallos que encontraron estas pruebas

| Fallo | Corrección |
|:--|:--|
| Escribir mucho mataba la máquina: la caché de disco del equipo contaba como memoria suya | QEMU usa E/S directa |
| Arrancar una máquina parada fallaba: Kata deja su interfaz en el espacio de red | La red se crea de nuevo en cada arranque |
| `auditoria-red-interna` no arrancaba: el núcleo de Kata no trae interfaces `dummy` | Usa un puente sin puertos |
| Kata no limita memoria ni CPU en el equipo | Lo hace el gestor, y lo comprueba antes de arrancar |

## Resultados

12-12-2026, con el código definitivo:

| Suite | Resultado |
|:--|:--|
| Los 27 laboratorios de `10-labs` (seis alumnos a la vez) | 135 de 135 |
| Resto de extremo a extremo: progreso, `linux-service-hardening`, persistencia, cortafuegos, terminal, `11-isolation` (10) y `12-kata-isolation` (24) | 82 de 82 |
| Interfaz (Playwright) | 82 de 82 |
| Backend: unitarias e integración | 62 de 62 y 93 de 93 |
| Unitarias de la interfaz | 3 de 3 |
| Gestor (`go vet` y pruebas) | Bien |
| Instalar, verificar, desinstalar y reinstalar el motor | Bien |
| Volver a la versión con Docker y de nuevo a Kata, con los mismos datos | Bien (a mano) |
