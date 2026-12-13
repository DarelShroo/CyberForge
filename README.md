# CyberForge

Plataforma web educativa y práctica para el **Curso de especialización en
Ciberseguridad en Entornos de las Tecnologías de la Información**.

CyberForge reúne en una sola aplicación web la teoría, los ejercicios, las
evaluaciones y los **laboratorios interactivos** del curso. Los laboratorios no
son simulaciones: el alumno ejecuta órdenes reales sobre un servidor Linux
aislado en un contenedor, y la plataforma **verifica automáticamente el estado
real del sistema** para evaluar su trabajo.

Sigue la misma filosofía que los proyectos hermanos *NestEducativo* y
*Hadoop-Educativo*: un `docker compose up`, un navegador y a aprender.

## Estado del contenido

CyberForge incluye las **seis asignaturas** del curso, organizadas en sus
unidades (con resultados de aprendizaje y fuentes). El estado detallado está en
[`docs/curso/REGISTRO.md`](docs/curso/REGISTRO.md). Contenido disponible:

| Asignatura | Temas (unidad) | Laboratorios |
|:--|:--|:--|
| Bastionado de redes y sistemas | BRS01 (3 temas), BRS02 (2), BRS03, BRS04, BRS05, BRS06, BRS09 | *Bastionado de srv-intranet-01*, *Autenticación fuerte en SSH*, *Credenciales: CA interna y RADIUS*, *Cortafuegos del servidor web de la DMZ*, *Integridad, permisos y copias en una gestoría* |
| Puesta en producción segura | PPS02: *Gestión de vulnerabilidades* | *Priorización de vulnerabilidades con SBOM, CVSS, EPSS y KEV* |
| Hacking ético | HE01: *Equipos de seguridad, marco legal y reglas de compromiso* | — |
| Análisis forense informático | En preparación | — |
| Incidentes de ciberseguridad | IC01: *Ingeniería social y malware* · IC05: *Anatomía de un ataque y respuesta a incidentes* | — |
| Normativa de ciberseguridad | En preparación | — |

Los temas de los apuntes de clase del 2026-12-10 (fundamentos, arquitectura de
defensas, riesgo y resiliencia, roles y marco legal, ingeniería social y
malware, respuesta a incidentes y gestión de vulnerabilidades) se citan con su
fuente en [`docs/curso/classes/`](docs/curso/classes/), junto con su matriz de
cobertura.

Las unidades y asignaturas sin temas lo indican claramente en la interfaz
(«En preparación») y no cuentan para el progreso; no hay contenido de relleno.
Añadir temas no requiere tocar código (ver más abajo).

## Tecnologías

| Capa | Tecnología |
|:--|:--|
| API y worker | Node.js 24, NestJS 12, TypeScript estricto |
| Datos | PostgreSQL 18 con Prisma 7 |
| Colas y límites | Redis 8 y BullMQ |
| Interfaz | Vue 3 + TypeScript + Vite, Tailwind CSS 4, componentes propios sobre Reka UI, iconos Lucide, Motion for Vue, VueUse, xterm.js |
| Contenido | JSON + Markdown en `content/`, publicado en PostgreSQL |
| Entorno de laboratorio | Debian 12 slim + OpenSSH + agente HTTP en Python (solo biblioteca estándar) |
| Ejecución de laboratorios | Kata Containers 4.4 (QEMU/KVM) con containerd; gestor propio en Go |
| Orquestación | Docker Compose para la plataforma; systemd para los laboratorios |

La interfaz se compila al construir la imagen y la sirve la propia API. Las
fuentes (IBM Plex Sans y JetBrains Mono) y xterm.js van empaquetadas: la
aplicación no depende de ninguna CDN y funciona con una CSP estricta (sin
estilos ni scripts en línea).

## Arquitectura

```
 Navegador ──► (proxy inverso) ──► api ──┬─ red «data» ──► postgres, redis ◄── worker ──► correo
                                         └─ socket Unix ─► lab-runner ─► Kata ─► una microVM por alumno
```

| Servicio | Función |
|:--|:--|
| `api` | API REST (`/api/v1`) e interfaz. Es el único publicado |
| `worker` | Correo, publicación del contenido y limpieza |
| `migrate` | En cada arranque: esquema, permisos y contenido. Termina solo |
| `postgres`, `redis` | Datos, y colas y límites. En una red interna, sin puertos publicados |
| `lab-runner` | Fuera de Docker, como servicio del equipo. Crea y destruye las microVM; no escucha en la red, exige un token y solo acepta una clave y el nombre de un laboratorio existente |
| `lab` | Solo la plantilla: Compose construye la imagen pero no la arranca |
| `tools` | Administración, a petición |

Documentación:

| Tema | Documento |
|:--|:--|
| Arquitectura y decisiones | [TARGET_ARCHITECTURE](docs/architecture/TARGET_ARCHITECTURE.md) |
| Auditoría de la versión anterior y paso a esta | [AUDIT](docs/architecture/AUDIT.md), [MIGRATION_PLAN](docs/architecture/MIGRATION_PLAN.md), [JSON_TO_POSTGRESQL](docs/migration/JSON_TO_POSTGRESQL.md) |
| Seguridad | [SECURITY](docs/security/SECURITY.md), [THREAT_MODEL](docs/security/THREAT_MODEL.md) |
| Despliegue, copias y supervisión | [PRODUCTION_DEPLOYMENT](docs/deployment/PRODUCTION_DEPLOYMENT.md) |
| API | [CHANGES](docs/api/CHANGES.md) y Swagger en desarrollo |
| Laboratorios: ejecución, seguridad y operación | [LAB_EXECUTION_ARCHITECTURE](docs/architecture/LAB_EXECUTION_ARCHITECTURE.md), [KATA_SECURITY_MODEL](docs/security/KATA_SECURITY_MODEL.md), [KATA_OPERATIONS](docs/operations/KATA_OPERATIONS.md) |
| De Docker a Kata | [DOCKER_TO_KATA_MIGRATION](docs/migration/DOCKER_TO_KATA_MIGRATION.md), [LAB_COMPATIBILITY_MATRIX](docs/migration/LAB_COMPATIBILITY_MATRIX.md) |
| Desarrollo del backend | [backend/README](backend/README.md) |

### Máquinas de laboratorio aisladas y únicas

- Cada cuenta tiene **su propia máquina**. Al pulsar *Iniciar* o *Reiniciar* se crea una microVM
  **nueva** desde la imagen, con su núcleo y su red: nada de lo que cambia un
  alumno lo ve otro, y una máquina no alcanza a las demás.
- Una cuenta tiene como mucho una máquina; iniciar otro laboratorio la
  sustituye.
- **Limpieza**: una máquina se destruye (con su red) tras
  `CYBERFORGE_LAB_IDLE_MINUTES` sin uso (30), al cumplir
  `CYBERFORGE_LAB_MAX_HOURS` (4) y al reiniciar el progreso de ese laboratorio.
  No depende de la plataforma: sobrevive a `docker compose down`. Como máximo hay `CYBERFORGE_LAB_MAX_ACTIVE` (8) a la vez.
- El progreso de un laboratorio refleja la última máquina en la que se comprobó.

### Seguridad del entorno

- Las órdenes del alumno se ejecutan **dentro de su máquina de laboratorio**,
  nunca en el host. Ningún contenedor tiene acceso al motor que las ejecuta, y no
  hay alternativa con Docker: sin Kata no hay laboratorios.
- Cada máquina funciona solo con las capacidades que necesita un sistema Linux
  normal, con `no-new-privileges`, y con límites de
  memoria (256 MB), CPU (0,5) y procesos (256).
- Cada orden tiene un límite de 15 s y de 1000 caracteres, y la salida se recorta
  a 64 KB. Los identificadores de laboratorios y actividades se validan para
  impedir recorridos de rutas.
- Las respuestas de ejercicios y evaluaciones **nunca se envían al navegador**:
  se corrigen en el servidor.
- La API envía cabeceras de seguridad estrictas (CSP `self`, `nosniff`,
  `frame-ancestors 'none'`…).
- La red de cada máquina no está conectada a nada: ni al equipo, ni a Internet, ni
  a otra máquina, ni a la API.

> El alumno es `root` dentro de su máquina, así que podría manipularla
> deliberadamente. Es un riesgo aceptado: la máquina es desechable, solo es
> suya, se recrea al iniciar el laboratorio y no da acceso al host ni a la
> plataforma.

## Requisitos

| Requisito | Detalle |
|:--|:--|
| Docker Engine | Probado con 29.x, para la plataforma. |
| Docker Compose | Plugin v2 (`docker compose`, con espacio). Probado con v5.8. El antiguo `docker-compose` v1 no sirve. |
| Laboratorios | Debian 13 x86_64 con `/dev/kvm` y el [motor de Kata](docs/migration/DOCKER_TO_KATA_MIGRATION.md#desplegar). Sin él, todo lo demás funciona y la página lo indica. |
| Disco | Unos 10 GB para imágenes y motor, y 1 GB por laboratorio abierto. |
| Memoria | 4 GB para la plataforma y unos 400 MB por laboratorio abierto. |
| Puerto | `8080` libre en `127.0.0.1` (configurable, ver *Configuración*). |
| Red | Solo para la primera construcción (descarga de imágenes base y paquetes). Después funciona sin Internet. |
| Navegador | Cualquier navegador actual. |

Node.js 24 solo hace falta para ejecutar las pruebas o desarrollar.

## Instalación y ejecución

Todos los comandos se ejecutan en la carpeta del proyecto (donde está
`docker-compose.yml`).

### Construir e iniciar

```bash
cd CyberForge
scripts/init-env.sh                   # una vez: genera los secretos en .env
docker build -o lab-runner/dist lab-runner && docker compose build lab
sudo scripts/kata/install-runtime.sh --env-file .env --start   # una vez: laboratorios
sudo scripts/kata/load-image.sh && sudo scripts/kata/verify-runtime.sh
docker compose up -d --build --wait
```

La primera vez tarda unos minutos. Solo hace falta `--build` cuando cambia el
código, los `Dockerfile` o las dependencias. Los cambios de `content/` se publican
solos en medio minuto. Conserva `.env`: sin él no se puede entrar en la base de datos.

**¿Vienes de la versión con SQLite o JSON?** Sigue antes el
[plan de migración](docs/architecture/MIGRATION_PLAN.md#paso-de-una-instancia-existente).

Para crear el primer administrador (no hay credenciales por defecto):

```bash
docker compose run --rm tools node dist/cli.js admin:create nombre
```

### Acceso web

**http://127.0.0.1:8080**

Docker publica la aplicación únicamente en la interfaz IPv4 local `127.0.0.1`.
`http://localhost:8080` funciona cuando `localhost` resuelve a `127.0.0.1` (lo
habitual), pero no en sistemas donde resuelve primero a IPv6 (`::1`). Usa
`127.0.0.1` para ir sobre seguro.

Para abrirla a más gente hace falta HTTPS: consulta el
[despliegue en una VM](docs/deployment/PRODUCTION_DEPLOYMENT.md).

### Comprobar el estado

```bash
docker compose ps
```

Debe mostrar `api`, `worker`, `postgres` y `redis` como `healthy`, y
solo `api` con un puerto publicado. `migrate` no aparece porque ya ha terminado.

Las máquinas de laboratorio no son contenedores de Docker: `systemctl status
cyberforge-lab-runner` y [KATA_OPERATIONS](docs/operations/KATA_OPERATIONS.md).

### Registros

```bash
docker compose logs -f api          # peticiones, en JSON (Ctrl+C para salir)
docker compose logs -f worker       # colas y publicación de contenido
journalctl -u cyberforge-lab-runner -f  # creación y limpieza de máquinas
docker compose logs migrate         # última migración
```

### Parar, reiniciar y volver a arrancar

| Acción | Comando | Progreso |
|:--|:--|:--|
| Reiniciar los servicios | `docker compose restart` | Se conserva |
| Parar sin eliminar | `docker compose stop` / `docker compose start` | Se conserva |
| Parar y eliminar contenedores y redes | `docker compose down` | Se conserva (queda en el volumen) |
| Volver a arrancar tras `down` | `docker compose up -d` | Se conserva |
| Eliminar también los volúmenes | `docker compose down -v` | **Se borra todo**, también los datos de la versión anterior |

Las máquinas de laboratorio abiertas sobreviven a todo lo anterior. Si una se destruye,
la página pedirá prepararla de nuevo y sus comprobaciones dejan de contar; el historial
de evaluaciones y los laboratorios completados se conservan.

### Persistencia de datos

Cuentas, sesiones y progreso viven en PostgreSQL (volumen
`cyberforge_postgres-data`). El contenido se redacta en `content/` y se publica en
las mismas tablas. El volumen `cyberforge_cyberforge-data` guarda los datos de la
versión anterior y solo se lee.

```bash
scripts/backup.sh                                       # copia en caliente, verificada
scripts/restore.sh .backup/postgres/cyberforge-….dump   # la restaura (pide confirmación)
```

Detalles, copias periódicas y restauración:
[despliegue](docs/deployment/PRODUCTION_DEPLOYMENT.md#copias-de-seguridad).

### Reiniciar laboratorios y progreso

| Qué quieres hacer | Cómo | Efecto |
|:--|:--|:--|
| Volver al estado inicial de un laboratorio | Botón **Reiniciar laboratorio** en su página | Se crea una máquina nueva desde la imagen; se conserva el historial de evaluaciones |
| Destruir todas las máquinas de laboratorio | [KATA_OPERATIONS](docs/operations/KATA_OPERATIONS.md#tareas-habituales) | Cada alumno vuelve a iniciar la suya |
| Borrar el progreso de un laboratorio | **Progreso → Reiniciar el progreso → Un laboratorio** | Borra su historial y destruye tu máquina de ese laboratorio |
| Borrar el progreso de una asignatura | **Progreso → Reiniciar el progreso → Una asignatura** | Borra visitas, teoría, ejercicios, evaluaciones y laboratorios de esa asignatura |
| Borrar todo el progreso | **Progreso → Reiniciar el progreso → Todo** | Perfil a 0 %; contenido, configuración y favoritos de la biblioteca intactos |
| Quitar un favorito | Estrella del concepto en la **Biblioteca** | Los favoritos son marcadores, no progreso: ningún reinicio los borra |

Todas las opciones de **Progreso** piden confirmación, explican qué se pierde
y borran los datos guardados en el servidor (no solo lo que muestra la
pantalla). También existe la API equivalente:
`POST /api/v1/progress/reset` con `{"scope":"lab"|"subject"|"all","id":"…"}`.

### Configuración

Variables en `.env`, junto a `docker-compose.yml`. Todas están explicadas en
[`deploy/env.example`](deploy/env.example). Las más habituales:

| Variable | Por defecto | Descripción |
|:--|:--|:--|
| `CYBERFORGE_PORT` | `8080` | Puerto del equipo en el que se publica |
| `CYBERFORGE_BIND` | `127.0.0.1` | Interfaz donde se publica. Detrás de un proxy, la dirección privada de la VM |
| `CYBERFORGE_PUBLIC_URL` | `http://127.0.0.1:<puerto>` | Dirección exacta del navegador. Fuera del propio equipo, `https://` |
| `CYBERFORGE_TRUST_PROXY` | vacío | IP del proxy inverso |
| `CYBERFORGE_REGISTRATION` | `open` | `closed` para que nadie más se registre |

Ejemplo: `CYBERFORGE_PORT=9090 docker compose up -d` → http://127.0.0.1:9090

## Uso

| Sección | Qué contiene |
|:--|:--|
| **Inicio** | Presentación, resumen de progreso, asignaturas y acceso a *Continuar aprendiendo* |
| **Asignaturas** | Las seis asignaturas, con objetivos, competencias, temas y su estado |
| **Tema** | Pestañas separadas: **Teoría** (por secciones), **Ejercicios** (corrección inmediata y pistas), **Evaluación** (nota final) y **Laboratorio** |
| **Laboratorios** | Escenario, requisitos del entorno, actividades, consola, comprobaciones, pendientes y resultados |
| **Biblioteca** | Enciclopedia técnica del curso: buscador (sigla, nombre, definición o etiqueta; sin importar tildes), 15 categorías, fichas con definición, explicación práctica, importancia, conceptos relacionados y enlaces a la sección exacta del tema, favoritos y últimas incorporaciones. Tecla <kbd>/</kbd> para buscar |
| **Progreso** | Estado de asignaturas, temas y laboratorios, resultados, cálculo explicado y reinicio |

## Progreso: qué cuenta y cómo se calcula

Cada alumno tiene su **perfil** (cuenta local con usuario y contraseña): el
progreso pertenece a ese perfil y se guarda en el servidor, en PostgreSQL. Solo
cuentan acciones reales; un perfil nuevo empieza en 0 %.

| Elemento | No iniciado | En progreso | Completado |
|:--|:--|:--|:--|
| Tema | Ninguna acción (abrirlo solo registra la visita) | Al menos una sección leída, un ejercicio intentado, una evaluación entregada o su laboratorio iniciado | Todos sus bloques al 100 % |
| Laboratorio | No iniciado | Iniciado | Una evaluación final superó **todas** las comprobaciones a la vez |
| Asignatura | Ningún tema iniciado | Algún tema iniciado | Todos sus temas completados |

- **Porcentaje de un tema**: media, con el mismo peso, de sus bloques
  obligatorios: *Teoría* (secciones marcadas como leídas / secciones),
  *Ejercicios* (resueltos correctamente / ejercicios), *Evaluación* (superada
  = 100 %) y *Laboratorio* (completado = 100 %; si no, comprobaciones
  verificadas en la sesión actual / actividades).
- **Porcentaje de una asignatura**: media de sus temas publicados. Una
  asignatura sin temas aparece como *Sin contenido disponible*, no tiene
  porcentaje y nunca cuenta como completada.
- **Progreso global**: media de las asignaturas con contenido publicado.
- Las comprobaciones de laboratorio pertenecen a una **sesión** del entorno.
  Si el entorno se reinicia o se recrea, dejan de contar; completar el
  laboratorio, una vez conseguido, no se pierde.

## Cómo funcionan los laboratorios

1. **Iniciar.** El agente del contenedor `lab` ejecuta `runtime/setup.sh`, que
   deja el servidor en un **estado inicial reproducible** (por ejemplo, SSH
   inseguro, cuentas peligrosas y un servicio expuesto). El script es
   idempotente: reiniciar siempre devuelve el mismo estado.
2. **Trabajar.** La consola de la página ejecuta órdenes reales como `root` en
   el contenedor. Cada orden es independiente y no interactiva (`bash -c`), así
   que se editan ficheros con `sed`, `awk` o redirecciones.
3. **Comprobar.** Cada actividad tiene un script `runtime/checks/<id>.sh` que
   inspecciona el **estado real** del sistema (`sshd -T`, `ss`, `stat`,
   `/etc/passwd`…). Si termina con código 0, la actividad está superada; la
   última línea de su salida es el mensaje que ve el alumno. Las comprobaciones
   también penalizan los atajos: si SSH deja de escuchar o su configuración no
   es válida, la actividad no se supera.
4. **Finalizar y evaluar.** Se vuelven a ejecutar todas las comprobaciones
   sobre el estado actual y se registra el intento. Todas las actividades son
   obligatorias: el laboratorio se completa solo si **todas** se superan a la vez.
5. **Reiniciar.** Vuelve a ejecutar `setup.sh`, que termina cualquier proceso
   de intentos anteriores y restaura cuentas, configuración SSH, servicios y
   ficheros. Cada preparación abre una **sesión** nueva del entorno: las
   comprobaciones anteriores dejan de contar.

Las comprobaciones verifican el estado real y no solo el fichero de
configuración. Por ejemplo, para SSH exigen que la configuración sea válida
(`sshd -t`), que el valor efectivo sea el correcto (`sshd -T`), que el `sshd`
en marcha la haya **recargado** y que siga accesible desde la red (no solo en
`127.0.0.1`). Mover un servicio a otro puerto o parar SSH no supera nada.

### Laboratorio incluido: *Bastionado de srv-intranet-01*

Un servidor heredado cuyo único cometido es ofrecer SSH. El alumno debe:

1. detener un servidor HTTP olvidado que publica copias de seguridad;
2. prohibir el acceso SSH de `root`;
3. endurecer la autenticación SSH (contraseñas vacías, `MaxAuthTries`, X11);
4. eliminar una cuenta con UID 0 encubierta;
5. bloquear una cuenta sin contraseña;
6. corregir los permisos de `/etc/shadow`.

Todo ello sin dejar SSH fuera de servicio.

**Entorno declarado** (contrastado con el contenedor real): Debian 12.x
(bookworm), OpenSSH 9.2, Python 3.11, iproute2 6.1, procps y las utilidades de
cuentas de Debian. No hay systemd ni editores interactivos; la consola ejecuta
cada orden por separado con un límite de 15 s. En la página del laboratorio se
indican también la red, los recursos y los elementos de la plataforma que
aparecen al inventariar (el agente en el puerto 7070 y el DNS interno
`127.0.0.11`).

## Estructura del proyecto

```
CyberForge/
├── docker-compose.yml        # pila completa (.dev: desarrollo; .metrics: publica las métricas)
├── Dockerfile                # imágenes de la API/worker y de las herramientas
├── deploy/env.example        # plantilla de configuración
├── backend/                  # API, worker y CLI (NestJS)
│   ├── prisma/               # esquema y migraciones
│   ├── src/                  # un directorio por dominio
│   └── test/                 # unitarias e integración (Jest, Supertest, Testcontainers)
├── lab-runner/               # gestor de máquinas de laboratorio (Go): política, Kata y servicios
├── web/                      # interfaz Vue 3 + TypeScript (Vite); se compila en web/dist
│   └── src/
│       ├── api/              # cliente tipado de la API (types.ts, client.ts)
│       ├── components/ui/    # sistema de diseño: Button, Badge, Tabs, diálogos, toasts…
│       ├── components/shell/ # barra lateral, barra superior, menú móvil, paleta Ctrl+K
│       ├── components/{topic,lab,library}/  # piezas de cada área
│       ├── views/            # una vista por ruta (router.ts, rutas con #/)
│       ├── lib/              # buscador de conceptos, terminal, bloques de código, utilidades
│       └── styles/           # tokens de diseño (main.css) y estilos de lectura (prose.css)
├── lab-env/                  # imagen del entorno de prácticas
│   ├── Dockerfile
│   └── agent.py              # agente HTTP: reset (sesiones), exec, checks
├── content/                  # TODO el contenido educativo
│   ├── subjects/<asignatura>/subject.json
│   │   └── topics/<tema>/topic.json + *.md
│   ├── labs/<laboratorio>/lab.json, scenario.md, conclusion.md
│   │   └── runtime/setup.sh, checks/*.sh, files/
│   └── concepts/             # biblioteca de conceptos (fuente única de la terminología)
│       ├── library.json      # título, fuentes, niveles
│       └── <categoría>.json  # una categoría por fichero, con sus conceptos
├── scripts/                  # init-env, dev, backup, restore, test-e2e, test-ui y kata/ (motor de laboratorios)
├── docs/                     # arquitectura, seguridad, despliegue, migración y curso
├── playwright.config.ts
└── tests/                    # e2e de la API con laboratorios reales (node --test) y tests/playwright/ (interfaz)
```

El contenido está separado del código. `./content` se monta en modo solo lectura
y el worker publica los cambios: **se ven en medio minuto, sin reconstruir nada**.
Si un fichero tiene un error, se sigue sirviendo la versión anterior y el motivo
aparece en `docker compose logs worker`. Para comprobarlo antes:
`docker compose run --rm tools node dist/cli.js content:validate`.

## Cómo añadir un tema

1. Crea el directorio
   `content/subjects/<asignatura>/topics/<id-del-tema>/`. El identificador usa
   minúsculas, números y guiones (`^[a-z0-9][a-z0-9-]*$`).
2. Escribe una sección en Markdown por fichero (`01-introduccion.md`, …).
3. Crea `topic.json`:

```json
{
  "order": 2,
  "title": "Título del tema",
  "level": "Inicial",
  "estimatedMinutes": 90,
  "summary": "Resumen de una o dos frases.",
  "objectives": ["Objetivo 1", "Objetivo 2"],
  "sections": [
    { "id": "introduccion", "title": "Introducción", "file": "01-introduccion.md" }
  ],
  "exercises": [
    { "id": "ej-1", "type": "choice", "prompt": "Pregunta…", "options": ["A", "B"], "answer": 1,
      "hint": "Pista opcional", "explanation": "Se muestra al acertar" }
  ],
  "assessment": {
    "passScore": 80,
    "questions": [
      { "id": "q-1", "type": "input", "prompt": "¿Qué orden…?", "answer": { "patterns": ["sshd -t"] },
        "explanation": "…" }
    ]
  },
  "labs": []
}
```

Tipos de pregunta:

| `type` | `answer` | Corrección |
|:--|:--|:--|
| `choice` | índice de la opción correcta | Exacta |
| `multi` | lista de índices correctos | Conjunto exacto, sin importar el orden |
| `input` | `{ "patterns": ["regex", …] }` | Expresión regular anclada, sin distinguir mayúsculas y con espacios normalizados |

4. Ejecuta `npm test`: valida el catálogo (referencias, índices, ficheros) y
   comprueba que no se filtran respuestas al navegador.
5. Recarga la página. El tema aparece en su asignatura.

Para **añadir una asignatura** basta con crear
`content/subjects/<id>/subject.json` (campos `order`, `title`, `icon`,
`description`, `objectives` y `competencies`). Iconos disponibles: `shield`,
`rocket`, `target`, `search`, `alert` y `scale`.

## Cómo añadir un concepto a la biblioteca

La biblioteca (`content/concepts/`) es la **fuente única** de la terminología:
los temas no repiten definiciones, enlazan a las fichas, y cada tema muestra
automáticamente «Conceptos de esta sección» a partir de la biblioteca. Como el
resto del contenido, los cambios se ven al recargar la página.

1. Elige la categoría (`content/concepts/<categoría>.json`) y añade el
   concepto a su lista `concepts`, en el lugar que tenga sentido didáctico:

   ```json
   {
     "id": "rpo",
     "name": "Recovery Point Objective",
     "acronym": "RPO",
     "aliases": ["objetivo de punto de recuperación"],
     "level": "Inicial",
     "definition": "Pérdida de datos máxima admisible, medida en tiempo desde la última copia válida.",
     "explanation": "Qué es en la práctica, con un ejemplo (opcional).",
     "importance": "Por qué importa en ciberseguridad (opcional).",
     "related": ["rto", "copia-de-seguridad"],
     "tags": ["copias", "continuidad"],
     "origin": ["1.8"],
     "topics": ["network-system-hardening/risk-resilience#backups"],
     "added": "2027-01-15",
     "featured": false
   }
   ```

   | Campo | Regla |
   |:--|:--|
   | `id` | Estable (no se cambia: lo usan enlaces y favoritos); minúsculas, números y guiones |
   | `name` / `acronym` | Si hay sigla, `name` es su desarrollo completo |
   | `aliases` | Otras formas de buscarlo (sinónimos, términos en inglés). Un alias no puede identificar a otro concepto |
   | `definition` | Una o dos frases, sin repetir el nombre (máx. 320 caracteres) |
   | `explanation`, `importance` | Opcionales; admiten `` `código` `` y `**negrita**` (máx. 900 y 400) |
   | `level` | `Inicial`, `Intermedio` o `Avanzado` (lista en `library.json`) |
   | `related` | Ids de conceptos con relación real; la relación se muestra en ambos sentidos |
   | `origin` + `source` | Procedencia: apartados de la fuente (`source` por defecto: `defaultSource` de `library.json`). Una fuente nueva se declara en `sources` |
   | `topics` | `asignatura/tema#sección` donde se estudia (la sección es opcional) |
   | `added` | Fecha de incorporación (por defecto, `initialRelease`); alimenta «Últimas incorporaciones» |

2. Desde un tema, enlaza la ficha con `[RPO](#/biblioteca/conceptos/rpo)`.
3. Para una **categoría nueva**, crea `content/concepts/<id>.json` con
   `order`, `title`, `description`, `icon` y `concepts`. No hay que tocar código.
4. `npm test` comprueba ids únicos, etiquetas sin ambigüedad, relaciones y
   temas existentes, límites de longitud, procedencia y enlaces internos.

**Regla de procedencia**: solo entran conceptos que aparecen en el material
impartido; nada de temarios externos.

## Cómo añadir un laboratorio

1. Crea `content/labs/<id-del-lab>/` con esta estructura:

```
<id-del-lab>/
├── lab.json
├── scenario.md          # contexto e instrucciones generales
├── conclusion.md        # se muestra al superar el laboratorio
└── runtime/
    ├── setup.sh         # deja el estado inicial (ejecutable, idempotente)
    ├── checks/
    │   ├── _lib.sh      # funciones comunes (opcional; "_" impide invocarlo)
    │   └── <check>.sh   # una comprobación por actividad (ejecutable)
    └── files/           # ficheros que copia setup.sh
```

2. Define `lab.json`:

```json
{
  "title": "Título",
  "summary": "Resumen",
  "level": "Inicial",
  "estimatedMinutes": 45,
  "subjectId": "network-system-hardening",
  "topicId": "linux-service-hardening",
  "scenarioFile": "scenario.md",
  "conclusionFile": "conclusion.md",
  "environment": {
    "hostname": "srv-01",
    "os": "Debian GNU/Linux 12 (bookworm), máquina de laboratorio aislada",
    "user": "root (dentro del contenedor)",
    "software": ["OpenSSH 9.2", "…"],
    "notAvailable": "systemd, editores interactivos, Internet",
    "network": "Red interna sin salida a Internet",
    "resources": "256 MB de RAM, 0,5 CPU",
    "platform": "Elementos de la plataforma visibles en el entorno"
  },
  "suggestedCommands": [{ "label": "Servicios", "command": "ss -tlnp" }],
  "activities": [
    { "id": "mi-actividad", "check": "mi-check", "title": "…", "description": "Markdown…",
      "hints": ["…"], "suggestedCommands": ["…"] }
  ]
}
```

3. Escribe `setup.sh`: debe dejar **siempre** el mismo estado inicial, aunque se
   ejecute sobre un estado modificado (detén procesos, restaura ficheros y
   recrea cuentas). Tiene 60 s como máximo.
4. Escribe cada `checks/<check>.sh`: termina con `exit 0` si se supera y con
   otro código si no. La **última línea** de la salida es el mensaje para el
   alumno; las anteriores se muestran como detalle. Comprueba también que no se
   ha roto la disponibilidad del servicio.
5. Hazlos ejecutables (`chmod +x runtime/setup.sh runtime/checks/*.sh`), añade
   el id del laboratorio al campo `labs` del `topic.json` y ejecuta `npm run test:unit --prefix backend`.

Si el laboratorio necesita paquetes que la imagen base no trae, añádelos en
`lab-env/Dockerfile` y reconstruye con `docker compose up -d --build`
(las máquinas nuevas usarán la imagen nueva). Cada cuenta tiene una máquina
con un laboratorio cada vez: al iniciar otro, la anterior se destruye.

## Pruebas

```bash
# Backend (en backend/): necesita Docker para las de integración
npm ci && npm run build
npm run test:unit                 # corrección, contenido, configuración y reglas de progreso
npm run test:integration          # API, worker, seguridad y migración con PostgreSQL y Redis reales
npm run lint && npm run typecheck

# Interfaz (en la raíz)
npm ci
npm test                          # qué órdenes abren la terminal interactiva
npm run typecheck && npm run lint && npm run build

# Pila completa, aislada
scripts/kata/test-vm.sh up && scripts/kata/test-vm.sh test   # API y laboratorios reales, en una VM desechable
npx playwright install chromium   # una vez
npm run test:ui                   # interfaz con Playwright (en un equipo con el motor)
```

GitHub Actions ejecuta en cada cambio lo que no necesita laboratorios (esos piden KVM y un
ejecutor propio), y no despliega nada.

`npm run test:e2e` (`scripts/test-e2e.sh`) levanta una **copia aislada** de la
aplicación (proyecto Docker `cyberforge-e2e`, con contenedores, red y volumen
propios, en `127.0.0.1:18080`), ejecuta las pruebas y la destruye. **Nunca toca
la instancia normal ni su progreso.** Cubre:

- progreso: usuario nuevo a 0 %, visitas que no completan, actividades que sí
  suman, reinicio por asignatura, laboratorio y total;
- laboratorio: estado inicial, herramientas disponibles, procedimiento correcto
  completo, detección de acciones incorrectas, finalización, reinicio sin
  restos y aislamiento (sin Internet, sin el equipo, sin la API, capacidades
  exactas, comprobado desde fuera de la máquina);
- persistencia tras `restart` y `down`/`up`, caducidad de sesiones del entorno
  y recuperación si se detiene el agente;
- biblioteca de conceptos: índice, fichas, relaciones, integración con los
  temas, búsqueda en vivo, favoritos (persisten al recargar, al reiniciar el
  progreso y al reiniciar el contenedor) y navegación tema ↔ ficha.

`npm run test:ui` (`scripts/test-ui.sh`) usa la misma pila aislada
(`127.0.0.1:18080`; la configuración se niega a apuntar al 8080) y ejecuta
`tests/playwright/`:

- navegación, atrás/adelante, migas de pan, enlace «Saltar al contenido»,
  paleta Ctrl+K y página 404, **sin errores de consola ni violaciones de CSP**
  (lo comprueba un *fixture* en todas las pruebas);
- unidades, pestañas del tema ligadas a la URL, teoría por secciones,
  ejercicios (fallo, pista, acierto) y evaluación con confirmación;
- biblioteca: búsqueda en vivo y por URL, fichas, favoritos persistentes,
  filtros por nivel y texto, relaciones y enlaces tema ↔ ficha, copiar código;
- laboratorio: iniciar, consola con historial, comprobar, terminal interactiva
  con `nano` (lo escrito se verifica dentro del contenedor) y confirmaciones;
- progreso: reinicio total con confirmación, aviso y borrado del historial;
- diseño sin desbordamiento horizontal a 1440, 1366, 768, 390 y 360 px y menú
  móvil;
- accesibilidad: axe-core (WCAG 2.1 AA) en todas las páginas, contraste de los
  botones y foco atrapado/devuelto en los diálogos;
- regresión visual (`toHaveScreenshot`) de páginas de contenido estable, con
  líneas base revisadas en `tests/playwright/__screenshots__/`;
- capturas de todas las páginas en escritorio y móvil en
  `test-results/screenshots/<página>-desktop.png` / `-mobile.png` para
  revisión manual. El informe HTML queda en `playwright-report/`.

`KEEP=1` conserva la pila al terminar y `REUSE=1` reutiliza una ya levantada.

`npm run test:unit` valida además la integridad de la biblioteca y que **cada término
del inventario de la clase** (`docs/curso/classes/`) está incorporado y el
buscador lo devuelve en primer lugar.

## Desarrollo

```bash
scripts/dev.sh      # http://127.0.0.1:5173
```

Arranca PostgreSQL y Redis en Docker (proyecto `cyberforge-dev`, con sus propios
datos) y la API, el worker y Vite en el equipo, con recarga. Sin la pila completa
no hay laboratorios: la página lo indica y lo demás funciona.

## Licencia

MIT. Consulta [LICENSE](./LICENSE).
