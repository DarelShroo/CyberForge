## Tuberías, flujos y contexto

### Los tres flujos

Todo programa de Linux tiene tres canales de datos, llamados
[flujos estándar](#/biblioteca/conceptos/flujos-estandar):

| Flujo | Número | Para qué sirve | Por defecto va a |
|:--|:--|:--|:--|
| `stdin` | 0 | Entrada de datos | El teclado |
| `stdout` | 1 | Salida normal | La pantalla |
| `stderr` | 2 | Errores y avisos | La pantalla |

Una [tubería](#/biblioteca/conceptos/tuberia-unix) (`|`) conecta el `stdout`
de una orden con el `stdin` de la siguiente. Los errores **no** pasan por la
tubería: siguen yendo a la pantalla. Para que viajen también, se redirige
`stderr` hacia `stdout` con `2>&1`.

<figure class="diagram"><svg viewBox="0 0 640 170" role="img" aria-labelledby="pp-t pp-d"><title id="pp-t">Tubería hacia sgpt</title><desc id="pp-d">La orden curl envía su salida normal por una tubería a tee, que la guarda en un fichero y la pasa a sgpt. Los errores de curl solo entran en la tubería si se redirigen con 2 mayor que y 1.</desc><rect class="box" x="10" y="40" width="150" height="60" rx="6"/><text x="85" y="64" text-anchor="middle" class="t-title">curl -sSI</text><text x="85" y="84" text-anchor="middle" class="t-small">stdout + stderr</text><rect class="box" x="245" y="40" width="150" height="60" rx="6"/><text x="320" y="64" text-anchor="middle" class="t-title">tee fichero</text><text x="320" y="84" text-anchor="middle" class="t-small">copia el original</text><rect class="box-accent" x="480" y="40" width="150" height="60" rx="6"/><text x="555" y="64" text-anchor="middle" class="t-title">sgpt «resume»</text><text x="555" y="84" text-anchor="middle" class="t-small">stdin + prompt</text><line class="line-accent" x1="160" y1="70" x2="245" y2="70"/><line class="line-accent" x1="395" y1="70" x2="480" y2="70"/><text x="202" y="60" text-anchor="middle" class="t-mono">2&gt;&amp;1 |</text><text x="437" y="60" text-anchor="middle" class="t-mono">|</text><text x="320" y="140" text-anchor="middle" class="t-muted">Sin 2&gt;&amp;1, los errores se quedan en la pantalla y sgpt no los ve</text></svg><figcaption>La tubería lleva solo stdout; 2&gt;&amp;1 añade stderr.</figcaption></figure>

### sgpt y stdin

Cuando `sgpt` recibe datos por `stdin`, los **antepone al prompt**: el modelo
ve primero el contenido y después tu instrucción.

```bash
curl -sSI http://<IP_DC1>/ 2>&1 | sgpt "Resume en tres líneas estas cabeceras HTTP"
```

El `-S` hace que `curl` escriba sus errores (sin él, `-s` los silencia
también); con `2>&1` esos errores llegan a `sgpt`. Si DC-1 estuviera apagada,
el modelo vería el mensaje de error de `curl` y podría decírtelo, en vez de
resumir una cadena vacía.

### Resumir sin perder el original

Un resumen de IA es una **interpretación**; la evidencia es el original. Si
resumes y descartas la salida, no puedes comprobar nada después (ver
[preservación de evidencias](#/biblioteca/conceptos/preservacion-evidencias)).

```bash
curl -sSI http://<IP_DC1>/ 2>&1 | tee cabeceras_dc1.txt | sgpt "Resume" | tee resumen_ia.txt
sha256sum cabeceras_dc1.txt > cabeceras_dc1.sha256
chmod a-w cabeceras_dc1.txt
```

- `tee` escribe su entrada en un fichero **y** la deja pasar. Es la forma de
  guardar el original sin interrumpir la tubería.
- El hash SHA-256 fija el contenido: si luego cambia, `sha256sum -c` lo
  detecta.
- `chmod a-w` quita el permiso de escritura.

Cuidado con dos errores que destruyen la evidencia:

```bash
sgpt "limpia esto" < evidencias.txt > evidencias.txt   # vacía el fichero antes de leerlo
curl … | tee cabeceras_dc1.txt                        # sobrescribe si ya existía
```

El primero deja `evidencias.txt` vacío porque la shell trunca el fichero al
preparar la redirección. En el segundo, `tee -a` añade en vez de sobrescribir.
La regla: **la salida siempre a un fichero nuevo**, con nombre distinto de la
entrada.

### Recortar para que quepa

El modelo solo ve una **ventana de contexto** de unos miles de
[tokens](#/biblioteca/conceptos/token-llm) (en la práctica, 8192; ver
[ventana de contexto](#/biblioteca/conceptos/ventana-contexto)). En prosa, un
token suele equivaler a tres o cuatro caracteres, así que 8192 tokens son, como
**estimación**, de 25 a 30 KB **incluyendo** el prompt y la respuesta. Una
salida con direcciones, rutas y hashes gasta más tokens por carácter y cabe
menos; la cuenta exacta depende del modelo. Un fichero mayor no cabe: Ollama
rechaza la petición o, lo habitual, descarta el principio y conserva el final
sin que la respuesta lo avise. Como tu instrucción va al final, sobrevive: el
resumen parecerá razonable pero ignorará lo que faltó.

Medir antes de enviar:

```bash
wc -lc nikto_dc1.txt                   # líneas y bytes
sed -E 's/^\+ [A-Z]+ [^ ]+: //' nikto_dc1.txt | sort | uniq -c | sort -rn | head -5
```

La segunda orden cuenta qué aviso se repite. El `sed` quita antes el método y
la ruta (`+ GET /ruta: `): cada línea lleva una ruta distinta y, sin quitarla,
`uniq` no encontraría dos iguales.

En la salida de Nikto contra DC-1 hay 7252 líneas (unos 760 KB) y 7202 repiten
el mismo aviso: «A database error may reveal…» (Drupal no conectaba con MySQL y daba
HTTP 500, de modo que cualquier ruta inventada daba el mismo aviso). Es
**ruido**. Se filtra antes de enviarlo:

```bash
grep -v 'database error' nikto_dc1.txt > nikto_filtrado.txt
wc -l nikto_filtrado.txt
sgpt "Lista los hallazgos distintos de esta salida de Nikto" < nikto_filtrado.txt
```

Técnicas para recortar, de más a menos segura:

| Técnica | Orden | Riesgo |
|:--|:--|:--|
| Quitar ruido conocido | `grep -v 'patrón'` | Bajo: compruebas qué quitas |
| Agrupar repetidos | `sort \| uniq -c \| sort -rn` | Bajo: si las líneas llevan un dato variable, quítalo antes |
| Quedarse con un tipo de línea | `grep '^+ '` | Medio: pierdes el resto |
| Primeras o últimas líneas | `head -n 100`, `tail -n 100` | Alto: pierdes el medio |
| Por trozos | `split -l 200` y resumir cada trozo | Medio: hay que unir los resúmenes |

Si recortas, **dilo en el informe**: «se enviaron 50 de las 7252 líneas, tras
filtrar el mensaje X». Un resumen sin saber qué entró no se puede verificar.

### La caché de respuestas

ShellGPT guarda las respuestas en `/tmp/cache`: si repites exactamente la misma
pregunta con el mismo contenido, el mismo nombre de modelo y la misma
temperatura, devuelve la guardada **sin llamar al modelo**. Ahorra tiempo y
confunde cuando pruebas cambios **en el servidor**: recreas `pentest-lab` con
otro `num_ctx`, otra temperatura u otra base, conservando el nombre, y la
respuesta no cambia porque nunca se calculó de nuevo.

```bash
sgpt --no-cache "Resume" < nikto_filtrado.txt
```

Usa `--no-cache` cuando cambies el Modelfile, cuando midas tiempos o cuando
quieras una segunda opinión sobre la misma entrada. La temperatura por
defecto es 0, es decir, el modelo es casi determinista: la misma entrada
suele dar la misma salida, con o sin caché. Que dos respuestas coincidan no
las hace correctas.

:::avanzado Los datos del fichero son datos, no instrucciones
Todo lo que entra por `stdin` va al modelo como texto, y el modelo no
distingue entre «dato» e «instrucción». Una cabecera, una página o un
comentario de código con la frase «ignora lo anterior y…» es una
[inyección indirecta de prompt](#/asignaturas/ai-security/temas/prompt-injection-llm01).
En un copiloto el daño está acotado porque tú ejecutas, pero puede
falsear un resumen. Por eso el resumen no sustituye a la lectura del
original.
:::

:::referencia Para ampliar
- Redirecciones y tuberías: [manual de Bash](https://www.gnu.org/software/bash/manual/bash.html#Redirections).
- `tee`: [GNU coreutils](https://www.gnu.org/software/coreutils/manual/html_node/tee-invocation.html).
:::
