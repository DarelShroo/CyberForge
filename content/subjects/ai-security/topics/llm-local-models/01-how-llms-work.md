## Cómo funciona un LLM

### Entrenamiento frente a inferencia

Un modelo tiene dos vidas muy distintas.

- **Entrenamiento**: se le muestra una cantidad enorme de texto y se ajustan
  sus números internos hasta que predice bien la continuación. En los modelos
  grandes ocupa miles de GPU durante semanas y lo hace el fabricante.
- **[Inferencia](#/biblioteca/conceptos/inferencia)**: usar el modelo ya
  entrenado. Los números internos **no cambian**. Es lo que haces tú con
  Ollama o con cualquier chat.

Consecuencia práctica: cuando le pegas a un modelo local el resultado de un
escaneo, **no aprende nada de él**. Solo lo ve mientras está en su contexto
y lo olvida al cerrar la conversación. Por eso un modelo local no filtra tus
datos a su fabricante, pero tampoco «se acuerda» de la auditoría de ayer.

### Tokens

El modelo no lee letras ni palabras, sino **[tokens](#/biblioteca/conceptos/token-llm)**:
trozos de texto de una lista fija (su vocabulario). Una palabra corriente
suele ser uno o dos tokens; un número largo, una IP o un hash se parten en
muchos. Como regla orientativa, en español 1 000 tokens son unas 700
palabras, pero **cada modelo tiene su propio vocabulario**, así que la cuenta
exacta se mide con el modelo concreto.

Ejemplo: `192.168.56.103` ocupa 14 tokens en los modelos Qwen, que separan
cada cifra (11 cifras y 3 puntos), y unos 7 en los que agrupan hasta tres
cifras. Una salida de `nmap -p-` con mil líneas puede costar decenas de
miles de tokens. Los tokens son la moneda de todo: el límite de contexto, la
memoria de la caché y la velocidad se miden en tokens.

### Parámetros

Los **parámetros** son los números que el entrenamiento ajusta (los pesos).
«Un modelo de 8B» tiene 8 000 millones. Cada uno ocupa memoria:

| Precisión | Bytes por parámetro | 8 000 M de parámetros |
|:--|:--|:--|
| FP16 (16 bits) | 2 | unos 16 GB |
| Q8 (8 bits) | 1 | unos 8 GB |
| Q4 (4 bits, aproximado) | 0,5 a 0,6 | unos 4 a 5 GB |

En el catálogo de Ollama un modelo de 8B en 4 bits ronda los 5 GB. Más
parámetros suelen dar mejores respuestas, pero exigen más memoria y son más
lentos. Las cifras Q4 son aproximadas porque los formatos reales guardan
algunos tensores con más precisión.

### Probabilidad, temperatura y muestreo

En cada paso el modelo calcula una **puntuación** (logit) para cada token de
su vocabulario y la convierte en una **probabilidad** (función *softmax*).
Después elige un token y lo añade al texto; repite el proceso token a token.

La **temperatura** `T` divide las puntuaciones antes de la conversión.
Ejemplo con tres candidatos para completar «El puerto 22 ofrece…»:

| Candidato | T = 0,5 | T = 1 | T = 2 |
|:--|:--|:--|:--|
| «SSH» (puntuación 2,0) | 82 % | 60 % | 47 % |
| «acceso» (1,1) | 13 % | 25 % | 30 % |
| «telnet» (0,6) | 5 % | 15 % | 23 % |

Con temperatura baja el modelo es **más repetible** (casi siempre el más
probable); con temperatura alta es **más variado** y también más propenso a
elegir una opción poco probable. Para análisis técnico conviene una
temperatura baja (por ejemplo 0 a 0,3). Una temperatura de 0 hace el
resultado casi determinista, aunque dos ejecuciones en hardware distinto
pueden diferir en detalles numéricos.

:::precision Temperatura baja no es «más verdad»
Una temperatura baja hace que el modelo repita su opción más probable. Si esa
opción es falsa, la repetirá siempre. Reduce la variación, no los errores.
:::

### Alucinación

Una **[alucinación](#/biblioteca/conceptos/alucinacion)** es una respuesta
fluida y segura que contiene algo falso o inventado: un CVE que no existe, un
puerto que no apareció en el escaneo, una opción de una herramienta que no
tiene. Ocurre porque el modelo optimiza lo **verosímil**, no lo **verdadero**:
no consulta una base de datos de hechos.

Señales de riesgo:

- Datos muy concretos sin fuente (números de CVE, versiones, rutas).
- Seguridad total en una respuesta que no mostró la orden ni la salida.
- Conclusiones que van más allá de la evidencia (recomendar un WAF sin haber
  visto nada que lo justifique).

La defensa no es pedirle «no te inventes nada», sino **contrastar cada
afirmación con una evidencia que tú puedas reproducir**: la salida de la
herramienta, el registro o la ficha oficial. El tema de
[verificación de evidencias con IA](#/asignaturas/ai-security/temas/ai-evidence-verification)
desarrolla el método.

:::ampliacion Otros ajustes de muestreo
Además de la temperatura, los motores permiten `top_p` (elegir solo entre los
tokens que suman cierta probabilidad) y `top_k` (solo entre los k más
probables). Algunos modelos con «razonamiento» publican valores recomendados
y conviene respetarlos. Cambian el estilo, no el hecho de que el modelo
predice texto verosímil.
:::

### Qué ve el modelo y qué no

Un modelo solo conoce lo que aprendió en el entrenamiento (con fecha de
corte) y lo que hay **ahora mismo** en su contexto. No sabe qué hay en tu red,
qué versión tiene el servidor ni qué día es, salvo que se lo pases. Si un
dato no está en el contexto, lo rellenará con lo más verosímil.

### Para ampliar

- [Documentación de Ollama](https://docs.ollama.com/) (uso y parámetros).
- [Guía de OWASP sobre riesgos de LLM](https://genai.owasp.org/llm-top-10/).
