## Contexto, memoria y cuantización

### Ventana de contexto

La **[ventana de contexto](#/biblioteca/conceptos/ventana-contexto)** es el
número máximo de tokens que el modelo puede tener presentes a la vez: tu
pregunta, las instrucciones, el historial y la respuesta que está generando.
Si te pasas, el motor descarta lo más antiguo (o falla) y el modelo «olvida»
el principio.

Dos números distintos que se confunden:

- **Contexto máximo del modelo**: lo que su arquitectura admite (por ejemplo
  40 960 tokens en `qwen3:8b`, 32 768 en `qwen2.5-coder:7b`).
- **Contexto configurado** en el motor (`num_ctx`): lo que reservas de
  verdad. Ollama usa 4 096 por defecto en equipos con menos de 24 GiB de
  VRAM. Subirlo cuesta memoria.

La documentación de Ollama recomienda al menos 64 000 tokens para agentes y
herramientas de código. Con 8 GB de memoria de vídeo hay que aceptar 8 192
y tareas cortas: es una limitación real, no un fallo de configuración.

### La caché KV

Para generar cada token nuevo, el modelo necesita las «claves» (K) y los
«valores» (V) que calculó para **todos los tokens anteriores**. Recalcularlas
cada vez sería carísimo, así que las guarda en memoria: es la
**[caché KV](#/biblioteca/conceptos/kv-cache)**. Crece con cada token del
contexto y se suma a los pesos del modelo.

Cada capa del modelo guarda, por cada token, una K y una V por cada cabeza de
atención «de clave-valor». Por tanto:

```text
valores por token = 2 × capas × cabezas_KV × tamaño_de_cabeza
bytes por token   = valores por token × bytes por valor
memoria total     = bytes por token × tokens de contexto
```

El 2 es por K y V. Los datos (capas, cabezas KV, tamaño de cabeza) salen de
su `config.json` o de `ollama show -v <modelo>` (campos `block_count`,
`attention.head_count_kv` y `attention.key_length`; sin `-v` no aparecen). Si
falta el último, el tamaño de cabeza es `embedding_length` entre `head_count`.

#### Cálculo paso a paso: `qwen3:8b`

Datos: 36 capas, 8 cabezas KV, tamaño de cabeza 128, caché en f16 (2 bytes).

1. Valores por token: 2 × 36 × 8 × 128 = **73 728**.
2. Bytes por token: 73 728 × 2 = **147 456 B** = 144 KiB.
3. Con 8 192 tokens: 147 456 × 8 192 = 1 207 959 552 B = 1 152 MiB
   (**1,125 GiB**).
4. Con 32 768 tokens: 4 × 1 152 = **4 608 MiB** (4,5 GiB).

La memoria crece **linealmente**: el doble de contexto, el doble de caché.
Súmale ~5 GB de pesos y se ve por qué 32 768 tokens ya no caben en una
tarjeta de 8 GB, pero 8 192 sí.

#### Segundo ejemplo: `qwen2.5-coder:7b`

Datos: 28 capas, 4 cabezas KV, tamaño de cabeza 128.

1. Valores por token: 2 × 28 × 4 × 128 = 28 672.
2. Bytes por token en f16: 28 672 × 2 = **57 344 B** = 56 KiB.
3. Con 32 768 tokens: 57 344 × 32 768 = 1 792 MiB (1,75 GiB).

Tiene la mitad de cabezas KV que `qwen3:8b` (4 frente a 8) y menos capas, así
que su caché es menor a igual contexto. Los dos usan *grouped-query attention*:
varias cabezas de consulta comparten una de clave-valor para ahorrar memoria.

:::avanzado Qué más ocupa memoria
La huella real de un modelo cargado es **pesos + caché KV + buffers de
cálculo**. Los buffers dependen del motor y de la tarjeta, y `OLLAMA_NUM_PARALLEL`
**multiplica** el contexto reservado (cada petición simultánea necesita su
propio espacio). Por eso la fórmula da un mínimo y lo que cuenta es lo que
mide `ollama ps`.
:::

### Cuantización de pesos y cuantización de la caché

**[Cuantizar](#/biblioteca/conceptos/cuantizacion)** es guardar números con
menos bits a cambio de perder algo de precisión. Se puede hacer en **dos
sitios distintos**, que no hay que confundir:

| | Cuantización de **pesos** | Cuantización de la **caché KV** |
|:--|:--|:--|
| Qué reduce | El tamaño del modelo en disco y en memoria | La memoria que crece con el contexto |
| Cuándo se decide | Al elegir el fichero del modelo (`Q4_K_M`, `Q8_0`) | Al arrancar el motor (`OLLAMA_KV_CACHE_TYPE`) |
| Ejemplo | 8B: de ~16 GB (FP16) a ~5 GB (Q4_K_M) | f16 a `q8_0`: la caché pasa a ~1/2 |
| Pérdida | Moderada en 4 bits | `q8_0` muy pequeña; `q4_0` mayor |

En Ollama, `OLLAMA_KV_CACHE_TYPE` admite `f16` (por defecto), `q8_0`
(aprox. la mitad de memoria) y `q4_0` (aprox. la cuarta parte). Es un ajuste
**global** del servidor (afecta a todos los modelos) y **necesita Flash
Attention**.

Ejemplo con `qwen3:8b` a 8 192 tokens: f16 son 1 152 MiB y `q8_0` son
**612 MiB**. La razón no es exactamente 1/2: `q8_0` guarda bloques de 32
valores con 34 bytes (32 de datos y 2 de escala), es decir 34/64 = 0,53125
del tamaño f16: 1 152 × 0,53125 = 612.

:::precision Cuantizar pesos no reduce la caché
Un error habitual es pensar que descargar la versión Q4 del modelo también
encoge la caché KV. No: la caché se guarda en f16 salvo que configures
`OLLAMA_KV_CACHE_TYPE`. Y al revés: cuantizar la caché no hace más pequeño el
fichero del modelo.
:::

### Flash Attention

La atención compara cada token con todos los anteriores. Una implementación
ingenua construye una tabla de n × n puntuaciones, que crece con el
**cuadrado** del contexto. **[Flash Attention](#/biblioteca/conceptos/flash-attention)**
calcula lo mismo por bloques pequeños que caben en la memoria rápida de la
GPU, sin guardar la tabla entera. Resultado: **el mismo resultado matemático**
(es exacta, no una aproximación), menos memoria y, normalmente, más
velocidad.

En Ollama se activa sola si el backend la admite; `OLLAMA_FLASH_ATTENTION=1`
la fuerza y `=0` la desactiva. Importa en este tema por una razón: sin ella
no se puede cuantizar la caché.

<figure class="diagram"><svg viewBox="0 0 640 170" role="img" aria-labelledby="mem-t mem-d"><title id="mem-t">Memoria de un modelo cargado</title><desc id="mem-d">Una barra con tres partes: pesos del modelo, caché KV que crece con el contexto y buffers de cálculo, dentro del límite de la memoria disponible.</desc><text x="320" y="20" text-anchor="middle" class="t-title">Memoria de vídeo disponible (8 GB)</text><rect class="box-accent" x="20" y="35" width="360" height="50" rx="4"/><text x="200" y="65" text-anchor="middle">Pesos (cuantización Q4: ~5 GB)</text><rect class="box-warn" x="380" y="35" width="140" height="50" rx="4"/><text x="450" y="65" text-anchor="middle">Caché KV</text><rect class="box-info" x="520" y="35" width="100" height="50" rx="4"/><text x="570" y="65" text-anchor="middle" class="t-small">Buffers</text><text x="450" y="110" text-anchor="middle" class="t-muted t-small">crece con el contexto (num_ctx)</text><text x="320" y="145" text-anchor="middle" class="t-muted t-small">Si la suma supera el límite, parte del modelo pasa a la RAM y la velocidad cae</text></svg><figcaption>Los pesos son fijos; la caché KV depende del contexto y se puede reducir cuantizándola; los buffers dependen del motor. Las proporciones son ilustrativas.</figcaption></figure>

### Qué ocurre cuando no cabe

Si pesos + caché superan la memoria de la GPU, Ollama reparte las capas entre
GPU y CPU. El modelo sigue funcionando pero **mucho más lento**, porque la
CPU y la RAM son más lentas. `ollama ps` lo muestra en la columna
`PROCESSOR` (por ejemplo `48%/52% CPU/GPU`). Soluciones, de más a menos
recomendable: bajar `num_ctx`, cuantizar la caché a `q8_0`, elegir un modelo
más pequeño o una cuantización de pesos más agresiva.

:::ampliacion Un dato medido
En una RTX 5080 de 16 GB, un modelo de 9B en Q4_K_M con `num_ctx` 8192 ocupó
unos 6,8 GB y generó unos 145 tokens por segundo. Es **un ejemplo de un
equipo concreto**: cada tarjeta, controlador y versión da otra cifra. Mide el
tuyo con `ollama ps` y `ollama run --verbose`.
:::

### Para ampliar

- [Preguntas frecuentes de Ollama: contexto, Flash Attention y caché KV](https://docs.ollama.com/faq).
- [Flash Attention (artículo original)](https://arxiv.org/abs/2205.14135).
