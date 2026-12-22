## Soberanía y privacidad de los datos

Cuando pegas la salida de un escaneo en una IA, **estás enviando datos** a
quien la ejecute. Si el modelo está en tu equipo, los datos no salen. Si es un
servicio en Internet (una API externa), viajan a un tercero, bajo sus
condiciones de uso, en su país y con su política de conservación.

La **soberanía de los datos** es la capacidad de decidir dónde están, quién los
procesa y cuánto tiempo se conservan. En una auditoría importa más que en otros
usos porque lo que se maneja es, por definición, información de seguridad de
otra persona.

### Modelo local frente a API externa

| Aspecto | Modelo local (Ollama, LM Studio, llama-server) | API externa |
|:--|:--|:--|
| Dónde se procesa | En tu equipo o en tu red | En servidores del proveedor |
| Qué sale de tu red | Nada, si no lo configuras | El texto completo de cada consulta |
| Quién conserva los datos | Tú | El proveedor, según su política |
| Control del registro | Total | Limitado a sus opciones |
| Calidad y velocidad | Limitadas por tu hardware | Normalmente superiores |
| Dependencia | De tu equipo | De la disponibilidad y del contrato |

Un modelo local **no es más fiable**: puede alucinar tanto como uno grande o más. Lo
que gana es privacidad. Por eso la regla de la práctica es:
**nada de APIs externas ni de modelos remotos**. Las reglas de compromiso
([RoE](#/biblioteca/conceptos/roe)) del laboratorio la recogen, y con
[Ollama](#/biblioteca/conceptos/ollama) se puede desactivar la nube con
`OLLAMA_NO_CLOUD=1`. Más sobre el concepto en
[soberanía de los datos](#/biblioteca/conceptos/soberania-datos).

### Qué no debe salir

Aunque el modelo sea local, la regla vale para cualquier destino fuera de tu
control. No se envía a una IA externa:

- **Credenciales**: contraseñas, claves SSH, tokens, cadenas de conexión (el
  contenido de `settings.php` de Drupal, por ejemplo).
- **Datos personales** de clientes, usuarios o compañeros, incluidos
  nombres, correos, direcciones IP asociadas a personas y capturas de pantalla.
- **Información de la red real del cliente**: direcciones, nombres de
  equipos, topología, versiones concretas con sus fallos. Para un atacante,
  es un mapa.
- **Vulnerabilidades sin corregir** de un sistema ajeno: darías a un tercero un
  hallazgo cuyo dueño aún no conoce.
- **Material bajo secreto profesional o contrato**: lo que el cliente prohíbe
  compartir.

Cuando haga falta consultar algo, se **minimiza**: se elimina lo identificativo
y se reduce a lo mínimo que permite la respuesta («un Apache 2.2.22 con PHP
5.4.45, ¿qué vulnerabilidades típicas debo comprobar?»), y se registra qué se
envió y a quién.

:::precision Anonimizar no siempre basta
Quitar nombres no impide reidentificar: una versión poco común, un banner con
el nombre de la empresa o un patrón de direcciones pueden señalar al cliente.
Ante la duda, usa un modelo local.
:::

### Historiales en claro

Los asistentes guardan **historiales**: conversaciones, cachés de respuestas,
ficheros de sesión. Suelen estar en texto plano. Es un riesgo propio, aunque
nada salga de tu equipo:

- **ShellGPT** guarda las conversaciones como JSON legibles en
  `/tmp/chat_cache` (se pierden al reiniciar) y en cada pregunta **reenvía todo
  el historial** (hasta 100 mensajes). Un secreto que pegaste hace diez turnos
  se envía otra vez, y a un servicio externo, otra vez más.
- Cualquier usuario con acceso a esa carpeta puede leerlas. Una máquina Kali
  compartida expone tu trabajo.
- Una copia de seguridad o una captura del escritorio las puede arrastrar.

Medidas razonables:

1. No pegar secretos en la conversación; si se pegó, tratarlos como
   comprometidos y rotarlos.
2. Usar sesiones temporales cuando se manejen datos delicados y borrar los
   historiales al terminar.
3. Mover la caché a un directorio con permisos restringidos
   (`CHAT_CACHE_PATH`) cuando haya que conservarla.
4. Incluir el historial entre lo que **no se entrega** en los anexos del
   informe, o revisarlo antes.
5. Registrar en el informe qué asistente, modelo y versión se usaron
   (trazabilidad del uso de IA).

### Qué cuenta y qué no cuenta como «dato que sale»

| Situación | ¿Sale algo de tu equipo? |
|:--|:--|
| Ollama en `127.0.0.1:11434` y cliente en la misma máquina | No |
| Modelo en el anfitrión y túnel SSH hacia Kali | No sale de tu red; sí cruza un túnel entre tus equipos |
| Cliente configurado con la API de un proveedor | Sí, cada consulta |
| Un modelo local que incluye una función «en la nube» activada | Posiblemente: se desactiva y se comprueba |

La última fila explica por qué se **comprueba** y no se supone: se vigila con
`ss -tnp` qué conexiones salen mientras se usa el asistente.

:::ampliacion Cumplimiento normativo
Si los datos son personales, también entra el reglamento de protección de datos
(RGPD): enviarlos a un tercero es un tratamiento que necesita base legal y
contrato de encargado. El tema de [protección de datos](#/asignaturas/cybersecurity-regulations/temas/proteccion-datos)
desarrolla el marco; consulta al delegado de protección de datos de tu
organización antes de enviar datos reales.
:::
