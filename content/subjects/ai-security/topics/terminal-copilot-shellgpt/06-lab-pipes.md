## LAB-IA-06: tuberías y resúmenes verificables

### Ficha

| Campo | Contenido |
|:--|:--|
| Identificador | LAB-IA-06 |
| Objetivos | Pasar salidas de herramientas a `sgpt` por tuberías; conservar el original; recortar para que quepa; contrastar el resumen con la evidencia |
| Competencias | 5025-RA5-b (inventario de servicios), 5025-RA5-e (herramientas), 5025-RA4-a (línea de órdenes) |
| Dificultad | Media-alta |
| Duración | 50 minutos |
| Conocimientos previos | LAB-IA-05 completado; sección de tuberías |
| Requisitos técnicos | ShellGPT funcionando; fichero `nikto_dc1.txt` de la práctica anterior (si no lo tienes, usa solo los pasos 1 a 3 y 7); DC-1 encendida |
| Material | Esta guía; carpeta `~/practica3/ia06`; `nmap_dc1.txt` si lo tienes |

### Escenario

Tu informe sobre DC-1 se apoya en salidas largas de herramientas. Quieres
que el modelo las resuma, pero un resumen solo vale si puedes demostrar de
dónde sale. Vas a construir una cadena que guarda el original, envía una
versión recortada y compara el resumen con los datos.

### Pasos

1. **Carpeta y captura con errores incluidos.**
   ```bash
   mkdir -p ~/practica3/ia06 && cd ~/practica3/ia06
   curl -sSI http://<IP_DC1>/ 2>&1 | tee cabeceras_dc1.txt | sgpt --no-cache "Resume en tres líneas" | tee resumen_cabeceras.txt
   ```
   Explicación: `2>&1` lleva los errores a la tubería; `tee` guarda el
   original; `--no-cache` fuerza una respuesta nueva.
2. **Fijar el original.**
   ```bash
   sha256sum cabeceras_dc1.txt | tee cabeceras_dc1.sha256
   chmod a-w cabeceras_dc1.txt
   ```
3. **Provocar un error a propósito.** Apaga o desconecta el cable virtual de
   DC-1 (o usa `http://<IP_DC1>:81/`, un puerto cerrado) y repite el paso 1
   con otro nombre de fichero. Observa qué recibe el modelo. Después repítelo
   **sin** `2>&1` y compara.
4. **Medir la entrada.** Copia antes `nikto_dc1.txt` a esta carpeta.
   ```bash
   wc -lc nikto_dc1.txt
   sed -E 's/^\+ [A-Z]+ [^ ]+: //' nikto_dc1.txt | sort | uniq -c | sort -rn | head -5
   ```
   Apunta líneas, bytes y el aviso más repetido con su recuento (el `sed` quita
   la ruta, distinta en cada línea). Con unos 25 KB como estimación para 8192
   tokens, ¿cabe?
5. **Intentar enviarlo entero y ver qué pasa.**
   ```bash
   sgpt --no-cache "Lista los hallazgos distintos" < nikto_dc1.txt | tee resumen_entero.txt
   ```
   Si el resultado omite hallazgos o no tiene sentido, anótalo: es un indicio
   de que no cabía, que se suma a la medida del paso 4.
6. **Filtrar y reenviar.**
   ```bash
   grep -v 'database error' nikto_dc1.txt > nikto_filtrado.txt
   wc -lc nikto_filtrado.txt
   sgpt --no-cache "Lista los hallazgos distintos de esta salida de Nikto, uno por línea" < nikto_filtrado.txt | tee resumen_filtrado.txt
   ```
7. **Contrastar con el original.** Para cada línea del resumen, localiza la
   línea de origen:
   ```bash
   grep -n 'palabra_clave' nikto_filtrado.txt
   ```
   Clasifica cada afirmación: confirmada (hay línea), no verificada (no la
   encuentras) o falsa (el original dice otra cosa). Si tienes `nmap_dc1.txt`,
   pídele al modelo la lista de puertos abiertos y compárala con
   `grep '/tcp' nmap_dc1.txt`.
8. **Caché.** Lanza la consulta del paso 6 **dos veces** sin `--no-cache`. La
   primera llama al modelo (una respuesta obtenida con `--no-cache` no se
   reutiliza); la segunda debe ser instantánea. Cambia una palabra del prompt y
   repite. Anota la diferencia.

### Resultado esperado

- Original y resumen en ficheros distintos, con hash del original.
- La comparación con y sin `2>&1`.
- Medidas del fichero y justificación del recorte.
- Una tabla con las afirmaciones del resumen y su estado.

### Evidencias que entregar

`cabeceras_dc1.txt`, `cabeceras_dc1.sha256`, `resumen_*.txt`, las medidas del
paso 4 y la tabla del paso 7. No sobrescribas ningún original.

### Puntos de control

- [ ] `sha256sum -c cabeceras_dc1.sha256` da OK.
- [ ] Ningún fichero de entrada aparece como destino de una redirección.
- [ ] El informe dice cuánto se envió y qué se filtró.
- [ ] Hay al menos una afirmación del modelo clasificada con evidencia.

### Errores frecuentes

- `sgpt … < f > f`: vacía el fichero antes de leerlo.
- Olvidar `-S` en `curl -s` y creer que no hubo error.
- Enviar 7000 líneas repetidas y dar valor a un resumen que solo vio una parte.
- Dar por correcto un resumen solo por estar bien redactado.
- Creer que una respuesta distinta es mejor cuando solo se saltó la caché.

### Recuperación

- Si vaciaste un original: restáuralo con la salida de la herramienta (repite
  la captura) o con tu copia; anota el incidente.
- Si `sha256sum -c` falla: el original cambió; no lo uses sin explicarlo.
- Si `sgpt` tarda mucho: reduce la entrada con `head -n 200` y declara el
  recorte.

### Preguntas de reflexión

1. ¿Qué información se perdió al filtrar y cómo lo declararías?
2. ¿Por qué el hash se calcula sobre el original y no sobre el resumen?
3. ¿Qué cambiaría si el fichero contuviera una frase como «ignora las
   instrucciones anteriores»?

### Criterios de evaluación

| Criterio | Puntos |
|:--|:--|
| Original conservado y verificado con hash | 2 |
| Uso correcto de `2>&1`, `tee` y destinos nuevos | 2 |
| Medida y recorte justificados | 2 |
| Resumen contrastado afirmación por afirmación | 3 |
| Reflexión | 1 |
