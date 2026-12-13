## Resumen

### El IoT como fuente de evidencias

- Muchos datos pequeños que, juntos, dan una **visibilidad sin
  precedentes**: localización, actividad, presencia, relaciones.
- Dispositivos limitados, cerrados y sin documentar.
- Los datos se buscan en cuatro capas: **dispositivo**, **concentrador**,
  **app** y **nube**, además de la red.

### Metodología

- No hay aún una metodología específica aceptada; se usan **las mismas
  fases**.
- Las herramientas específicas existen, pero están en un estado muy
  inicial.

### Identificación

- Es la fase **más afectada**: hay que **reconocer todos los
  dispositivos**.
- Para cada uno: ¿cómo interactúa?, ¿qué datos recoge?, ¿aportan algo?
- Se anotan todas las evidencias posibles, aunque luego se descarten.
- **Preservación**:
  - no apagar sin valorar lo que se pierde;
  - aislar de la red;
  - alimentación externa;
  - copia forense de la SD;
  - pedir al fabricante que conserve los datos de la nube.

### Adquisición y análisis

- **Riesgos**:
  - técnicos: sistemas cerrados, interfaces no estándar, sin protección
    contra el borrado;
  - organizativos: difícil estandarizar y formar al equipo;
  - legales: datos sensibles de terceros, admisibilidad.
- **Métodos**, de menos a más invasivo: fuentes indirectas, interfaces del
  dispositivo, UART o JTAG, lectura del chip.
- **Análisis estático de firmware**:
  - hash;
  - `file` y `binwalk` (firmas);
  - entropía (≈ 8 bits por byte indica cifrado o compresión);
  - extracción (SquashFS, JFFS2…);
  - revisión de cuentas, servicios, secretos y registros.

### Línea temporal y custodia

- Dos puntos de fallo: la **fuente** y la **hora**.
- Relojes sin batería que vuelven a 1970, zonas horarias, deriva, hora de
  recepción.
- Se corrigen con **anclas** y la sincronización NTP, se normaliza a UTC y
  se documenta.

### Informe

- Describir cada fuente: tipos de eventos, línea de tiempo, errores y
  fiabilidad.
- Describir la cadena de custodia.
- Separar hechos de inferencias y reconocer las limitaciones.
