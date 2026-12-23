## Verificar resultados y detectar alucinaciones

Un modelo de lenguaje produce el texto más plausible, no el más verdadero. En un reto de seguridad esto es peligroso porque lo plausible suena a técnico: una [alucinación](#/biblioteca/conceptos/alucinacion) puede inventar un puerto abierto, una versión, una ruta, un CVE que no aplica o incluso una bandera. Tu trabajo es **no confundir plausible con evidencia**.

### La cadena de verificación

Cada afirmación relevante de la IA recorre cinco eslabones, y debes poder rellenar los cinco:

1. **Propuesta de la IA:** lo que dice o sugiere (una hipótesis, un comando, una interpretación).
2. **Comando ejecutado:** lo que realmente lanzaste tú o aprobaste, tal cual.
3. **Resultado real:** lo que devolvió el objetivo, sin resumir.
4. **Evidencia:** el artefacto conservado que lo respalda.
5. **Conclusión del alumno:** lo que **tú** sacas, con su clasificación y su justificación.

Si falta el eslabón 2 o el 3, no hay verificación: hay una opinión de la IA que se pegó en el informe. Si falta el 5, el informe no es tuyo.

### La clasificación de resultados

| Clase | Cuándo se usa |
|:--|:--|
| Confirmado | Hay evidencia reproducible que lo demuestra directamente. |
| Probable | Hay indicios consistentes, pero falta una prueba directa. |
| No confirmado | Se afirmó, pero no se ha podido comprobar (aún). |
| Descartado | Se comprobó y no es cierto o no aplica. |
| [Falso positivo](#/biblioteca/conceptos/falso-positivo) | Una herramienta lo señaló como problema y la comprobación mostró que no lo es. |
| Alucinación | La IA afirmó algo que no existe en el objetivo (dato inventado). |

Distingue bien las dos últimas. Un **falso positivo** es un fallo de una herramienta que sí analizó algo: señala un problema inexistente. Una **alucinación** es una invención del modelo, que ni siquiera analizó nada. Y un **no confirmado** no es un fallo: es el estado honesto de lo que aún no has comprobado.

### Señales de alucinación

- Un dato muy concreto (versión, puerto, ruta) que **no aparece en ninguna salida** que hayas obtenido.
- Una explicación segura y detallada de una herramienta que no ejecutaste.
- Un CVE cuya versión afectada no coincide con la que enumeraste.
- Una salida «de ejemplo» presentada como si fuera la del objetivo.
- Una bandera o credencial que el modelo «recuerda» de su entrenamiento: nada de lo que sabe sobre una máquina pública sustituye a lo que devuelve **tu** objetivo.

:::precision Un comprobador no concluyente no dice «seguro»
Una comprobación automática puede terminar sin resultado claro. Eso significa «no confirmado», nunca «no vulnerable». Anótalo como tal y busca otra vía de comprobación antes de descartar.
:::

### Usar la IA bien

La IA es un buen asistente para proponer hipótesis y explicar una salida compleja, y un mal árbitro de lo que es verdad. Compara siempre tu razonamiento con el suyo antes de ejecutar: si coinciden, ganas tiempo; si discrepan, descubres dónde mirar.
