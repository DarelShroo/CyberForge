## Análisis de registros en la práctica

> **Ampliación.** La tarea de la unidad pide analizar una captura del DDoS y
> los registros de un ataque web con `cat`, `grep`, `head`, `tail`, `sort`,
> `cut` y `awk`, o con Python. Este apartado explica cómo hacerlo; en el
> laboratorio «Incidentes del SOC» lo aplicas sobre ficheros reales.

### Las herramientas, de un vistazo

| Orden | Para qué | Ejemplo |
|:--|:--|:--|
| `head`/`tail` | Ver el formato (primeras o últimas líneas); `tail -f` en vivo | `head -3 access.log` |
| `grep` | Filtrar líneas (`-v` invierte, `-c` cuenta, `-E` regex extendida, `-o` solo la coincidencia, `-i` sin mayúsculas) | `grep -c 'Failed password' auth.log` |
| `cut` | Cortar campos por un separador | `cut -d. -f1-4` (IP sin el puerto) |
| `awk` | Campos por espacios (`$1`, `$NF`…) o con `-F`, y condiciones | `awk '$9 == 404 {print $7}'` |
| `sed -E` | Sustituir o extraer con expresiones regulares | `sed -E 's/.*for ([^ ]+) from.*/\1/'` |
| `sort` / `uniq` | Ordenar, quitar duplicados (`sort -u`) y **contar** (`uniq -c`, que solo une líneas **consecutivas**: ordena antes) | `sort \| uniq -c \| sort -rn` |
| `wc -l` | Contar líneas | `sort -u ips.txt \| wc -l` |
| `tcpdump -nn -r` | Leer una captura `.pcap` sin resolver nombres ni puertos | `tcpdump -nn -r c.pcap udp` |

El patrón más útil en un SOC es la **tabla de frecuencias**:

```
awk '{print $1}' access.log | sort | uniq -c | sort -rn | head
```

### Formatos que conviene reconocer

**tcpdump** (`-nn -tttt`): fecha, hora, `IP`, origen.puerto, `>`, destino.puerto
y el protocolo. El puerto va pegado a la IP como **quinto número**:

```
2026-12-08 03:14:07.009815 IP 198.51.100.81.2203 > 192.0.2.80.51463: UDP, length 512
   $1           $2         $3        $4          $5       $6          $7
```

**Apache, formato combinado**: IP, identidad, usuario, `[fecha]`,
`"petición"`, código, tamaño, `"referer"` y `"User-Agent"`. Por espacios,
`$7` es la ruta y `$9` el código; con comillas como separador (`-F'"'`), `$2`
es la petición completa y `$6` el **User-Agent**, que delata muchas
herramientas (`sqlmap/1.8`, `feroxbuster/2.10`, `Nmap Scripting Engine`,
`(Hydra)`).

```
198.51.100.23 - - [08/Dec/2026:10:33:40 +0100] "GET /productos.php?id=1%27 HTTP/1.1" 500 311 "-" "sqlmap/1.8.11#stable (https://sqlmap.org)"
```

**OpenSSH** (`auth.log`): `Failed password for root from IP`, `Failed
password for invalid user admin from IP` (el usuario no existe), `Accepted
password|publickey for … from IP`.

**vsftpd** (`vsftpd.log`): el usuario va entre corchetes; `FAIL LOGIN`, `OK
LOGIN`, `OK DOWNLOAD`, `FAIL DOWNLOAD` y `OK UPLOAD`, con el cliente entre
comillas.

### Procedimiento

1. **Mirar el formato** antes de filtrar (`head`), y contar qué tipos de
   línea hay.
2. **Filtrar** lo relevante (protocolo, destino, código, herramienta) y
   **excluir** lo propio (nuestra red, sondas de monitorización, el
   personal legítimo).
3. **Extraer** el campo, **normalizar** (quitar puertos y parámetros) y
   **deduplicar** o **contar**.
4. **Verificar**: ¿cuántas salen? ¿Hay alguna que no debería estar? Un
   informe con falsos positivos puede llevar a bloquear a un cliente o a
   acusar a un ISP equivocado.
5. **Enriquecer**: geolocalizar o consultar el sistema autónomo. La tarea
   propone el servicio de Team Cymru, que admite consultas masivas por
   `whois` o `netcat` al puerto 43:

```
whois -h whois.cymru.com " -v 198.51.100.23"
(echo begin; echo verbose; cat ips.txt; echo end) | nc whois.cymru.com 43
```

6. **Actuar**: contramedidas (bloqueo con un conjunto en el cortafuegos,
   avisos a los ISP) y lecciones aprendidas.

### Errores frecuentes

- Usar `uniq` sin `sort`: solo elimina duplicados **consecutivos**.
- Dejar el puerto en la IP (`198.51.100.81.2203`) y contar cada puerto como
  una IP distinta.
- Quedarse con «lo que hay entre paréntesis» del User-Agent: en
  `Mozilla/5.0 (X11; Linux x86_64…)`, **X11** es el sistema de ventanas del
  cliente, no una herramienta.
- Contar peticiones en lugar de **IP únicas** al resumir por ISP.
- Confundir `FAIL DOWNLOAD` (intento) con `OK DOWNLOAD` (robo consumado).

> **Resumen.** `head` para ver el formato, `grep` para filtrar, `awk`/`cut`/`sed`
> para extraer, `sort -u` y `uniq -c` para deduplicar y contar, y una
> verificación crítica antes de entregar el informe al SOC.
