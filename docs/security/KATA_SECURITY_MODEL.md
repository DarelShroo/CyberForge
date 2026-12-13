# Modelo de seguridad de los laboratorios con Kata

Se da por hecho que el alumno es **root en su máquina y hostil**. Ser root ahí no le da nada en el
equipo: manda sobre un contenedor, dentro de un núcleo que no es el del servidor. Qué está
comprobado y qué no: [KATA_SECURITY_TESTS](KATA_SECURITY_TESTS.md).

## Barreras, de dentro afuera

Para llegar al equipo hay que pasar **todas**:

| # | Barrera | Detalle |
|:--|:--|:--|
| 1 | Contenedor | 10 capacidades, `no-new-privileges`, seccomp, sin dispositivos. Es la más débil: protege el agente de Kata y el núcleo invitado |
| 2 | Núcleo invitado | Propio de cada laboratorio. Romperlo da root en una VM desechable, no en el equipo |
| 3 | KVM y QEMU | La frontera principal. Sin virtiofs ni 9p, sin red de usuario, sin anotaciones |
| 4 | Proceso de QEMU | Usuario distinto por máquina, **cero** capacidades, seccomp sin `exec`, AppArmor `cyberforge-qemu`, espacio de red sin salida |
| 5 | Límites | cgroup con memoria, CPU, procesos y disco. Lo que se agota es la máquina |

## Decisiones que más pesan

- **QEMU sin sistema de ficheros compartido.** Los escapes de Kata publicados en 2026 llegan sobre
  todo por virtiofs (CVE-2026-47243, CVE-2026-44210), por anotaciones (CVE-2026-50540) o por otros
  VMM. El binario instalado ni siquiera incluye esa función, y las anotaciones están desactivadas.
- **Sin alternativa.** Ni `runc` ni Docker saben ejecutar un laboratorio: el containerd de los
  laboratorios no tiene el shim de runc, el runtime es una constante del código, y cada máquina se
  comprueba desde fuera antes de ejecutar nada en ella.
- **La red no depende de reglas.** Los espacios de red no están conectados a nada. El cortafuegos es
  una segunda barrera, no la primera.
- **Los límites los pone el gestor.** Kata deja en el equipo `memory.max` y `cpu.max` sin límite.
- **El seccomp interior se activa.** Kata lo trae desactivado.

## Quién puede qué

| Actor | Alcanza | No alcanza |
|:--|:--|:--|
| Alumno en el navegador | `api`, con su sesión | Identificadores de máquinas, opciones de ejecución |
| Root en un laboratorio | Su máquina y un DNS que solo conoce `web` | Otras máquinas, equipo, red local, Internet, API, sockets |
| Quien escapara a QEMU | Un usuario sin privilegios, sin red y sin poder ejecutar programas; su propio disco | Discos ajenos, `.env`, sockets, la plataforma |
| `api` comprometida | El socket de `lab-runner`: crear, usar y destruir laboratorios | containerd, elegir imagen, montajes, capacidades o red |
| `lab-runner` comprometido | **El equipo** | |

`lab-runner` es el punto más delicado. No escucha en la red, solo acepta dos datos validados,
exige token, y su servicio pierde las capacidades que no usa.

## Lo que Kata no resuelve

- Un alumno puede falsear las comprobaciones de **su** laboratorio.
- Un fallo de QEMU o de KVM sigue siendo posible. La barrera 4 limita sus consecuencias; un fallo de
  KVM, que está en el núcleo del equipo, la salta.
- Canales laterales de CPU entre máquinas del mismo equipo. No se han probado.

Ver [RESIDUAL_RISKS](RESIDUAL_RISKS.md).
