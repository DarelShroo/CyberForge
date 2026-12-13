## Objetivo y alcance del informe

Tras semanas de trabajo, María tiene que plasmarlo todo:
- el análisis y procesado de las evidencias;
- la extracción de conclusiones.

Todo ese trabajo valdrá poco si no sabe trasladarlo de forma **objetiva**,
tanto a nivel ejecutivo como técnico. **Lo que no está en el informe es como
si no se hubiera hecho.**

El informe forense pone en valor el trabajo y hace, de forma correcta y
reproducible, la parte más importante del análisis: **explicar qué ha
sucedido**. Para ello responde a las preguntas iniciales, las **5Q**
(quién, qué, cuándo, dónde y cómo, a menudo con el porqué). Si alguna no se
puede responder, por falta de evidencias o por otro motivo, se dice en el
informe.

### Cinco características

| Característica | Qué significa |
|---|---|
| **Reproducible** | Todas las acciones y conclusiones se basan en hechos. Otro perito, con las mismas evidencias y siguiendo la descripción, llegaría al mismo resultado. Por eso se describen las herramientas (con su versión), los pasos y los hashes |
| **Veraz** | Todas las afirmaciones son objetivas y ciertas. Cuando no hay un grado de certeza alto se habla de **hipótesis**, debidamente justificadas |
| **Correcto** | Las afirmaciones y conclusiones **responden a las preguntas planteadas** |
| **Completo** | Contiene todas las evidencias analizadas y las conclusiones que responden a las preguntas. Si una evidencia no se pudo procesar o una pregunta no se puede responder, se explica el motivo |
| **Comprensible** | Tiene dos vertientes: un **resumen ejecutivo** con las conclusiones a alto nivel y un análisis redactado para que lo entienda una persona técnica |

### Qué incluye el alcance

- **Todas las evidencias identificadas.**
- **Todas las evidencias procesadas.** No es lo mismo: puede haber
  evidencias identificadas que no se procesaron, y hay que decir por qué.
- Las **principales conclusiones**.
- Una **línea temporal** con todos los sucesos relacionados y las
  evidencias que sustentan cada uno.

### Identificar las evidencias de forma unívoca

Para cada evidencia, el informe recoge:
- un **identificador** (EV-01…) y una descripción: marca, modelo y número
  de serie;
- **cómo y cuándo se recibió**, de quién y por qué vía;
- su **hash** al recibirla, y antes y después del análisis.

Así se demuestra que no se ha manipulado. Si el hash no coincide con el del
acta, no se oculta: se declara como **limitación** y se valora cómo afecta a
las conclusiones.
