## El sistema de cinco banderas

Una [bandera](#/biblioteca/conceptos/bandera-ctf) es un marcador que jalona el avance en un [CTF](#/biblioteca/conceptos/ctf). En este reto hay cinco, y cada una **no está ahí para sumar puntos** sino para comprobar que has superado una fase y has entendido su causa técnica. Por eso se describen por lo que aportan, no por dónde están.

### Qué define a cada bandera

Toda bandera del reto se describe con los mismos seis rasgos:

- **Objetivo de aprendizaje:** qué capacidad demuestra tener quien la consigue.
- **Fase:** en qué punto de la [metodología Boot2Root](#/asignaturas/ai-security/temas/boot2root-methodology) aparece.
- **Criterio de validación:** qué hay que poder mostrar para darla por buena.
- **Evidencia esperada:** qué artefacto la respalda (salida real, captura, registro).
- **Explicación técnica posterior:** la causa que hay que ser capaz de contar una vez conseguida.
- **Relación con el temario:** qué tema de la práctica la sostiene.

### Las cinco banderas

| Bandera | Carácter | Fase | Qué demuestra |
|:--|:--|:--|:--|
| 1 | Obligatoria | Acceso inicial | Que has identificado la aplicación, vinculado su versión con una vulnerabilidad y conseguido ejecución en el objetivo con una identidad sin privilegios. |
| 2 | Complementaria | Enumeración local | Que sabes leer la configuración de la aplicación como fuente de información y reconocer qué datos sensibles contiene. |
| 3 | Complementaria | Enumeración local, capa de datos | Que sabes pasar de una credencial hallada a otra capa del sistema y localizar información allí. |
| 4 | Obligatoria | Enumeración local, usuarios y sistema de ficheros | Que razonas qué directorios y permisos merecen investigarse y por qué, y que entiendes los límites de tu identidad actual. |
| Final | Obligatoria | Escalada de privilegios | Que comprendes el mecanismo que permite elevar privilegios, lo evidencias y puedes explicar cómo se corrige. |

Las banderas **obligatorias** (1, 4 y final) marcan los tres hitos que no se pueden saltar: entrar, moverse con criterio por el sistema y escalar. Las **complementarias** (2 y 3) refuerzan la enumeración local y dan margen para demostrar profundidad, pero no sustituyen a las otras.

:::precision Una bandera sin explicación no cuenta
Conseguir la cadena de texto con un comando que te propuso la IA no basta. El criterio de validación incluye siempre que puedas explicar **por qué funcionó**: qué permiso, qué configuración o qué fallo lo hizo posible. La [rúbrica](#/asignaturas/ai-security/temas/boot2root-flags-report) puntúa la comprensión, no el trofeo.
:::

### Qué no encontrarás aquí

Ni valores, ni rutas exactas, ni contraseñas, ni la cadena completa de explotación. El reto es de [caja negra](#/biblioteca/conceptos/caja-negra) y las pistas del propio objetivo ya orientan lo suficiente a quien enumera bien. Lo que la plataforma valida lo hace en el servidor: las respuestas se comprueban contra patrones que tú no ves y los laboratorios inspeccionan el estado real, así que no hay un fichero de soluciones que consultar.

:::ampliacion Por qué se separan obligatorias y complementarias
Un reto con cinco banderas obligatorias premia el orden de captura y empuja a copiar. Con tres obligatorias se garantiza el recorrido completo (acceso, enumeración, escalada) y con dos complementarias se reconoce el trabajo extra sin penalizar a quien se detiene a documentar bien lo anterior. El mismo principio inspira la rúbrica: las banderas pesan un diez por ciento; el resto es proceso.
:::
