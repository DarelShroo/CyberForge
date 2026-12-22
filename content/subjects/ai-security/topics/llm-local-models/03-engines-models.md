## Motores locales y elección de modelo

### Motor, modelo y API

Un **[modelo local](#/biblioteca/conceptos/modelo-local)** es un fichero de
pesos que se ejecuta en tu propio equipo, sin enviar el texto a un servicio
externo. Para usarlo necesitas un **motor de inferencia**: el programa que
carga los pesos, gestiona la memoria y atiende peticiones. Tres opciones:

| Motor | Qué es | API local por defecto |
|:--|:--|:--|
| [Ollama](#/biblioteca/conceptos/ollama) | Servicio con catálogo de modelos y orden `ollama` | `http://127.0.0.1:11434` |
| [LM Studio](#/biblioteca/conceptos/lm-studio) | Aplicación gráfica; `lms server start` arranca el servidor | `http://127.0.0.1:1234/v1` |
| [llama-server](#/biblioteca/conceptos/llama-server) | Servidor del proyecto llama.cpp; se configura por parámetros | `127.0.0.1`; puerto con `--port` (el valor por defecto depende de la versión) |

Los tres pueden ofrecer una **[API compatible con OpenAI](#/biblioteca/conceptos/api-compatible-openai)**:
la misma forma de petición HTTP (`POST /v1/chat/completions` con un JSON de
mensajes) que usa el servicio comercial. Así, ShellGPT, OpenCode u otro
cliente se configuran con una dirección distinta y no se enteran de qué motor
hay detrás. Ollama además tiene su API propia (`/api/…`).

```bash
curl http://127.0.0.1:11434/v1/chat/completions \
  -H "Content-Type: application/json" \
  -d '{"model":"qwen3:4b","messages":[{"role":"user","content":"Di hola"}]}'
```

Ajustes equivalentes entre motores:

| Qué | Ollama | llama-server |
|:--|:--|:--|
| Contexto | `num_ctx` o `OLLAMA_CONTEXT_LENGTH` | `-c 8192` |
| Cuantizar la caché | `OLLAMA_KV_CACHE_TYPE=q8_0` | `-ctk q8_0 -ctv q8_0` |
| Flash Attention | automática; `OLLAMA_FLASH_ATTENTION` | automática; `-fa on` u `off` |
| Dónde escucha | `OLLAMA_HOST` (por defecto `127.0.0.1:11434`) | `--host` |

:::precision Seguridad: «local» no significa «inaccesible»
Ollama escucha por defecto solo en loopback. Basta poner `OLLAMA_HOST=0.0.0.0`
(o el equivalente `--host 0.0.0.0` en llama-server) para que cualquiera de la
red use tu GPU y tu modelo, **sin autenticación**. Y nadie te avisa: sigue
funcionando. Por eso la guía de laboratorio comprueba el puerto con `ss`.
:::

### Variables de Ollama que importan aquí

| Variable | Efecto |
|:--|:--|
| `OLLAMA_HOST` | Dirección y puerto donde escucha |
| `OLLAMA_CONTEXT_LENGTH` | Contexto por defecto (4 096 si hay < 24 GiB de VRAM) |
| `OLLAMA_KV_CACHE_TYPE` | `f16`, `q8_0` o `q4_0`; global; exige Flash Attention |
| `OLLAMA_FLASH_ATTENTION` | `1` fuerza, `0` desactiva |
| `OLLAMA_NUM_PARALLEL` | Peticiones simultáneas; multiplica el contexto reservado |
| `OLLAMA_NO_CLOUD` | `1` desactiva las funciones en la nube |

El modelo permanece cargado 5 minutos tras la última petición
(`keep_alive`) y luego libera la memoria.

### Modelfile

Un **[Modelfile](#/biblioteca/conceptos/modelfile)** es un fichero de texto
que define una variante de un modelo: base, parámetros e instrucciones.
Ejemplo:

```text
FROM qwen2.5-coder:7b
PARAMETER num_ctx 8192
PARAMETER temperature 0.2
SYSTEM Eres un asistente de auditoría. Responde de forma concisa y no inventes datos.
```

Se crea con `ollama create pentest-lab -f Modelfile` y se usa como
`pentest-lab`. No descarga pesos nuevos: reutiliza los del modelo base y
guarda solo los ajustes. La línea `SYSTEM` es un **prompt**: orienta al
modelo, pero **no es un control de seguridad** (se tratará en el tema de
inyección de prompts).

### Criterios para elegir un modelo

1. **Herramientas (*tool calling*)**. Un agente necesita que el modelo emita
   llamadas a funciones. `ollama show <modelo>` lista las capacidades
   (*capabilities*). Que la plantilla admita herramientas **no garantiza
   llamadas fiables**: hay que probarlas con una tarea real.
2. **Licencia**. Apache-2.0 permite uso y redistribución con pocas
   condiciones. Otras (por ejemplo los Gemma Terms of Use) imponen condiciones
   de uso. Lee la licencia de la ficha del modelo y de su base.
3. **Contexto**. El máximo del modelo y el que cabe en tu memoria
   (sección anterior).
4. **Memoria**. Pesos + caché KV + buffers frente a tu VRAM o RAM. Deja
   margen: el sistema operativo y el navegador también usan la GPU.
5. **Procedencia**. Un modelo publicado por un tercero es un fichero que
   nadie te ha revisado: mira la base, la licencia y quién lo sube. Un modelo «sin
   restricciones» no es por eso más capaz: ausencia de restricciones no es
   calidad.

### Modelos del material original: qué se comprobó

Comprobado el 2026-12-21 en las fichas públicas de los catálogos. **No se
ejecutó ninguno de estos modelos** para este tema: lo que sigue es lo que
dicen las fichas, no una medición.

| Modelo | Lo que se pudo comprobar | Lo que no |
|:--|:--|:--|
| `huihui_ai/qwen3-abliterated:8b` (5,0 GB) y `:4b` (2,5 GB) | Existen en Ollama; contexto 40K; base Qwen3, Apache-2.0 | Que su calidad iguale a la del original; el comportamiento con herramientas |
| `qwen2.5-coder:7b` (4,7 GB) | Contexto 32K; Apache-2.0; etiqueta de herramientas | La fiabilidad de sus llamadas en tu tarea |
| `mradermacher/DeepHat-V1-7B-GGUF` | Existe con `Q4_K_M`; Apache-2.0; 32 768; plantilla con herramientas | Rendimiento real |
| `mradermacher/WhiteRabbitNeo-V3-7B-GGUF` | Existe con `Q4_K_M`; su ficha declara como base DeepHat-V1-7B (base Qwen2.5-Coder-7B) | El repositorio original `WhiteRabbitNeo-V3-7B` no pudo confirmarse |
| `ChonkE/Gemma-4-12b-RedTeam-BlackICE` (GGUF en `mradermacher`) | Existe con `Q4_K_M`; licencia **Gemma Terms of Use** (no Apache); declara tool calling | Todo lo demás: no probado |

Notas para interpretar la tabla:

- DeepHat y WhiteRabbitNeo son **el mismo linaje** (misma base): no son dos
  opiniones independientes.
- «Abliterated» indica que se ha retirado del modelo la tendencia a negarse a
  responder. Eso cambia la política de rechazo, no la exactitud: el modelo
  puede seguir alucinando igual.
- Los tamaños son de la ficha; tu consumo real incluye caché y buffers.

:::ampliacion Cómo decidir con 8 GB
Los pesos de 4,7 a 5 GB dejan unos 3 GB para caché, buffers y el sistema.
`qwen2.5-coder:7b` gasta 56 KiB por token, así que 8 192 tokens suman solo
448 MiB: cabe con holgura. `qwen3:8b` gasta 144 KiB por token (1 152 MiB a
8 192): cabe justo. Si no sale, `qwen3:4b` o cuantizar la caché a `q8_0`.
:::

### Para ampliar

- [Documentación de Ollama: Modelfile](https://docs.ollama.com/modelfile).
- [Documentación de Ollama: API compatible con OpenAI](https://docs.ollama.com/openai).
- [Documentación de LM Studio](https://lmstudio.ai/docs).
- [llama.cpp: servidor](https://github.com/ggml-org/llama.cpp/tree/master/tools/server).
