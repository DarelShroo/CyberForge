Has hecho la enumeración web de la DC-1 real con evidencias y sin atacar nada:

- **Fingerprint.** Las cabeceras `Server` y `X-Generator`, y herramientas como `whatweb`, anuncian el software y su versión. Son un buen punto de partida, pero las controla el servidor: se contrastan con otras pistas antes de darlas por ciertas.
- **Contenido expuesto.** Un recurso que nadie enlaza se encuentra probando nombres con una lista de palabras; `gobuster`, `dirb` y `ffuf` lo hacen a gran escala con listas como las de SecLists. El fichero `robots.txt` es, para un auditor, un índice de lo que el administrador consideraba sensible.
- **Códigos HTTP.** Un 200 sirve el recurso, un 301 redirige, un 403 confirma que existe pero está prohibido y un 404 que no existe. Que una ruta no esté enlazada no la protege: ocultar no es controlar el acceso.
- **Identificación del CMS.** Varias evidencias independientes (cabecera, etiqueta `<meta>`, fichero de versiones, rutas propias de la aplicación) permiten concluir qué CMS y qué versión hay. Es una conclusión **sobre la identidad**, no sobre su seguridad.
- **Vector candidato.** Con producto y versión, la búsqueda de CVE y de pruebas de concepto da una **hipótesis**: el tipo de fallo, el componente, si exige autenticación y el rango de versiones afectado.

Que una herramienta liste una ruta o que una versión sea antigua **no demuestra** que el sitio sea vulnerable. El paso siguiente de la metodología es **investigar qué vulnerabilidades conocidas afectan a esa versión** (CVE, Exploit-DB, `searchsploit`), comprobar si se cumplen sus condiciones y clasificar el resultado como confirmado, probable o descartado. Esa es la fase de investigación y acceso inicial, y se trabaja en el siguiente tema.

Para consolidar, recuerda cómo se defiende un sitio ante esta enumeración: ocultar las cabeceras de versión, no dejar ficheros de cambios e instalación accesibles, mantener el software actualizado y vigilar en los registros las ráfagas de peticiones 404 típicas de un fuzzing. Ver [superficie de ataque](#/biblioteca/conceptos/superficie-ataque) y [falso positivo](#/biblioteca/conceptos/falso-positivo).
