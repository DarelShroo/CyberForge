## El incidente en el CSIRT: apertura, datos, plazos y cierre

### Cómo se interactúa

Los CSIRT de referencia tienen herramientas de **notificación y
*ticketing*** para seguir el incidente con el afectado. Si no se dispone de
ellas, vale el **correo electrónico**. La comunicación es siempre **por
escrito**, por correo o por el sistema del CSIRT. El teléfono no sirve como
notificación, ni siquiera en una emergencia.

### Apertura

**Origen de la apertura:**
- un **reporte del afectado**;
- la propia **detección del CSIRT**;
- un **tercero** que informa de un incidente de su comunidad.

**Análisis inicial.** El equipo técnico decide si le corresponde
gestionarlo. Si es así:

1. registra la información;
2. asigna una **clasificación** y unos **valores iniciales** de
   peligrosidad e impacto, que comunica al remitente;
3. asigna un **identificador único**, que va en el **asunto** de todas las
   comunicaciones. No se modifica ni se elimina: hacerlo ralentiza la
   gestión.

Durante la gestión, el CSIRT puede pedir información al afectado o a
terceros.

### Información a notificar (Tabla 6)

En la **notificación inicial** se rellena lo que se sepa en ese momento. El
resto se completa después: la Guía permite cumplimentar cualquier campo con
posterioridad.

| Grupo | Campos |
|---|---|
| Identificación | Asunto; operador de servicios esenciales o proveedor de servicios digitales; sector estratégico |
| Cronología | Fecha y hora del incidente; fecha y hora de detección |
| Qué ha pasado | Descripción; recursos tecnológicos afectados; origen; taxonomía |
| Valoración | Nivel de peligrosidad; nivel de impacto; impacto transfronterizo |
| Respuesta | Plan de acción y contramedidas; afectación; medios necesarios para la resolución |
| Consecuencias | Impacto económico estimado; extensión geográfica; daños reputacionales |
| Otros | Adjuntos; regulación afectada; requerimiento de actuación de las Fuerzas y Cuerpos de Seguridad del Estado |

Dos fechas que no se confunden: la del **incidente** (cuándo empezó) y la
de **detección** (cuándo se supo).

### Ventana temporal de reporte (Tabla 7)

Hay tres tipos de notificación:

- **Inicial**: pone en conocimiento y alerta de la existencia del incidente.
- **Intermedia**: actualiza los datos disponibles.
- **Final**: amplía y confirma los datos definitivos.

| Nivel (peligrosidad o impacto) | Inicial | Intermedia | Final |
|---|---|---|---|
| Crítico | Inmediata | 24/48 horas | 20 días |
| Muy alto | Inmediata | 72 horas | 40 días |
| Alto | Inmediata | — | — |
| Medio y bajo | — | — | — |

La inicial cuenta desde que se tiene **conocimiento** del incidente. La
intermedia y la final cuentan desde el **envío de la inicial**. Se añaden
todas las notificaciones adicionales que hagan falta.

*Ejemplo:* inicial enviada el 10/12 a las 08:30 con nivel muy alto. La
intermedia vence el 13/12 a las 08:30 y la final, el 19/01 a las 08:30.

### Estados y cierre (Tablas 8 y 9)

Mientras dura la gestión, el incidente está **abierto**. Un cierre no
siempre es una resolución satisfactoria: a veces falta respuesta de algún
implicado o evidencias del origen.

| Estado | Significado |
|---|---|
| Abierto | Desde la notificación hasta el cierre |
| Cerrado (resuelto y con respuesta) | El afectado ha solventado la amenaza y lo comunica |
| Cerrado (resuelto y sin respuesta) | Parece resuelto, pero el afectado no responde |
| Cerrado (sin impacto) | Detección positiva, pero el organismo no es vulnerable o no se ve afectado |
| Cerrado (falso positivo) | La detección fue errónea |
| Cerrado (sin resolución y con respuesta) | No se ha alcanzado solución, ni con las indicaciones del CSIRT |
| Cerrado (sin resolución y sin respuesta) | Ni resuelto ni comunicado |

Un incidente **sin respuesta** se cierra tras un número de días que
**depende de su nivel**:

| Nivel | Crítico | Muy alto | Alto | Medio | Bajo |
|---|---|---|---|---|---|
| Días naturales | 120 | 90 | 45 | 30 | 21 |
