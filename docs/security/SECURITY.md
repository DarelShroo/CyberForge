# Seguridad

Cómo se protege CyberForge y dónde está cada control. El análisis de amenazas
está en [THREAT_MODEL](THREAT_MODEL.md); la última auditoría, en
[SECURITY_AUDIT](SECURITY_AUDIT.md), y lo que sigue pendiente, en
[RESIDUAL_RISKS](RESIDUAL_RISKS.md).

Para comunicar un fallo, escribe en privado a quien administra la instancia; no
abras una incidencia pública con los detalles.

## Cuentas y sesiones

| Control | Detalle |
|:--|:--|
| Contraseñas | Argon2id (19 MiB, 2 pasadas). De 10 a 200 caracteres, sin el nombre de usuario y fuera de una lista de las más comunes |
| Sesión | Token aleatorio de 256 bits en una cookie `HttpOnly`, `SameSite=Lax` y, con HTTPS, `Secure` con prefijo `__Host-`. En la base de datos, solo su SHA-256 |
| Rotación | Token nuevo al entrar y al cambiar la contraseña |
| Caducidad | 14 días sin uso; 30 días como máximo |
| Revocación | Inmediata: cada petición consulta la sesión. La persona ve y cierra las suyas en *Mi cuenta*; un administrador, las de cualquiera |
| Cierre automático | Cambiar la contraseña cierra las demás sesiones. Recuperarla, o que un administrador cambie el rol, desactive o dé de baja la cuenta, las cierra todas |
| Recuperación y verificación de correo | Enlaces de un solo uso que caducan en 1 hora (contraseña) o 24 (correo); se guarda su hash. La respuesta es la misma exista o no la cuenta |
| No revelar cuentas | Mismo mensaje y mismo coste de cálculo si el usuario no existe. El registro sí dice que un nombre está ocupado: es inevitable con nombres elegidos por la persona |

## Permisos

`STUDENT` estudia; `TEACHER` además consulta el progreso del alumnado, sin
modificarlo; `ADMIN` gestiona cuentas, contenido, colas y auditoría.

- Todas las rutas exigen sesión salvo las marcadas con `@Public()`; una prueba
  recorre la lista completa de rutas y falla si aparece otra.
- El identificador de la persona sale siempre de la sesión, nunca de la petición.
  Lo ajeno responde 404.
- Nadie puede cambiar su propio rol ni dejar el sistema sin administradores.
- Un administrador que deja de serlo (rol, estado o baja) mientras su petición de
  administración espera recibe 403: se vuelve a comprobar dentro de la transacción,
  no solo al recibirla.

### Primer administrador

No hay credenciales por defecto. Se crea desde el servidor:

```bash
docker compose run --rm tools node dist/cli.js admin:create nombre          # pide la contraseña
docker compose run --rm tools node dist/cli.js admin:create nombre --link   # o da un enlace de un solo uso
docker compose run --rm tools node dist/cli.js admin:grant  nombre          # si la cuenta ya existe
```

Sin correo configurado, quien olvide su contraseña pide a un administrador un
enlace: `user:reset-link nombre`.

## Evaluaciones

- El aprobado se decide con enteros, sin redondear: `aciertos × 100 ≥ mínimo × total`.
  La nota mostrada se redondea, pero nunca llega al mínimo si el intento suspende.
- El total es el de preguntas con que se abrió el intento. Una pregunta retirada del
  contenido, o cuyo número de opciones ha cambiado, cuenta como no acertada: retirarla
  no sube la nota.

## Peticiones

| Amenaza | Control |
|:--|:--|
| CSRF | Cabecera `X-CSRF-Token` ligada a la sesión, comprobación de `Origin` y `Sec-Fetch-Site`, y solo se acepta JSON |
| XSS | CSP sin código ni estilos en línea y sin orígenes externos. El Markdown es del repositorio |
| Inyección SQL | Prisma con parámetros. Además, el rol de la aplicación no puede alterar el esquema |
| Asignación masiva | DTO con lista blanca: un campo que no está declarado rechaza la petición |
| Cuerpos enormes | 32 KB |
| Orígenes ajenos | CORS solo para `PUBLIC_URL` y `CORS_ORIGINS` |
| Errores | Un filtro central responde `{statusCode, code, message, requestId}`; el detalle de un error interno solo va al registro |

Límites de peticiones (contadores en Redis):

| Qué | Por | Límite |
|:--|:--|:--|
| Todo | IP | 6.000 por minuto |
| Todo | Cuenta | 600 por minuto |
| Entrar, registrarse, recuperar | IP | 60 cada 10 minutos |
| Entrar | Cuenta e IP | 8 cada 15 minutos |
| Entrar | Cuenta, desde cualquier IP | 100 cada 15 minutos |
| Iniciar o reiniciar laboratorios | Cuenta | 30 cada 10 minutos |

Los límites por IP son amplios porque una clase entera puede salir por una sola.

## Laboratorios

- La API **nunca ejecuta órdenes**: las envía al agente que hay dentro de la
  máquina de ese alumno.
- Cada máquina es una microVM de Kata con su propio núcleo, sin alternativa con
  Docker o `runc`. Detalle: [KATA_SECURITY_MODEL](KATA_SECURITY_MODEL.md).
- Solo `lab-runner`, un servicio del equipo, habla con el motor. No escucha en la
  red, exige un token y solo acepta una clave y el nombre de un laboratorio
  existente: imagen, capacidades, red y límites se deciden en su código.
- Cada máquina tiene su propia red, sin Internet, sin el equipo y sin la API, con
  256 MB, 0,5 CPU, 256 procesos, 1 GB de disco y `no-new-privileges`.
- `NET_ADMIN` y `NET_RAW` solo las reciben los laboratorios que las usan
  (`lab-runner/internal/lab/policy.go`).
- La máquina solo ve los guiones de su laboratorio, no los de los demás.
- La API rechaza además todo lo que venga de direcciones de laboratorio
  (`CYBERFORGE_LAB_POOL`), aunque ninguna red las une.

## Contenedores

API, worker y herramientas funcionan sin root; todos los servicios, con disco de
solo lectura, sin capacidades, `no-new-privileges` y límites de recursos.
PostgreSQL y Redis están en una red interna, sin puertos publicados. Los secretos
llegan por variables de entorno desde `.env` (permisos 0600).

Ningún contenedor tiene el socket de Docker ni el de containerd. `lab-runner`, fuera
de Docker, equivale a root en el equipo: es el componente más delicado.

## Registros y auditoría

- JSON por la salida estándar, con identificador de petición, usuario e IP. Sin
  cuerpos, cabeceras, parámetros de la URL, contraseñas, tokens ni cookies.
- `audit_events` guarda accesos, fallos, cambios de cuenta, acciones de
  administración, inicios de laboratorio y rechazos por CSRF, permisos o límite
  de peticiones. Los de límite se anotan una vez por ventana; los de CSRF y permisos,
  en los intentos 1, 10, 100, 1000… de cada ventana de 15 minutos por cuenta (o IP) y
  motivo, con el total en `metadata.count`. El rol de la aplicación solo
  puede insertar y leer. Para retirar lo antiguo: `audit:prune`, con el rol
  propietario.

## Mantenimiento

```bash
cd backend && npm audit --omit=dev     # dependencias
docker compose build --pull            # imágenes base actualizadas
```

Para renovar un secreto: borra su línea de `.env`, ejecuta `scripts/init-env.sh`
y `docker compose up -d`. Excepciones:

- `CYBERFORGE_APP_SECRET`: invalida los tokens CSRF; basta con recargar la página.
- `CYBERFORGE_DB_OWNER_PASSWORD`: PostgreSQL solo la lee al crear el volumen.
  Cámbiala antes con
  `docker compose exec postgres psql -U cyberforge_owner -d cyberforge -c '\password'`
  y pon ese valor en `.env`.
