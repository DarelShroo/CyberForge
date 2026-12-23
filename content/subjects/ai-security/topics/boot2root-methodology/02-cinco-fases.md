## Las cinco fases del reto

Todo el Boot2Root se organiza en cinco fases. Son el **eje** de la unidad: cada tema siguiente desarrolla una o dos de ellas. Una fase no se define por la herramienta que usas, sino por la **pregunta que respondes**.

| Fase | Pregunta que responde | Resultado esperado |
|:--|:--|:--|
| 1. Reconocimiento y descubrimiento | ¿Qué máquina es y dónde está? | Objetivo identificado dentro del alcance |
| 2. Enumeración de servicios y de la aplicación web | ¿Qué ofrece y con qué versiones? | Inventario de servicios y de la superficie web |
| 3. Investigación y acceso inicial | ¿Qué debilidad concreta se puede aprovechar? | Una hipótesis validada y un primer acceso con pocos privilegios |
| 4. Enumeración local y post-explotación | ¿Qué hay dentro y qué puedo hacer desde aquí? | Mapa del sistema desde dentro: usuarios, ficheros, configuración |
| 5. Escalada, remediación y cierre | ¿Cómo se llega a `root` y cómo se evita? | Acceso total demostrado, causa técnica y corrección propuesta |

### Fase 1. Reconocimiento y descubrimiento

Localizar el objetivo en la red y confirmar que es el correcto, no otro equipo cercano. Es la fase donde más importa el alcance: si dudas de que una dirección sea tu objetivo, no sigas.

### Fase 2. Enumeración

La [enumeración](#/biblioteca/conceptos/enumeracion) extrae detalle de lo que el reconocimiento encontró: puertos abiertos, versiones, tecnologías, rutas de la aplicación web. Es una fase de **observación paciente**. Cuanta más información fiable obtengas aquí, menos adivinarás después.

### Fase 3. Investigación y acceso inicial

Con el inventario, se relaciona cada servicio con debilidades conocidas y se razona cuál es la más plausible. Aquí aparece el ciclo hallazgo → hipótesis → validación: nada se da por bueno hasta que se comprueba. El resultado es un primer acceso al sistema, normalmente con una cuenta de servicio sin privilegios.

### Fase 4. Enumeración local y post-explotación

Dentro del sistema empieza la [post-explotación](#/biblioteca/conceptos/post-explotacion): averiguar quién eres, qué ficheros de configuración puedes leer, qué cuentas existen y qué credenciales o datos quedaron al alcance. Muchas banderas intermedias se encuentran aquí, porque jalonan precisamente este recorrido.

### Fase 5. Escalada, remediación y cierre

La [elevación de privilegios](#/biblioteca/conceptos/elevacion-privilegios) lleva de la cuenta limitada a `root`. Pero el reto **no termina al conseguir root**: falta entender la causa técnica, proponer la corrección y cerrar con el [informe técnico](#/biblioteca/conceptos/informe-tecnico-auditoria).

:::avanzado Las fases no son estrictamente lineales
Un hallazgo de la fase 4 (por ejemplo, un servicio interno que no veías desde fuera) puede obligarte a volver a la fase 2. Es normal. Lo que no cambia es el orden lógico: no se escala sin acceso, ni se accede sin saber qué hay.
:::
