## La IA como apoyo para investigar el vector

La Práctica 3 dejó montado el motor de IA local: un modelo servido por un
túnel SSH inverso, accesible desde Kali en dos modalidades. Esta sección las
retoma aplicadas a un caso concreto: investigar y razonar sobre
Drupalgeddon2, nunca para sustituir la validación.

### Modalidad A — [ShellGPT](#/biblioteca/conceptos/shell-gpt): copiloto

ShellGPT funciona como un copiloto de terminal: genera un comando sugerido o
interpreta una salida (`--shell`, `--chat`, canalización de resultados por
tubería), pero **el alumno decide y ejecuta**. Es útil para:

- Pedir que explique qué significa una entrada de `searchsploit` o un campo de
  una ficha de NVD.
- Sugerir la sintaxis de un comando (por ejemplo, cómo invocar un módulo de
  Metasploit) que luego se revisa antes de lanzar.
- Resumir una salida larga sin perder los datos relevantes.

El control de la ejecución **nunca** pasa al modelo: cada comando sugerido lo
revisas y lo lanzas tú.

### Modalidad B — [OpenCode](#/biblioteca/conceptos/opencode) + [MCP](#/biblioteca/conceptos/mcp): agente supervisado

OpenCode, conectado a un servidor [MCP](#/biblioteca/conceptos/mcp) de Kali
(expuesto solo en `127.0.0.1`, nunca hacia fuera), puede invocar herramientas
directamente (*tool calling*): lanzar `searchsploit`, consultar un módulo de
Metasploit, interpretar su salida y proponer el paso siguiente. La diferencia
con el copiloto es que aquí el modelo puede **actuar**, no solo sugerir, así
que el control pasa a la política de permisos:

- Permisos explícitos por herramienta (`"kali-mcp_*": "ask"`, `"bash": "ask"`
  o la sintaxis real de la instalación, verificada antes de confiar en ella):
  cada operación se aprueba a mano.
- [Supervisión humana](#/biblioteca/conceptos/human-in-the-loop)
  obligatoria: sin autoaprobación, sin ejecutar en lote sin revisar.
- Mínimo privilegio y registro de lo que el agente propuso, lo que se aprobó
  y lo que se ejecutó realmente.

### Por qué la supervisión no es opcional aquí

Durante la investigación del vector, el agente procesa contenido que viene
del propio objetivo: respuestas HTTP, cabeceras, salidas de herramientas.
Ese contenido no es de fiar por definición: una página o una cabecera
manipulada podría intentar colarse como si fueran instrucciones para el
modelo (inyección de prompt indirecta). Un agente con permisos de ejecución
que confía ciegamente en lo que lee del objetivo puede ser inducido a actuar
fuera de lo previsto. Por eso cada acción del agente —lanzar una
herramienta, interpretar una conclusión, sugerir el siguiente paso— pasa por
revisión humana antes de ejecutarse de verdad, exactamente igual que con un
exploit: ninguna sugerencia de la IA sustituye la validación contra el
objetivo real.

### Comparar A y B en este caso concreto

| Criterio | ShellGPT (copiloto) | OpenCode + MCP (agente) |
|:--|:--|:--|
| Quién ejecuta | Siempre el alumno | El agente, con aprobación por paso |
| Velocidad | Más lenta (copiar/pegar) | Más rápida si las aprobaciones son ágiles |
| Riesgo si la IA se equivoca | Bajo: una sugerencia mala no se ejecuta sola | Mayor: hay que frenar antes de que actúe |
| Mejor para | Aprender y entender cada paso | Encadenar pasos ya entendidos, bajo control |

Ninguna modalidad decide por ti si el vector es explotable: eso solo lo dice
la validación real contra DC-1 del tema anterior.
