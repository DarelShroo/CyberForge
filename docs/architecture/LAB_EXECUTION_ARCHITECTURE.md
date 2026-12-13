# Arquitectura de ejecución de laboratorios

Cada alumno trabaja en **su propia microVM**: un contenedor OCI dentro de una máquina virtual
ligera con su propio núcleo. Docker solo ejecuta la plataforma.

```
 navegador ─► api (Docker, sin root)
               │  socket Unix + token        /run/cyberforge/api/runner.sock
               ▼
        cyberforge-lab-runner (systemd)      comprueba dueño, cuotas y política
               │  gRPC                       /run/cyberforge/containerd/containerd.sock
               ▼
        cyberforge-containerd                instancia propia, no la de Docker
               ▼
        shim de Kata ─► QEMU/KVM             un usuario sin privilegios por máquina
                          └─ núcleo invitado ─► contenedor ─► agente (7070) ─► shell del alumno
```

## Componentes

| Pieza | Dónde | Qué hace |
|:--|:--|:--|
| `api` | Docker | Identidad, sesión, permisos, progreso. No tiene red con los laboratorios |
| `lab-runner` | Servicio del equipo, en Go | Único que habla con containerd. Decide **todo** lo que define una máquina |
| containerd 2.3.8 | Servicio propio | Imágenes, discos y tareas. Sin CRI y sin shim de runc |
| Kata 4.4.0 (`runtime-rs`) | `/opt/kata` | Arranca una microVM por laboratorio |
| QEMU | `qemu-system-x86_64-no-shared-fs` | Versión sin ningún sistema de ficheros compartido |
| CNI 1.10.0 | `/opt/cyberforge/cni` | `bridge`, `static` y `bandwidth`, dentro del espacio de red de cada máquina |

El código está en `lab-runner/`: `internal/lab` es independiente del motor (interfaz `Runtime`,
propiedad, cuotas, ciclo de vida y API); `internal/kata` es el adaptador (el `KataContainerdRuntime`
del plan: en Go, `kata.Runtime`). Cambiar de motor es escribir otro adaptador.

## Flujo: «Iniciar laboratorio»

1. `api` identifica al alumno por la cookie y comprueba CSRF, permiso y límite de peticiones.
2. Llama a `POST /v1/labs` con **dos datos**: la clave del alumno, derivada en el servidor, y el
   laboratorio. Cualquier otro campo se rechaza con 400.
3. `lab-runner` toma el turno de ese alumno, destruye su máquina anterior y reserva plaza de forma
   atómica: si no hay sitio o memoria, responde 503.
4. Crea el contenedor con la política de ese laboratorio y la red en dos espacios nuevos.
5. Arranca la microVM. **Antes** de ejecutar nada del laboratorio comprueba desde fuera qué proceso
   es, con qué usuario, capacidades, seccomp y AppArmor, y aplica los límites. Si algo no cuadra,
   la destruye. No hay alternativa con otro runtime.
6. `api` pide al agente, a través de `lab-runner`, que prepare el escenario.

Las órdenes del alumno siguen el mismo camino: `lab-runner` solo reenvía una lista cerrada de rutas
del agente, y solo a la máquina de su dueño.

## API interna

`Authorization: Bearer <CYBERFORGE_LAB_MANAGER_TOKEN>` y, salvo al crear, `X-Lab-Owner`.

| Método | Ruta | Operación |
|:--|:--|:--|
| POST | `/v1/labs` | Crear (idempotente con `requestId`) |
| GET | `/v1/labs` | Listar |
| GET | `/v1/labs/{id}` | Inspeccionar |
| POST | `/v1/labs/{id}/start`, `/stop`, `/restart`, `/touch` | Ciclo de vida |
| GET | `/v1/labs/{id}/logs` | Últimos 64 KB de la salida |
| DELETE | `/v1/labs/{id}` | Destruir (idempotente) |
| * | `/v1/labs/{id}/agent/…` | Agente de la máquina |

La máquina de otro alumno responde igual que una que no existe: 404.

## Red

```
 cf-lab-… : microVM, eth0 10.213.N.2 ══ cable ══ cfgw-lab-… : 10.213.N.1 + nftables
```

Son dos espacios de red por máquina, y **ninguno es el del equipo**. No hay interfaz, ruta ni NAT
hacia el equipo, Internet u otra máquina. El segundo tiene además un cortafuegos que descarta todo
lo que inicie la máquina; `lab-runner` entra en él para hablar con el agente. IPv6, desactivado.

`127.0.0.11` es un DNS mínimo del propio agente: solo conoce el nombre `web`, que
`cortafuegos-dmz` usa para comprobar las reglas de la interfaz `lo`.

## Discos

- **Raíz**: la imagen, en EROFS de solo lectura, más un disco de escritura de 1 GB **de tamaño fijo**.
- **`/labs`**: un disco de solo lectura con los guiones de ese laboratorio y `_common`.
- Ningún directorio del equipo entra en la máquina.

## Recursos por máquina

| Recurso | Dentro | En el equipo |
|:--|:--|:--|
| Memoria | 256 MB (cgroup del contenedor) | 640 MB como máximo, sin swap: añade el núcleo invitado (128) y QEMU (256) |
| CPU | 1 vCPU | 0,5 CPU |
| Procesos | 256 | 256 hilos |
| Disco | 1 GB | 50 MB/s y 2.000 operaciones/s |
| Red | 20 Mbit/s | Solo hasta el extremo de `lab-runner` |
| Vida | 30 min sin uso, 4 h en total | |

En total: 8 máquinas a la vez (`CYBERFORGE_LAB_MAX_ACTIVE`), una por alumno, y ninguna si el
equipo no tiene memoria disponible para otra.

## Permisos

- **Capacidades del alumno**: 10 comunes. `NET_ADMIN` y `NET_RAW`, solo en los 7 laboratorios de
  `lab-runner/internal/lab/policy.go`. Está en el código y no en `content/`: quien edita contenido
  no concede privilegios.
- **Socket de containerd**: solo root. **Socket de `lab-runner`**: root y el grupo
  `cyberforge-runner` (7071), que solo tiene el proceso de `api`.

## Qué pasa si se cae algo

| Cae | Efecto | Recuperación |
|:--|:--|:--|
| `api` o toda la plataforma | Las máquinas siguen | Al volver, cada alumno encuentra la suya |
| `lab-runner` | La consola deja de responder | systemd lo levanta en 2 s y recupera las máquinas vivas |
| containerd | Las máquinas siguen | Ídem |
| Una microVM | El alumno debe iniciar otra | El gestor limpia sus restos en un minuto |
| `lab-runner` no vuelve | Las máquinas cumplen sus 4 h | `cyberforge-lab-sweep.timer` las destruye |
| El equipo se reinicia | Se pierden las máquinas, no el progreso | Se limpian los restos al arrancar |

El progreso, las cuentas y la auditoría están en PostgreSQL: ninguna de estas caídas los afecta.
