# Auditoría previa: de Docker a Kata Containers

Fecha: 12-12-2026. Estado **anterior** a la migración y plan. El resultado está en
[DOCKER_TO_KATA_MIGRATION.md](DOCKER_TO_KATA_MIGRATION.md).

## Conclusión

- La migración es viable: la imagen de los laboratorios arranca sin cambios como microVM en
  Debian 13 (comprobado en una VM desechable, no supuesto).
- **La VM pública no puede ejecutar Kata hoy.** No tiene `/dev/kvm`: Proxmox le da una CPU
  genérica («QEMU Virtual CPU») sin `svm`/`vmx`. Además tiene 5,9 GB de RAM y la swap llena
  (3,3 de 3,3 GB). Hay que cambiarlo en Proxmox antes de desplegar.
- Docker se usa para dos cosas distintas. Como **motor de laboratorios** se elimina; como forma
  de ejecutar la plataforma (API, PostgreSQL, Redis…) se conserva.

## Arquitectura actual

```
navegador ─► api ─► lab-manager ─► /var/run/docker.sock ─► runc ─► contenedor del alumno
              └──────────── red interna de cada alumno ──────────────┘  (núcleo del anfitrión)
```

`lab-manager` crea un contenedor y una red interna por alumno. La API se conecta a **todas** las
redes de laboratorio para hablar con el agente de cada máquina (puerto 7070).

## Dependencias de Docker encontradas

No hay SDK (`dockerode` o similar): se llama a la API del motor por su socket.

| Componente | Uso | Destino |
|:--|:--|:--|
| `lab-manager/src/docker.ts` | Cliente HTTP de `docker.sock` | Se elimina |
| `lab-manager/src/labs.ts` | Crear, destruir y listar contenedores y redes; limpieza; cuota de disco por sondeo | Se sustituye por `lab-runner` |
| `lab-manager/src/profiles.ts` | Capacidades por laboratorio | Se conserva la política, en Go |
| `lab-manager/src/main.ts` | API interna con token | Se sustituye |
| `docker-compose.yml` | `lab-manager` monta `docker.sock`; `lab` construye la imagen | Se quita `lab-manager`; `lab` queda solo para construir |
| `backend/…/lab-clients.ts` | Cliente del gestor y del agente por la red del laboratorio | Solo habla con el gestor |
| `lab-env/entrypoint.sh` | Guarda las reglas NAT del DNS de Docker | Se adapta |
| `lab-env/Dockerfile` | `HEALTHCHECK`; PID 1 lo pone Docker (`Init`) | `tini` pasa a la imagen |
| `content/labs/_common/base.sh` | Excluye `hostname`, `hosts` y `resolv.conf`, que monta Docker | Se conserva la exclusión |
| `cortafuegos-dmz` | Resuelve `web` con el DNS de Docker (127.0.0.11) **por `lo`** para comprobar las reglas | Hay que reproducir ese DNS |
| `linux-service-hardening`, `auditoria-decalogo`, `superficie-hids-copias` | Ignoran 127.0.0.11 al listar puertos | Compatibles si el DNS usa esa dirección |
| `scripts/deploy-homelab.sh` | Envía imágenes, exige Docker 28 | Se adapta |
| `scripts/lib/test-stack.sh`, `tests/e2e/{02,03,11,12}` | Inspeccionan contenedores y redes | Se adaptan |
| `.github/workflows/ci.yml` | e2e con Docker | Necesita un ejecutor con KVM |
| Textos de 20+ `lab.json` y escenarios | «contenedor Docker», «red interna de Docker» | Se corrigen |

El frontend solo menciona Docker en textos y en el coloreado de órdenes: no cambia su código.

## Qué debe conservarse

- Una máquina por alumno, siempre nueva al iniciar o reiniciar.
- Identidad de sesión del agente, que caduca comprobaciones de máquinas que ya no existen.
- Consola, terminal interactiva, red de seguridad del cortafuegos y comprobaciones.
- Solo los guiones del propio laboratorio, de solo lectura.
- Límites: 256 MB, 0,5 CPU, 256 procesos, 1 GB de disco, 8 máquinas, 30 min sin uso, 4 h.
- Usuarios, progreso, puntuaciones y auditoría: están en PostgreSQL y **la migración no los toca**.
  No hay cambios de esquema.

## Riesgos de la arquitectura actual

| Riesgo | Detalle |
|:--|:--|
| Núcleo compartido (R1) | Un fallo del núcleo basta para salir del contenedor. Siete laboratorios tienen además capacidades de red, que abren `nf_tables` y sockets de paquetes |
| `docker.sock` (R2) | Quien tome `lab-manager` controla el equipo |
| La API está en todas las redes de laboratorio | Una API comprometida llega a todas las máquinas, y cada máquina ve un puerto de la API |
| Cuota de disco por sondeo | Reacciona después de que se haya escrito |

## Incompatibilidades y cómo se resuelven

Comprobado en la VM de pruebas o en el código de Kata 4.4.0:

| Hecho | Consecuencia |
|:--|:--|
| Los escapes críticos publicados en 2026 llegan por **virtiofs** (CVE-2026-47243, CVE-2026-44210), por **anotaciones** (CVE-2026-50540, GHSA-37rf-pj8c-g5g3) o por otros VMM (Dragonball, Firecracker, Cloud Hypervisor) | QEMU, sin sistema de ficheros compartido y sin anotaciones. Mínimo Kata 4.4.0 |
| Sin virtiofs no se pueden montar directorios | Raíz con discos EROFS y contenido en un disco de solo lectura |
| `rootless` solo lo admite bien `runtime-rs` | Se usa `runtime-rs`, el predeterminado desde Kata 4.0 |
| Los «direct volumes» se buscan en el directorio del usuario temporal cuando `rootless` está activo | El contenido entra como dispositivo loop de solo lectura |
| Kata deja en el anfitrión `memory.max` y `cpu.max` sin límite | Los aplica el gestor y los comprueba |
| El seccomp del invitado viene **desactivado** | Se activa |
| El núcleo invitado no trae AppArmor | AppArmor se aplica en el anfitrión, a QEMU |
| `containerd` de Docker es del sistema | Se usa **otra instancia** de containerd, con su propio socket y datos |

## Plan

1. `lab-runner`: servicio del anfitrión en Go con una interfaz de ejecución (`Runtime`) y el
   adaptador `KataContainerdRuntime`.
2. La API le habla por un socket Unix con token, y deja de estar en las redes de laboratorio.
3. Guiones `scripts/kata/` de comprobación, instalación y verificación.
4. Los 28 laboratorios, probados uno a uno con su solución.
5. Pruebas de seguridad desde fuera de la máquina.
6. Retirada de `lab-manager` **solo** si lo anterior pasa.
7. Despliegue: decisión del propietario.

### Por qué Go

El cliente oficial de containerd está en Go; desde Node habría que usar `ctr`, que sus autores
no consideran una interfaz estable, o mantener un cliente gRPC propio. Además produce un solo
binario: no hay que instalar Node en el anfitrión.

## Pruebas necesarias

Unidad e integración del backend, unidad del gestor, los 28 laboratorios de extremo a extremo,
interfaz, y la suite de aislamiento de [KATA_SECURITY_TESTS.md](../security/KATA_SECURITY_TESTS.md).
