## Técnicas de auditoría y validación de hallazgos

Ninguna técnica encuentra todo. Cada una mira el programa desde un sitio
distinto, y por eso se combinan.

| Técnica | Cómo trabaja | Encuentra bien | No ve |
|:--|:--|:--|:--|
| **Revisión manual** | Una persona lee el código con una lista de comprobación y un modelo de amenazas | Lógica de negocio, diseño, autorización, supuestos falsos | Lo que no se le ocurre mirar; no escala |
| **SAST** (*Static Application Security Testing*) | Analiza el código fuente **sin ejecutarlo**, con reglas y flujo de datos | Patrones peligrosos (`shell=True`, `eval`, SQL concatenado), credenciales, funciones obsoletas | Lo que depende de los datos o del entorno en ejecución; genera falsos positivos |
| **DAST** (*Dynamic Application Security Testing*) | Ataca el programa **en ejecución** desde fuera, sin ver el código (caja negra) | Comportamiento real ante entradas hostiles, configuración del servidor | Código que no se alcanza con las entradas probadas; no señala la línea |
| **IAST** (*Interactive Application Security Testing*) | Un agente **dentro** del programa en ejecución observa los datos mientras se prueba | Flujo real de una entrada hasta una función peligrosa, con la línea exacta | Solo lo que ejecutan las pruebas; depende del lenguaje y del entorno |
| **SCA** (*Software Composition Analysis*) | Cruza las dependencias con bases de vulnerabilidades | CVE conocidos en bibliotecas ([cadena de suministro](#/asignaturas/foundations/temas/vulnerability-management)) | Fallos del código propio |
| **Pruebas negativas y *fuzzing*** | Entradas inválidas elegidas (negativas) o generadas en masa (*fuzzing*) | Validación, límites, excepciones, bucles sin fin | Lo que no se ha pensado (negativas) o no se alcanza (fuzzing) |

En el minero de aceleraCOIN, el analizador estático Bandit señala la orden
de shell construida con el nombre del usuario, pero no dice nada de los
delimitadores, del prefijo imposible ni de Ctrl+C: esos fallos dependen de
**qué datos** llegan, y solo aparecen al ejecutar. Las pruebas hostiles, al
revés, no habrían encontrado la orden de shell si nadie hubiera probado un
nombre con comillas.

### Falsos positivos y falsos negativos

- **Falso positivo**: la herramienta avisa de algo que no es un problema.
  Hace perder tiempo y, si abundan, el equipo deja de leer los avisos.
- **Falso negativo**: el problema existe y la herramienta calla. Es el más
  peligroso, porque da una falsa sensación de seguridad.

Ejemplo real con el Bandit de Debian 12 (versión 1.6.2) y Python 3.11:

| Aviso | Qué pasa | Tipo |
|:--|:--|:--|
| `B322` en cada `input()` | La regla avisaba de que `input()` evaluaba código en **Python 2**; en Python 3 es seguro. La documentación actual de Bandit indica que esa comprobación se ha retirado | Falso positivo |
| `password = "abc123"` sin aviso | La regla B105 se engancha a los nodos `Str` del árbol sintáctico, que Python 3.8+ ya no genera (ahora son `Constant`); B106 (argumentos) y B107 (valores por defecto) sí avisan | Falso negativo |

Un falso positivo **no se silencia sin más**: se comprueba, se documenta el
motivo y, si se suprime (`# nosec` o la opción `-s B322`), se deja escrito
por qué. Y una herramienta que calla no demuestra nada: la ausencia de
avisos no es una prueba de seguridad.

### El estándar de evidencia

Un **hallazgo** es una afirmación que otra persona puede comprobar. Debe
incluir:

1. la **versión** exacta del código (commit);
2. la **entrada** y la orden que lo reproducen;
3. el **resultado observado** (salida, código de salida, tiempo);
4. el **resultado esperado** y por qué la diferencia es un problema;
5. la **causa raíz** en el código (fichero y línea) y su clasificación.

Lo que no se puede reproducir es una **hipótesis**: puede ser valiosa, pero
se etiqueta así y no se mezcla con los hallazgos.

### Auditar con ayuda de una IA

Un modelo de lenguaje puede leer el código y proponer problemas en segundos.
También puede **inventar** resultados de pruebas que no ha ejecutado,
exagerar la gravedad o asignar un CWE por parecido de palabras. Sus
propuestas se tratan como las de cualquier herramienta: son hipótesis hasta
que una prueba reproducible las confirma. Señales de alerta en un informe
generado:

- resultados sin la orden exacta ni la salida real;
- gravedades sin justificar («CRÍTICO» para un programa local sin
  privilegios);
- riesgos de otro contexto (DDoS, inyección SQL) en un programa que no
  escucha en la red ni usa bases de datos;
- CWE genéricos (CWE-20, CWE-400) sin bajar a la causa.

### Qué tipo de hallazgo es

No todo lo que falla es una vulnerabilidad. Clasificarlo bien decide la
prioridad y quién lo corrige:

| Tipo | Definición | En el minero |
|:--|:--|:--|
| **Vulnerabilidad reproducible** | Un atacante puede explotarla para romper una propiedad de seguridad, y se demuestra | Un nombre con `\|` hace que dos bloques distintos produzcan la misma cadena (integridad) |
| **Debilidad de validación** | Se acepta una entrada que el diseño no contempla, aunque hoy no se explote | Un hash anterior de 63 caracteres se acepta |
| **Debilidad de diseño** | El problema está en la arquitectura, no en una línea | Credencial del pool dentro del código; ningún límite de recursos previsto |
| **Error funcional** | El programa no hace lo que debe, sin impacto de seguridad directo | Un prefijo en mayúsculas (`26A`) nunca coincide porque el hash está en minúsculas |

Un mismo síntoma puede ser varias cosas: `26A` es un error funcional, pero
como el bucle no termina, también deja el proceso consumiendo CPU sin fin.
