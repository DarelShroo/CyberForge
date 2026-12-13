## Contramedidas en el servidor web

Un código revisado y un buen diseño son la base, pero no bastan: siempre
quedan fallos sin descubrir, componentes de terceros y programas que lanzan
miles de peticiones por segundo. Las **contramedidas** añaden capas que
reducen el impacto de un fallo o lo hacen más difícil de explotar. La mayoría
son **cabeceras HTTP** que el servidor envía y el navegador aplica.

### HSTS: *HTTP Strict Transport Security*

```http
Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
```

Indica al navegador que, durante `max-age` segundos, acceda al sitio **solo
por HTTPS**: convierte cualquier enlace `http://` en `https://` y no deja
aceptar un certificado inválido. Impide que un atacante en medio
(*man-in-the-middle*) degrade la conexión a HTTP (*SSL stripping*) y robe
sesiones o datos. Solo tiene efecto si se recibe por HTTPS; la primera visita
queda protegida si el dominio está en la lista de precarga de los navegadores
(`preload`).

### CSP: *Content Security Policy*

```http
Content-Security-Policy: default-src 'self'; script-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'self'
```

Lista los **orígenes permitidos** para cada tipo de recurso (scripts,
estilos, imágenes, marcos). Con `script-src 'self'` **sin** `'unsafe-inline'`
el navegador no ejecuta scripts en línea ni manejadores `onerror=…`: aunque
exista un XSS, la carga inyectada no se ejecuta. Consecuencias prácticas:

- El JavaScript de la propia página tiene que ir en **ficheros** (`<script
  src="/static/app.js">`) o llevar un *nonce* o un hash autorizados.
- Se puede desplegar primero en modo informe
  (`Content-Security-Policy-Report-Only`) para ver qué se rompería.
- Una CSP con `'unsafe-inline'` o `*` en `script-src` no protege del XSS.

CSP es **defensa en profundidad**: no sustituye a codificar la salida.

### Otras cabeceras de seguridad

| Cabecera | Valor recomendado | Para qué |
|:--|:--|:--|
| `X-Content-Type-Options` | `nosniff` | El navegador respeta el `Content-Type` y no «adivina» que un fichero subido es un script |
| `X-Frame-Options` o CSP `frame-ancestors` | `DENY` / `'none'` | Impide cargar la página en un marco ajeno (*clickjacking*) |
| `Referrer-Policy` | `strict-origin-when-cross-origin` o `no-referrer` | No filtra rutas ni parámetros a otros sitios |
| `Permissions-Policy` | `camera=(), geolocation=()` | Desactiva funciones del navegador que la web no usa |
| `Cache-Control` en páginas con datos personales | `no-store` | No deja datos en cachés compartidas |

Con nginx se añaden en el bloque `server`:

```nginx
add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
add_header Content-Security-Policy "default-src 'self'; object-src 'none'; frame-ancestors 'none'" always;
add_header X-Content-Type-Options "nosniff" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
server_tokens off;   # no anunciar la versión
```

Y en Apache, con `mod_headers`:

```apache
Header always set Content-Security-Policy "default-src 'self'; object-src 'none'; frame-ancestors 'none'"
Header always set X-Content-Type-Options "nosniff"
ServerTokens Prod
ServerSignature Off
```

Se comprueban con `curl -sI https://sitio | grep -i -E 'content-security|strict|x-content'`
o con servicios como Mozilla Observatory.

### CAPTCHA y limitación de peticiones

**CAPTCHA** (*Completely Automated Public Turing test to tell Computers and
Humans Apart*) es una prueba de desafío-respuesta que distingue a una persona
de un programa. Sirve para frenar el registro masivo de cuentas, el envío
automático de mensajes (*spam*) y los ataques de fuerza bruta lanzados por
*botnets*. Tiene costes: accesibilidad (hay que ofrecer alternativas), fricción
para el usuario y servicios que lo resuelven por dinero. Por eso se usa de
forma **adaptativa** (solo tras varios fallos o ante tráfico sospechoso) y
siempre junto a:

- **Limitación de peticiones** (*rate limiting*) por cuenta, por IP y global
  (en la aplicación, en el proxy o en el WAF; `limit_req` en nginx).
- **Bloqueo temporal** de cuentas tras varios fallos y **MFA**.
- Campos trampa (*honeypot*) invisibles para personas en los formularios.

### Configurar el servidor para reducir ataques conocidos

- Solo **HTTPS** (TLS 1.2 y 1.3), redirección 301 desde HTTP y HSTS.
- Sin listados de directorios (`autoindex off`, `Options -Indexes`), sin
  páginas por defecto ni ficheros de ejemplo.
- Sin versión en la cabecera `Server` ni en las páginas de error.
- Métodos HTTP limitados a los que usa la aplicación.
- Límites de tamaño de petición y de tiempo de espera.
- Errores genéricos al usuario y detalle solo en los registros.
