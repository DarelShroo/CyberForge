## Enumeración web: cabeceras y huella

El puerto 80 sirve una aplicación. Antes de buscar rutas, conviene saber **qué tecnología** hay detrás. Todo servidor HTTP responde con cabeceras que lo delatan sin enviar nada raro: es una petición de lo más normal.

### Cabeceras con `curl -I`

`-I` pide solo las cabeceras (método `HEAD`). Es una forma discreta y legible de ver la huella del servidor.

```text
$ curl -I http://192.168.56.103/
HTTP/1.1 200 OK
Date: Mon, 21 Dec 2026 10:15:02 GMT
Server: Apache/2.2.22 (Debian)
X-Powered-By: PHP/5.4.45-0+deb7u14
Expires: Sun, 19 Nov 1978 05:00:00 GMT
Last-Modified: Mon, 21 Dec 2026 10:15:02 GMT
Cache-Control: no-cache, must-revalidate, post-check=0, pre-check=0
X-Content-Type-Options: nosniff
X-Generator: Drupal 7 (http://drupal.org)
Content-Type: text/html; charset=utf-8
```

Qué te dice cada línea relevante: `Server` confirma Apache 2.2.22 sobre Debian (coincide con nmap); `X-Powered-By` revela **PHP 5.4.45**, una versión sin soporte desde hace años; y `X-Generator` anuncia el gestor de contenidos. Tres datos con una sola petición. Que una cabecera mienta es posible (se puede cambiar), así que se contrasta con otras evidencias.

### Huella automática con `whatweb`

[whatweb](#/biblioteca/conceptos/whatweb) combina cabeceras, el HTML, las cookies y rutas conocidas para identificar tecnologías.

```text
$ whatweb http://192.168.56.103/
http://192.168.56.103/ [200 OK] Apache[2.2.22], Country[RESERVED][ZZ],
Drupal, HTTPServer[Debian Linux][Apache/2.2.22 (Debian)],
IP[192.168.56.103], JQuery, MetaGenerator[Drupal 7 (http://drupal.org)],
PHP[5.4.45-0+deb7u14], PasswordField[pass], Title[Welcome to Drupal Site],
X-Powered-By[PHP/5.4.45-0+deb7u14]
```

Observa que `whatweb` repite lo que ya habías visto por cabeceras y añade el campo de contraseña de un formulario (hay inicio de sesión) y el título. Dos fuentes que coinciden dan más confianza que una sola.

### Revisión de configuración con `nikto`

[nikto](#/biblioteca/conceptos/nikto) es un escáner de servidores web que comprueba una larga lista de ficheros y configuraciones conocidas. Es **ruidoso** (miles de peticiones, fáciles de detectar) y produce falsos positivos, así que sus avisos son **hipótesis**, no hallazgos:

```text
$ nikto -h http://192.168.56.103
+ Server: Apache/2.2.22 (Debian)
+ Retrieved x-powered-by header: PHP/5.4.45-0+deb7u14
+ Server may leak inodes via ETags
+ Uncommon header 'x-generator' found, with contents: Drupal 7 (http://drupal.org)
+ OSVDB-3268: /sites/: Directory indexing found.
+ /robots.txt: contains 36 entries which should be manually viewed.
```

:::ampliacion Qué hacer con un aviso de nikto
Un aviso como «Directory indexing found» es verificable en segundos con `curl`; uno como «Apache puede ser vulnerable a…» exige comparar la versión exacta y el parche de la distribución. Primero se confirma; después se clasifica (confirmado, probable, descartado, [falso positivo](#/biblioteca/conceptos/falso-positivo)).
:::

Practícalo en [Enumeración web](#/laboratorios/boot2root-web-enum).
