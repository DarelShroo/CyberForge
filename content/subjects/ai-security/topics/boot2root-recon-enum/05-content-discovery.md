## Descubrimiento de contenido y códigos HTTP

Una aplicación web tiene más rutas de las que enlaza la página principal: paneles, copias de seguridad, ficheros de documentación, versiones antiguas. Que algo **no esté enlazado** no significa que **no sea accesible**: el servidor responde por la ruta, no por los enlaces. El [fuzzing web](#/biblioteca/conceptos/fuzzing-web) automatiza el sondeo: prueba muchas rutas candidatas y observa qué responde distinto.

### Herramientas y diccionarios

```bash
gobuster dir -u http://192.168.56.103 -w /usr/share/wordlists/dirb/common.txt -t 10
dirb http://192.168.56.103 /usr/share/wordlists/dirb/common.txt
ffuf -u http://192.168.56.103/FUZZ -w /usr/share/wordlists/dirb/common.txt
```

[gobuster](#/biblioteca/conceptos/gobuster) (modo `dir`), `dirb` y `ffuf` hacen lo mismo con distinta ergonomía: sustituyen cada palabra del diccionario en la URL y registran la respuesta. La calidad del resultado depende de la [wordlist](#/biblioteca/conceptos/wordlist): en Kali hay colecciones en `/usr/share/wordlists`, y el paquete [SecLists](#/biblioteca/conceptos/seclists) añade diccionarios especializados (por ejemplo, rutas de CMS concretos). Un diccionario pequeño es rápido pero se deja cosas; uno grande tarda y es más ruidoso. Elige según lo que ya sabes: si es Drupal, un diccionario de Drupal rinde más que uno genérico.

### Los códigos HTTP como instrumento

| Código | Significado | Qué hacer |
|:--|:--|:--|
| `200` | Existe y responde | Visitar y leer |
| `301`/`302` | Redirección a otra ruta | Seguirla: a menudo indica un directorio real |
| [`403`](#/biblioteca/conceptos/http-403) | Existe, pero **no tienes permiso** | Anotar: **el recurso existe** |
| `404` | No existe | Descartar |

El `403` es especialmente informativo: confirma la existencia de la ruta aunque no puedas leerla. Un `404` en cambio es ausencia. Por eso una herramienta que filtra solo los `200` pierde información útil.

### Salida preparada

```text
$ gobuster dir -u http://192.168.56.103 -w /usr/share/wordlists/dirb/common.txt
/.htaccess            (Status: 403) [Size: 291]
/.htpasswd            (Status: 403) [Size: 291]
/cgi-bin/             (Status: 403) [Size: 290]
/includes             (Status: 301) [Size: 321] [--> http://192.168.56.103/includes/]
/index.php            (Status: 200) [Size: 7783]
/misc                 (Status: 301) [Size: 317] [--> http://192.168.56.103/misc/]
/modules              (Status: 301) [Size: 320] [--> http://192.168.56.103/modules/]
/profiles             (Status: 301) [Size: 321] [--> http://192.168.56.103/profiles/]
/robots.txt           (Status: 200) [Size: 1561]
/scripts              (Status: 301) [Size: 320] [--> http://192.168.56.103/scripts/]
/sites                (Status: 301) [Size: 318] [--> http://192.168.56.103/sites/]
/themes               (Status: 301) [Size: 319] [--> http://192.168.56.103/themes/]
/web.config           (Status: 200) [Size: 2200]
/xmlrpc.php           (Status: 200) [Size: 42]
```

`includes`, `misc`, `modules`, `profiles`, `scripts`, `sites` y `themes` son la estructura de carpetas típica de un Drupal; `robots.txt` y `xmlrpc.php` completan la huella. Los `403` sobre `.htaccess` y `.htpasswd` son habituales y significan «existe y está protegido», no una vulnerabilidad.

:::precision Cuidado con el ruido
Un diccionario de 200 000 palabras lanzado con muchos hilos genera miles de peticiones y puede colapsar una máquina frágil o llenar sus registros. Limita los hilos (`-t`), empieza por listas pequeñas y vigila si aparecen respuestas que no cuadran (por ejemplo, todo `200` con el mismo tamaño: señal de que la aplicación responde a cualquier ruta y el resultado es un falso positivo).
:::
