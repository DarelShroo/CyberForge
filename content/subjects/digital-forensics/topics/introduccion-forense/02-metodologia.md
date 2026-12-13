## Metodología y fases

### Las cinco fases

1. **Identificación.** Se estudia la escena y se decide qué fuentes de
   evidencia hay y cuáles se recogen.
2. **Adquisición.** Se obtiene una copia lo más fiel posible, por **orden de
   volatilidad**.
3. **Preservación.** Se garantiza que la evidencia no cambia: hash, solo
   lectura, almacenamiento seguro y **cadena de custodia**.
4. **Análisis.** Se extraen los hechos: ficheros, registros, memoria, línea
   temporal.
5. **Presentación.** Se redacta el informe ejecutivo y técnico y, en su caso,
   se defiende ante un tribunal.

Las dos primeras son **críticas**: un error al identificar (una fuente que se
queda fuera) o al adquirir (una copia alterada o incompleta) condiciona todo
lo demás y no siempre tiene arreglo.

### Características de un proceso forense válido

| Característica | Significa |
|---|---|
| **Verificable** | Las conclusiones pueden comprobarse a partir de hechos y datos objetivos |
| **Reproducible** | Otro perito, con la misma copia, obtiene los mismos resultados |
| **Documentado** | Cada paso, herramienta, versión, hora y resultado queda registrado de forma comprensible |
| **Independiente** | Las conclusiones no dependen de quién haga el análisis ni de la herramienta: se basan en hechos contrastados |

En un juicio, la parte contraria atacará **la metodología** antes que las
conclusiones. Por eso se trabaja con hechos, se citan las fuentes y se evita
la opinión no fundamentada.

### Normas y guías de referencia

| Referencia | Contenido |
|---|---|
| **UNE-EN ISO/IEC 27037** | Identificación, recogida, adquisición y preservación de evidencias digitales |
| ISO/IEC 27041, 27042 y 27043 | Idoneidad de los métodos, análisis e interpretación, y proceso de investigación |
| **UNE 71506** | Metodología de análisis forense de evidencias electrónicas (norma española) |
| UNE 71505 | Sistema de gestión de evidencias electrónicas |
| **RFC 3227** | Directrices para recoger y archivar evidencias, con el **orden de volatilidad** |
| NIST SP 800-86 | Integración de técnicas forenses en la respuesta a incidentes |
| *Electronic Crime Scene Investigation* (NIJ, EE. UU.) | Guía para los primeros intervinientes en una escena con evidencias digitales (material complementario) |

### El marco legal, en dos ideas

- **En un proceso penal**, el acceso a dispositivos y comunicaciones requiere
  **autorización judicial** (Ley de Enjuiciamiento Criminal, arts. 588 bis y
  siguientes, en particular el registro de dispositivos del art. 588
  sexies). Un análisis sin autorización puede invalidar la prueba.
- **En una empresa**, el análisis de los equipos corporativos debe respetar
  la intimidad y el secreto de las comunicaciones de los trabajadores:
  - políticas de uso conocidas;
  - proporcionalidad;
  - presencia de testigos o de la representación legal cuando proceda;
  - protección de datos.

  Se desarrolla en la unidad de informes forenses.

### Identificación: trabajar la escena

Hay que tomarse el tiempo necesario:

1. **Observar** el entorno con minuciosidad: equipos encendidos, pantallas,
   cables, notas, dispositivos conectados, routers.
2. **Anotar** cualquier elemento físico o lógico que pueda aportar
   información. **Fotografiar** la escena antes de tocar nada.
3. **Verificar** si cada fuente ayuda a responder alguna de las preguntas
   clave.

Lo que llame la atención **se anota**, sin descartarlo en ese momento: su
relevancia se decide después, con calma.

**Fuentes de evidencia:**
- **dispositivos físicos**: equipos de sobremesa, portátiles, discos, USB,
  móviles, tarjetas, routers y cámaras IP;
- **fuentes lógicas**: ficheros, contenido de la RAM, tabla de procesos,
  conexiones, papelera, registros (*logs*), copias de seguridad.

En la **nube** no hay disco que incautar. Los artefactos (registros,
instantáneas de máquinas, discos virtuales) se descargan del proveedor.
