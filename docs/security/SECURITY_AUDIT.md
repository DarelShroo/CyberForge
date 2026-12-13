# Auditoría de seguridad · 12 de diciembre de 2026

> Describe la versión con Docker. `lab-manager/` se sustituyó después por Kata:
> [DOCKER_TO_KATA_MIGRATION](../migration/DOCKER_TO_KATA_MIGRATION.md).

Alcance: todo el repositorio y los contenedores que construye. Las pruebas se
hicieron en la pila aislada `cyberforge-e2e`. No se probó nada contra la
instancia en uso, ni contra la VM pública, que tampoco se ha inspeccionado.

## Conclusión

La API, las cuentas y los permisos resistieron la revisión sin fallos graves. Los
problemas estaban en las máquinas de laboratorio: podían conectar con servicios
del equipo anfitrión, llenar su disco y leer las comprobaciones de todos los
laboratorios. Los tres están corregidos y verificados.

No queda ninguna vulnerabilidad crítica conocida. Quedan dos riesgos altos de
arquitectura, el núcleo compartido (R1) y el socket de Docker (R2): exigen una VM
dedicada y que alguien los acepte en [RESIDUAL_RISKS](RESIDUAL_RISKS.md).

## Hallazgos

CVSS 3.1 cuando procede. Estado **verificado** = hay una prueba que pasa.

| Id | Hallazgo | Severidad | Estado |
|:--|:--|:--|:--|
| CF-01 | El laboratorio llega a servicios del anfitrión | Alta · 8,5 (`AV:N/AC:L/PR:L/UI:N/S:C/C:H/I:L/A:N`) | Corregido y verificado |
| CF-02 | Sin límite de disco por máquina | Alta · 7,7 (`AV:N/AC:L/PR:L/UI:N/S:C/C:N/I:N/A:H`) | Mitigado y verificado; queda R5 |
| CF-03 | `NET_ADMIN` y `NET_RAW` en todos los laboratorios | Media (defensa en profundidad) | Corregido y verificado |
| CF-04 | Comprobaciones de todos los laboratorios a la vista | Media · 4,3 (`AV:N/AC:L/PR:L/UI:N/S:U/C:L/I:N/A:N`) | Corregido y verificado; queda R3 |
| CF-05 | Imágenes con paquetes sin parchear y `npm` sin usar | Media | Corregido y verificado |
| CF-06 | La protección del cortafuegos no cubría los 2 primeros segundos de una terminal | Baja | Corregido y verificado |
| CF-07 | Se guardaba un identificador de sesión sin validar, dado por la máquina | Baja | Corregido y verificado |
| CF-08 | Sin rastro de inicios de laboratorio ni de límites superados | Baja | Corregido y verificado |
| CF-09 | Acciones de CI por etiqueta, que se puede mover | Baja | Corregido; pendiente de ver una ejecución de CI |
| CF-10 | Faltaba `Permissions-Policy` | Informativa | Corregido y verificado |

### CF-01 · El laboratorio llega a servicios del anfitrión

Las redes `Internal` de Docker no tienen Internet, pero el equipo conserva en
ellas la dirección de la puerta de enlace. Desde la terminal de un laboratorio:

```
10.214.1.1 11434 ABIERTO
```

Es un servicio real de este equipo que escucha en todas las direcciones. Lo mismo
valdría para SSH, bases de datos o paneles. Además, entrando por un puerto
publicado en `0.0.0.0` la API podría no reconocer la conexión como procedente de
un laboratorio (deducido del código; no probado).

Corrección: `gateway_mode_ipv4=isolated` en `lab-manager/src/labs.ts`. Con un
Docker anterior al 28 el gestor no arranca.

### CF-02 · Sin límite de disco

Dentro de la máquina, `ulimit -f` era `unlimited` y `/` mostraba el disco entero
del equipo. No se llenó para demostrarlo. Corrección: 1 GB por máquina vigilado
cada 5 s y 256 MB por fichero. La prueba escribe 180 MB con una cuota de 100: la
máquina se destruye y la de otro alumno sigue.

### CF-03 · Capacidades de red para todos

Las 28 prácticas recibían las mismas 12 capacidades. Solo 6 usan `NET_ADMIN` y 2
`NET_RAW`. No es un fallo por sí mismo, pero daba a cualquier alumno acceso a
partes del núcleo que su ejercicio no toca. Ahora se conceden por laboratorio.

### CF-04 · Respuestas a la vista

`/labs` contenía `lab.json` y las comprobaciones de los 28 laboratorios, que
permiten deducir las soluciones. Ahora solo se monta la carpeta `runtime` del que
está en uso. Las de ese laboratorio siguen siendo legibles: el alumno es root.

### CF-05 · Imágenes

Avisos críticos y altos **con parche disponible** (Grype):

| Imagen | Antes | Después |
|:--|--:|--:|
| `cyberforge-api`, `-tools`, `-lab-manager` | 45 cada una | 0 |
| `cyberforge-lab` | 7 | 0 |

La mitad venía de `npm`, que no se usa en ejecución. Quedan avisos sin parche en
Debian 12 (2 críticos y 28 altos en `cyberforge-api`). Los 2 críticos son
[`CVE-2026-5450`](https://security-tracker.debian.org/tracker/CVE-2026-5450) de
glibc, que requiere un uso poco habitual de `scanf`. Debian lo considera menor, y
aquí no se ha encontrado ese uso. Los altos no se han analizado uno a uno. En
`cyberforge-lab` quedan 38 críticos: esa máquina ya se trata como hostil.

Redis trae una versión de BusyBox con parche pendiente en la imagen oficial
(`CVE-2026-140044`): actualizar cuando se publique. No tiene puertos expuestos.

## Revisado y sin hallazgos

| Área | Resultado |
|:--|:--|
| Autorización | Una prueba recorre todas las rutas: 401 sin sesión, 403 sin permiso, 404 para lo ajeno |
| Sesiones, CSRF, CORS, cookies | Token de 256 bits guardado como hash, rotación, `__Host-`, doble barrera CSRF |
| Inyección SQL | Prisma y SQL con parámetros. La única sentencia construida usa `format()` del servidor y solo la ejecuta la administración |
| Ejecución de órdenes | La API no ejecuta ninguna. El gestor no usa la línea de órdenes |
| SSRF | Ningún destino llega del usuario; sin redirecciones; 2 MB como máximo |
| XSS | Todo `v-html` con texto variable pasa por `esc()`. El Markdown es del repositorio. CSP sin `unsafe-inline` |
| Redirección abierta | `next` solo navega dentro de la interfaz |
| Socket de Docker | Solo en `lab-manager` |
| Puertos | Solo la API, en `127.0.0.1` por defecto |
| Secretos en el repositorio | Gitleaks: 5 avisos, todos falsos positivos (datos ficticios de laboratorios y una clave de pruebas) |
| Dependencias npm | 0 avisos en producción. 24 moderados en herramientas de prueba, que no se distribuyen |
| Docker y runc | 29.10.1 y 1.5.3: incluyen las correcciones encontradas al buscar avisos (no es una lista exhaustiva) |

## No verificado

- El núcleo del equipo frente a fallos conocidos: no se consultó una fuente por
  versión ni se intentó ningún escape. Mantén el sistema actualizado.
- La VM pública, su proxy, su TLS y su versión de Docker.
- El fichero `.env`: no se ha leído.
- gVisor, Kata, `userns-remap` y Docker sin root.
- Envío real de correo.
- Semgrep, Checkov, Dockle y Trivy no se usaron. Sí Grype, Gitleaks, Hadolint y `npm audit`.
