## Resumen, errores habituales y referencias

### Resumen

- **Entrenar** ajusta los pesos; **inferir** usa el modelo sin cambiarlo. Un
  modelo local no aprende de lo que le pegas.
- El modelo trabaja con **tokens** y elige el siguiente según una
  **probabilidad**; la **temperatura** reparte esa probabilidad (baja:
  repetible; alta: variada). No hace más verdadero al modelo.
- Una **alucinación** es texto verosímil pero falso; se combate contrastando
  con evidencias reproducibles, no con otro prompt.
- La **ventana de contexto** limita los tokens presentes. Su coste en memoria
  es la **caché KV**: `2 × capas × cabezas_KV × tamaño_de_cabeza × bytes ×
  tokens`. Crece linealmente con el contexto.
- Se pueden **cuantizar los pesos** (tamaño del modelo) y **la caché**
  (`OLLAMA_KV_CACHE_TYPE`, necesita **Flash Attention**): son cosas
  distintas.
- Ollama, LM Studio y llama-server ofrecen una **API compatible con
  OpenAI**. Un **Modelfile** define variantes.
- Se elige modelo por **herramientas, licencia, contexto y memoria**; lo que
  dice una ficha se **prueba**.
- Un motor solo debe escuchar en **loopback**; se comprueba con `ss`.

### Errores habituales

- Creer que bajar a Q4 reduce también la caché KV.
- Confiar en una temperatura baja para evitar errores.
- Fijar el contexto máximo del modelo sin calcular su memoria y acabar con
  el modelo repartido entre CPU y GPU.
- Definir `OLLAMA_HOST=0.0.0.0` «para probar» y olvidarlo.
- Tomar una cifra de un equipo (tokens por segundo, GB) como válida para
  todos.
- Suponer que un modelo con plantilla de herramientas las usa bien.

### Referencias

| Recurso | Tipo | Para qué |
|:--|:--|:--|
| [FAQ de Ollama](https://docs.ollama.com/faq) | Documentación oficial | Variables de entorno, contexto, Flash Attention y caché KV |
| [Modelfile de Ollama](https://docs.ollama.com/modelfile) | Documentación oficial | Parámetros y plantillas |
| [API compatible con OpenAI en Ollama](https://docs.ollama.com/openai) | Documentación oficial | Endpoints y límites |
| [LM Studio](https://lmstudio.ai/docs) | Documentación oficial | Servidor local y `lms` |
| [llama.cpp](https://github.com/ggml-org/llama.cpp) | Proyecto | `llama-server`, `-c`, `-fa` |
| [OWASP Top 10 para LLM](https://genai.owasp.org/llm-top-10/) | Estándar | Riesgos de las aplicaciones con LLM |

### Relación con otros temas

- Siguiente paso, prestar el modelo a Kali:
  [Túnel SSH inverso con un modelo local](#/asignaturas/ai-security/temas/local-model-reverse-tunnel).
- Cómo atacan al modelo:
  [inyección de prompts](#/asignaturas/ai-security/temas/prompt-injection-llm01).
- Cómo comprobar lo que dice:
  [verificación de evidencias](#/asignaturas/ai-security/temas/ai-evidence-verification).
- Laboratorio en tu equipo:
  [Ollama y túnel SSH inverso](#/laboratorios/local-model-ssh-tunnel).
