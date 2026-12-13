## Integración continua, construcción y despliegue automatizados

La **integración continua** es la práctica de combinar los cambios en el
repositorio central **con frecuencia**, tras lo cual se **construye** el
software y se ejecutan **pruebas automáticas**. Va de la mano del control de
versiones: el repositorio común, siempre actualizado, es el punto de partida
de la CI, y el control de versiones asegura que todos los cambios están
registrados.

> **Matiz al material.** La unidad dice que el repositorio «es el resultado
> visible de la integración continua». Mejor: el repositorio es la **fuente**
> de la CI; el resultado visible de la CI es el estado de cada commit (en
> verde o en rojo) y los artefactos que produce.

Ventajas:

- Los errores se detectan **en minutos**, cuando el cambio es pequeño y quien
  lo hizo aún lo recuerda.
- Se entregan versiones **más rápido** al cliente.
- Mejora la **productividad**: los desarrolladores no pierden tiempo en
  integraciones manuales ni en «a mí me funciona».

### Sistemas de automatización de la construcción

Construir (*build*) es convertir el código en algo que se puede ejecutar o
distribuir: compilar, resolver dependencias, empaquetar, generar
documentación. Se automatiza con herramientas que describen los pasos en un
fichero del propio repositorio:

| Herramienta | Ecosistema |
|:--|:--|
| `make` (Makefile) | C/C++ y tareas generales |
| Maven, Gradle | Java (Gradle también Android) |
| npm / pnpm, scripts de `package.json` | JavaScript |
| pip, Poetry, `pyproject.toml` | Python |
| `docker build` (Dockerfile) | Imágenes de contenedor |

Una buena construcción es **reproducible** (mismas entradas, mismo
resultado), con versiones de dependencias **fijadas** (ficheros de bloqueo) y
sin pasos manuales.

### Servidores de integración continua

Un servidor de CI vigila el repositorio (o recibe un aviso con cada `push`) y
ejecuta el *pipeline* en un entorno limpio, normalmente un contenedor:

| Herramienta | Notas |
|:--|:--|
| **Jenkins** | Servidor autoalojado veterano, muy extensible (`Jenkinsfile`) |
| **GitHub Actions** | Integrado en GitHub (`.github/workflows/*.yml`) |
| **GitLab CI/CD** | Integrado en GitLab (`.gitlab-ci.yml`) |
| Otros | CircleCI, Azure Pipelines, Drone, Buildkite… |

Un *pipeline* típico, en formato de GitHub Actions:

```yaml
on: [push, pull_request]
jobs:
  pruebas:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: make test
      - run: gitleaks detect --no-banner   # secretos
```

### Automatización de pruebas

La CI vale lo que valen sus pruebas (recuerda la pirámide de la unidad 1):
muchas **unitarias** (rápidas, en cada commit), menos de **integración** y
pocas **de extremo a extremo**. Se añaden pruebas de seguridad (SAST, SCA,
DAST) y, sobre todo, se respeta una regla: **si la CI está en rojo, no se
integra ni se despliega**.

### Planes de despliegue

Desplegar es poner una versión en producción. Un plan de despliegue define
**qué** se despliega (un artefacto concreto, aprobado por la CI), **cómo**,
**cuándo**, **quién** lo autoriza y **cómo se vuelve atrás**.

Estrategias:

| Estrategia | Cómo funciona | Vuelta atrás |
|:--|:--|:--|
| **Recrear** | Se para la versión vieja y se arranca la nueva | Lenta, con corte |
| **Por versiones con enlace** | Cada versión en su directorio; un enlace (o el balanceador) apunta a la activa | Inmediata: cambiar el enlace |
| **Rolling** | Se sustituyen las instancias poco a poco | Gradual |
| **Blue-green** | Dos entornos completos; se cambia el tráfico de uno a otro | Inmediata |
| **Canary** | La versión nueva recibe primero un pequeño porcentaje del tráfico | Si las métricas empeoran, se retira |

Buenas prácticas de seguridad en el despliegue:

- Se despliega lo que aprobó la CI (el mismo artefacto, identificado por su
  commit o su resumen), nunca algo construido a mano.
- El despliegue lo hace un **agente con sus propias credenciales**, con el
  mínimo privilegio; los desarrolladores no tienen acceso directo a
  producción (segregación de funciones).
- Producción requiere **aprobación** o, como mínimo, CI en verde en una rama
  protegida.
- Cada despliegue queda **registrado** (qué, quién, cuándo, resultado).
- Después de desplegar se comprueba la **salud** del servicio y, si falla, se
  vuelve atrás automáticamente.

### Gestión automatizada de la configuración

Configurar a mano cada servidor produce diferencias imposibles de seguir
(*configuration drift*). La **infraestructura como código** describe la
configuración en ficheros versionados que una herramienta aplica de forma
**idempotente** (aplicarla dos veces da el mismo resultado):

| Herramienta | Estilo |
|:--|:--|
| **Ansible** | Sin agente, por SSH; *playbooks* en YAML |
| Puppet, Chef, Salt | Con agente; estado deseado |
| **Terraform** / OpenTofu | Crea la infraestructura (máquinas, redes, servicios en la nube) |

```yaml
# Ansible: el servidor web siempre igual, en todos los equipos
- hosts: web
  become: true
  tasks:
    - name: nginx instalado
      apt: { name: nginx, state: present }
    - name: configuración desde el repositorio
      copy: { src: nginx.conf, dest: /etc/nginx/nginx.conf, mode: "0644" }
      notify: recargar nginx
  handlers:
    - name: recargar nginx
      service: { name: nginx, state: reloaded }
```

Así la configuración pasa por el mismo control de versiones, revisión y CI
que el código, y un servidor perdido se reconstruye en minutos.
