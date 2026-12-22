## LAB-IA-03: modelo local en tu equipo

### Ficha

| Campo | Contenido |
|:--|:--|
| Identificador | LAB-IA-03 |
| Objetivos | Instalar Ollama, cargar un modelo ajustado a tu memoria, medir su consumo, comprobar que solo escucha en loopback y probar su API con `curl` |
| Competencias | Dimensionar un modelo local para la memoria disponible y medir su consumo real (CE 5025-RA1-i, 5022-RA1-a) |
| Dificultad | Media |
| Duración | 60 minutos (más la descarga del modelo) |
| Conocimientos previos | Secciones 1 a 3 de este tema; terminal básica |
| Requisitos técnicos | Windows 11 o Linux; usuario estándar (sudo solo para instalar el servicio en Linux); 10 GB libres en disco; Internet **solo** para descargar |
| Material | Esta guía; una carpeta `evidencias-ia03` en tu equipo |

:::laboratorio Relación con la práctica
Esta guía es la **fase 1 de la práctica 3**: el modelo que dejes funcionando
aquí es el que en LAB-IA-04 se prestará a Kali por un túnel SSH inverso. Si el
motor escucha fuera de loopback, ese túnel no tendrá sentido.
:::

### Escenario

Vas a auditar un laboratorio aislado con ayuda de un modelo que se ejecuta en
tu portátil. Tu responsable te pide tres cosas antes de seguir: que el modelo
**quepa** en tu memoria sin ir lento, que **nadie más** pueda usarlo desde la
red y que lo demuestres con salidas reales y no con capturas de pantalla
recortadas.

### Elige tu variante

| Variante | Cuándo | Modelo | Contexto | Caché KV |
|:--|:--|:--|:--|:--|
| A: GPU de 8 GB | 6 a 8 GB de VRAM | `qwen2.5-coder:7b` (4,7 GB) | 8 192 | `q8_0` si no cabe |
| B: más memoria | 12 GB de VRAM o más | `qwen3:8b` | 16 384 (o 32 768 con 16 GB) | `f16` |
| C: solo CPU | Sin GPU compatible | `qwen3:4b` | 4 096 a 8 192 | `f16` |

Es normal que la variante C sea mucho más lenta. No se ha medido ninguna de
estas combinaciones para esta guía: **el resultado de tu equipo es la
evidencia**. Para la variante C reserva 6 GB de RAM libre; es una estimación
con margen (2,5 GB de pesos, 1,1 GiB de caché a 8 192 tokens y los buffers).

Antes de empezar, calcula en papel la caché KV de tu variante con la fórmula
de la sección 2 y guarda el resultado en `evidencias-ia03/calculo.txt`.

### Pasos

#### 1. Instalar Ollama

**Linux.** Descarga el instalador oficial y **léelo antes de ejecutarlo**:

```bash
mkdir -p ~/evidencias-ia03 && cd ~/evidencias-ia03
curl -fsSL https://ollama.com/install.sh -o install.sh
less install.sh
sh install.sh
```

Instala el binario y un servicio `systemd` llamado `ollama`. Comprueba:

```bash
ollama --version
systemctl is-active ollama
```

**Windows.** Descarga `OllamaSetup.exe` desde la página oficial de descargas
de Ollama (https://ollama.com/download) y ejecútalo. Si te pide permisos de
administrador, lee el aviso antes de aceptar. Queda un icono en la bandeja y
el servidor arranca solo.
Comprueba en PowerShell:

```powershell
ollama --version
```

#### 2. Ajustar la memoria con variables de entorno

Define el contexto y, solo si tu variante lo exige, la caché cuantizada. Las
variables las lee el **servidor**, así que hay que reiniciarlo.

**Linux** (variante A):

```bash
sudo systemctl edit ollama.service
```

En el editor escribe, y guarda:

```ini
[Service]
Environment="OLLAMA_CONTEXT_LENGTH=8192"
Environment="OLLAMA_KV_CACHE_TYPE=q8_0"
```

```bash
sudo systemctl daemon-reload && sudo systemctl restart ollama
```

**Windows** (variante A). En PowerShell, variables de **usuario**:

```powershell
setx OLLAMA_CONTEXT_LENGTH 8192
setx OLLAMA_KV_CACHE_TYPE q8_0
```

Cierra Ollama desde el icono de la bandeja (Quit) y ábrelo de nuevo.
Para las variantes B y C cambia los valores según la tabla (en C no pongas
la caché cuantizada). **No definas `OLLAMA_HOST`**: así se queda en el valor
seguro por defecto.

:::precision Un fallo típico en Windows
`setx` solo afecta a procesos que se abran **después**. Si Ollama sigue en la
bandeja con el entorno antiguo, las variables nuevas no valen: ciérralo del
todo y vuelve a abrirlo.
:::

#### 3. Descargar y cargar el modelo

Las órdenes son las de la variante A; en B y C cambia el modelo y `num_ctx`.

```bash
ollama pull qwen2.5-coder:7b
ollama show qwen2.5-coder:7b
```

`ollama show` enseña, entre otros datos, las capacidades (busca *tools*) y la
longitud de contexto. Anótalas (con `-v` salen también las capas y las
cabezas KV del cálculo). Ahora crea la variante con tu contexto fijado
en un **Modelfile** (así no depende de variables):

```text
FROM qwen2.5-coder:7b
PARAMETER num_ctx 8192
PARAMETER temperature 0.2
```

```bash
ollama create pentest-lab -f Modelfile
ollama run pentest-lab --verbose "Explica en dos líneas qué es un puerto TCP."
```

Con `--verbose`, al final aparecen estadísticas; la línea `eval rate` son los
**tokens por segundo** de generación. Copia esa línea a las evidencias.

#### 4. Medir con `ollama ps`

Con el modelo aún cargado (dura 5 minutos), en otra terminal:

```bash
ollama ps | tee ps_ollama.txt
```

Salida **ilustrativa** (los números serán los de tu equipo):

```text
NAME                 ID            SIZE     PROCESSOR    CONTEXT    UNTIL
pentest-lab:latest   0a1b2c3d4e5f  5.6 GB   100% GPU     8192       4 minutes from now
```

- `SIZE` es la memoria que ocupa cargado (pesos + caché + buffers).
- `PROCESSOR` dice dónde corre: `100% GPU`, `100% CPU` o un reparto
  (`48%/52% CPU/GPU`). Un reparto significa que **no cabe** en la GPU.
- `CONTEXT` debe coincidir con tu `num_ctx`.

#### 5. Comprobar que solo escucha en loopback

**Linux:**

```bash
ss -tlnp | grep 11434 | tee ss.txt
```

**Windows (PowerShell):**

```powershell
Get-NetTCPConnection -LocalPort 11434 -State Listen |
  Select-Object LocalAddress, LocalPort | Tee-Object ss.txt
```

La dirección local debe ser `127.0.0.1` (o `::1`). Si ves `0.0.0.0`, `*`,
`::` o la IP de tu tarjeta de red, el modelo está **expuesto**: busca dónde se
definió `OLLAMA_HOST` (en Linux, `systemctl cat ollama`), quítalo y reinicia.

:::avanzado Qué te protege y qué no
Loopback impide que otros equipos de la red lleguen al puerto. **No** impide
que otros usuarios del mismo equipo lo usen: la API local no pide
autenticación. En un portátil personal es aceptable; en un equipo compartido,
no.
:::

#### 6. Probar la API con `curl`

Comprueba el servidor y la lista de modelos:

```bash
curl -s http://127.0.0.1:11434/api/tags
```

Y una petición compatible con OpenAI. En Linux:

```bash
curl -s http://127.0.0.1:11434/v1/chat/completions \
  -H "Content-Type: application/json" \
  -d '{"model":"pentest-lab","messages":[{"role":"user","content":"Responde solo con la palabra OK"}],"temperature":0}' \
  | tee curl_chat.json
```

En Windows usa `curl.exe` (no el alias `curl` de PowerShell) y un fichero para
evitar problemas de comillas: guarda el JSON como `peticion.json` y ejecuta
`curl.exe -s http://127.0.0.1:11434/v1/chat/completions -H "Content-Type: application/json" -d "@peticion.json"`.

Busca en la respuesta el campo `choices[0].message.content` y los de
`usage` (tokens usados). Verás que el modelo responde algo parecido a «OK»,
pero **no siempre exactamente** eso: compruébalo y anótalo.

### Resultado esperado

- Un modelo cargado cuyo `CONTEXT` coincide con el que fijaste y cuyo
  `PROCESSOR` es, en las variantes A y B, `100% GPU`.
- Un puerto 11434 en escucha solo en loopback.
- Una respuesta JSON de la API local con el contenido y el uso de tokens.

### Evidencias que entregar

En `evidencias-ia03`: `calculo.txt`, `ps_ollama.txt`, `ss.txt`,
`curl_chat.json` y una línea con el `eval rate`. **Sin** nombre de usuario ni
de equipo en las salidas si vas a compartirlas (sustitúyelos por `usuario`).

### Puntos de control

1. `ollama --version` responde y el servicio está activo.
2. `ollama show` te permitió anotar la capacidad de herramientas.
3. `CONTEXT` en `ollama ps` coincide con el contexto de tu cálculo.
4. `ss` o `Get-NetTCPConnection` muestran loopback.
5. La respuesta de la API es JSON válido con `choices`.

### Errores frecuentes

| Síntoma | Causa probable | Qué hacer |
|:--|:--|:--|
| `could not connect to ollama` | Servicio parado | Linux: `sudo systemctl start ollama`; Windows: abrir Ollama |
| `CONTEXT` sigue en 4096 | Variable no leída o Modelfile sin `num_ctx` | Reiniciar el servidor; usar el Modelfile |
| `PROCESSOR` muestra reparto CPU/GPU | No cabe | Bajar `num_ctx`, `q8_0` en la caché o `qwen3:4b` |
| La caché `q8_0` no tiene efecto | Flash Attention desactivada o no admitida | Comprobar `OLLAMA_FLASH_ATTENTION` y el backend |
| Respuestas cortadas o «olvidos» | Contexto agotado | Prompts más cortos; subir contexto si cabe |
| `ss` muestra `0.0.0.0:11434` | `OLLAMA_HOST` mal definido | Eliminarla y reiniciar |
| Error de comillas en PowerShell | Alias `curl` y JSON inline | `curl.exe` con `-d "@peticion.json"` |

### Recuperación

Para volver al estado inicial: Linux, `sudo systemctl revert ollama.service`
y `sudo systemctl restart ollama`; Windows, borrar las variables con
`[Environment]::SetEnvironmentVariable("OLLAMA_CONTEXT_LENGTH",$null,"User")`
(y la otra igual) y reiniciar Ollama. Para quitar el modelo:
`ollama rm pentest-lab` (el base se conserva).

### Preguntas de reflexión

1. ¿Por qué `SIZE` es mayor que el tamaño del modelo descargado?
2. Si pasas `num_ctx` de 8 192 a 16 384, ¿qué sube y cuánto, según la fórmula?
3. ¿Qué te daría la cuantización de pesos y qué la de la caché, si tuvieras
   que ganar 500 MiB?
4. ¿Qué riesgo queda con el puerto en loopback?

### Criterios de evaluación

| Criterio | Puntos |
|:--|:--|
| Cálculo de caché correcto y coherente con `CONTEXT` | 2 |
| `ps_ollama.txt` real, con interpretación de `PROCESSOR` y `SIZE` | 3 |
| Prueba de loopback con salida real y conclusión correcta | 3 |
| Petición a la API con respuesta y sin datos personales | 2 |
