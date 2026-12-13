## Virtualización y contenedores

Un problema clásico del desarrollo es la **heterogeneidad** de los entornos:
cada desarrollador tiene su sistema y sus versiones de bibliotecas, y los
entornos de pruebas, preproducción y producción también son distintos. Una
aplicación que funciona con una versión de una biblioteca o del lenguaje
falla con otra («en mi máquina funciona»). Y si el equipo trabaja en varios
proyectos, cada uno con versiones distintas, un cambio para uno puede romper
otro.

La solución es trabajar en **entornos controlados y fácilmente
replicables**. Primero se usaron **máquinas virtuales**; hoy el estándar son
los **contenedores**.

### Máquina virtual frente a contenedor

| | Máquina virtual | Contenedor |
|:--|:--|:--|
| Qué virtualiza | El **hardware**: cada VM tiene su propio sistema operativo completo, sobre un hipervisor | El **sistema operativo**: los contenedores comparten el núcleo del anfitrión |
| Tamaño y arranque | Gigabytes; minutos | Megabytes; segundos o menos |
| Aislamiento | Fuerte (núcleo propio) | Menor: un fallo del núcleo afecta a todos |
| Mecanismos | Hipervisor (KVM, VMware, Hyper-V) | *namespaces* (procesos, red, ficheros, usuarios) y *cgroups* (límites de CPU y memoria) del núcleo Linux |

Un contenedor **no** es una máquina virtual ni la «representa»: es un
conjunto de procesos aislados en el mismo núcleo.

**Docker** popularizó los contenedores y es una de las tecnologías más
usadas, pero **no la única**: Podman, containerd, CRI-O o LXC son
alternativas, y todas siguen los estándares **OCI** para imágenes y
ejecución.

Ventajas de trabajar con contenedores:

- El mismo entorno en desarrollo, pruebas y producción.
- Cada proyecto con sus dependencias, sin interferencias.
- Arranque rápido y menos recursos que una VM.
- Despliegues reproducibles: la imagen es el artefacto que pasa por la CI.
- Escalar es arrancar más copias de la misma imagen.

### Docker en la práctica

Una **imagen** es una plantilla de solo lectura (sistema base, bibliotecas,
aplicación); un **contenedor** es una instancia en ejecución de una imagen.
Las imágenes se guardan en **registros** (Docker Hub, GitHub Container
Registry, registros privados).

| Acción | Orden |
|:--|:--|
| Lanzar un contenedor `contenedor1` con la imagen de Apache `httpd` | `docker run -d --name contenedor1 httpd` |
| Pausarlo (congela sus procesos) | `docker pause contenedor1` |
| Continuarlo | `docker unpause contenedor1` |
| Pararlo | `docker stop contenedor1` (y volver a arrancarlo con `docker start contenedor1`) |
| Terminarlo y eliminarlo | `docker stop contenedor1 && docker rm contenedor1` (o `docker rm -f`) |
| Ver los contenedores en ejecución | `docker ps` (`docker ps -a` incluye los parados) |
| Ver registros / entrar | `docker logs contenedor1` / `docker exec -it contenedor1 bash` |

Opciones frecuentes de `docker run`:

| Opción | Para qué sirve |
|:--|:--|
| `-d` | Ejecutar en segundo plano (*detached*) |
| `-p 33060:3306` | Publicar el puerto 3306 del contenedor en el 33060 del anfitrión |
| `--name mysql-db1` | Dar nombre al contenedor |
| `-e MYSQL_ROOT_PASSWORD=secret` | Definir una variable de entorno (aquí, la contraseña de root de MySQL) |
| `-v ./mysql:/var/lib/mysql` | Montar un directorio del anfitrión (o un volumen) para que los datos **persistan** al borrar el contenedor |
| `--rm` | Borrar el contenedor al pararlo |

### Dockerfile

Un **Dockerfile** describe paso a paso cómo construir una imagen: es la
receta reproducible y versionada del entorno.

```dockerfile
FROM ubuntu
RUN apt-get update && apt-get install -y apache2
EXPOSE 80
ADD ["index.html","/var/www/html/"]
ENTRYPOINT ["/usr/sbin/apache2ctl", "-D", "FOREGROUND"]
```

| Línea | Qué hace |
|:--|:--|
| `FROM ubuntu` | Parte de la imagen base de Ubuntu |
| `RUN …` | Ejecuta órdenes al construir: actualiza los índices e instala Apache (crea una capa) |
| `EXPOSE 80` | **Documenta** que el contenedor escucha en el 80 (no publica el puerto: eso lo hace `-p`) |
| `ADD ["index.html","/var/www/html/"]` | Copia `index.html` del contexto de construcción a la carpeta web |
| `ENTRYPOINT […]` | Orden que se ejecuta al arrancar: Apache en primer plano, para que el contenedor no termine |

Se construye con `docker build -t mi-apache:1.0 .` (nombre `mi-apache`,
etiqueta `1.0`, contexto el directorio actual).

Ese Dockerfile funciona, pero no es un buen ejemplo de seguridad. Versión
mejorada:

```dockerfile
FROM ubuntu:24.04                      # versión fijada, no "latest"
RUN apt-get update \
 && apt-get install -y --no-install-recommends apache2 \
 && rm -rf /var/lib/apt/lists/*        # imagen más pequeña
COPY index.html /var/www/html/         # COPY: más predecible que ADD
EXPOSE 80
HEALTHCHECK CMD curl -fs http://localhost/ || exit 1
ENTRYPOINT ["/usr/sbin/apache2ctl", "-D", "FOREGROUND"]
```

Otras buenas prácticas: imágenes base mínimas (*slim*, *distroless*),
ejecutar como **usuario no root** (`USER`), construcciones en varias etapas
(*multi-stage*) para no llevar herramientas de compilación a producción,
**nunca secretos** en `ENV` ni en capas, escanear la imagen (Trivy, Grype) y
firmarla.

### Varios contenedores: docker compose

Una aplicación real tiene varios servicios. **Docker Compose** los describe en
un `docker-compose.yml` y los gestiona juntos (`docker compose up -d`,
`docker compose ps`, `docker compose down`). El ejemplo de la tarea, MySQL y
phpMyAdmin:

```yaml
services:
  mysql-db1:
    image: mysql:5.7.28
    environment:
      MYSQL_ROOT_PASSWORD: secret     # en producción: secrets o un .env fuera del repositorio
    volumes:
      - ./mysql:/var/lib/mysql
    ports:
      - "33060:3306"
  phpmyadmin:
    image: phpmyadmin/phpmyadmin
    environment:
      PMA_HOST: mysql-db1
    ports:
      - "9080:80"
    depends_on:
      - mysql-db1
```

Compose crea una **red** común en la que cada servicio se encuentra por su
nombre (`mysql-db1`), así que ya no hace falta la opción antigua `--link`,
que Docker considera obsoleta. Con phpMyAdmin publicado en el 9080, se accede
a la base de datos desde el navegador en `http://localhost:9080`. Por eso
mismo no hay que publicar en Internet ni la base de datos ni su consola de
administración.

### Seguridad de los contenedores

- El **socket de Docker** (`/var/run/docker.sock`) equivale a root en el
  anfitrión: no se monta en contenedores que no lo necesiten.
- `--privileged` desactiva casi todo el aislamiento.
- Límites de recursos (`--memory`, `--cpus`, `--pids-limit`), capacidades
  mínimas (`--cap-drop ALL`), `no-new-privileges` y sistema de ficheros de
  solo lectura cuando sea posible.
- Redes internas para lo que no deba verse desde fuera.

(Los laboratorios de CyberForge aplican las mismas medidas y suman otra: una
máquina por alumno, con red propia, límites y sin acceso al motor que la
ejecuta, y cada contenedor dentro de su propia máquina virtual ligera, con un
núcleo distinto del del servidor.)
