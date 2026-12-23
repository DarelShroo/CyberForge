## Clasificar cada resultado con honestidad

Durante el reto acumularás muchas afirmaciones: «ese servicio es vulnerable», «esa cuenta tiene tal permiso», «la IA dice que existe tal fichero». No todas valen lo mismo. Para evitar mezclar suposiciones con hechos, **cada conclusión se etiqueta** con una de estas categorías y se acompaña de su justificación y su evidencia.

| Categoría | Cuándo se usa | Qué exige |
|:--|:--|:--|
| **Confirmado** | Lo has reproducido o verificado por al menos un camino independiente | Evidencia directa (salida real del objetivo) |
| **Probable** | Los indicios apuntan a ello pero falta la prueba definitiva | Qué indicios, y qué falta para confirmar |
| **No confirmado** | No has podido comprobarlo (por tiempo, acceso o resultado no concluyente) | Qué intentaste y por qué no fue concluyente |
| **Descartado** | Lo has comprobado y no es cierto | Qué comprobación lo refuta |
| **Falso positivo** | Una herramienta lo señaló como problema pero no lo es | Por qué la alerta era incorrecta |
| **Alucinación de la IA** | El asistente afirmó algo inexistente o inventado | Qué dijo, qué comprobaste y qué hay realmente |

### Dos matices que se confunden a menudo

- **No confirmado no es descartado.** Un comprobador automático que responde «inconcluso» no demuestra que el sistema sea seguro: solo que esa prueba no resolvió. Se anota como no confirmado y se busca otra vía.
- **Falso positivo y alucinación no son lo mismo.** El [falso positivo](#/biblioteca/conceptos/falso-positivo) lo genera una herramienta determinista que interpreta mal un patrón. La alucinación la genera un modelo de lenguaje que produce texto verosímil sin base real: un comando que no existe, una ruta inventada, un fallo que nunca estuvo ahí.

### Por qué tanto cuidado

Un informe en el que todo figura como «confirmado» es sospechoso, y uno en el que la IA se cita como fuente sin contraste es inservible. Etiquetar bien da credibilidad al resto: quien lee el informe sabe en qué puede apoyarse. Además, anotar los **errores de la IA** (con su corrección) es en sí mismo un resultado valioso de la práctica.

:::ampliacion Gravedad y certeza son ejes distintos
Etiquetar la certeza («confirmado») no dice nada sobre lo grave que es el hallazgo. Para eso se usan métricas como [CVSS](#/biblioteca/conceptos/cvss). Un fallo puede ser grave y no confirmado, o confirmado y leve; el informe debe separar ambas cosas.
:::
