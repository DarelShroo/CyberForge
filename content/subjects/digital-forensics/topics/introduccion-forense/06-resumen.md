## Resumen

- **Análisis forense informático**: identificar, adquirir, preservar,
  analizar y presentar evidencias digitales **sin alterarlas**.
- **Principio de Locard**: todo contacto deja rastro.
- **Dos escenarios** que pueden coincidir:
  - el **judicial**: admisibilidad, a veces con notario y más tiempo;
  - la **respuesta a incidentes** (DFIR): rapidez para contener.
- **Preguntas clave**: qué, dónde, quién, cuándo (y cuánto tiempo), por qué y
  cómo.

### Fases y metodología

- Cinco fases: **identificación → adquisición → preservación → análisis →
  presentación**. Las dos primeras condicionan todo.
- El proceso debe ser **verificable, reproducible, documentado e
  independiente**.
- Normas y guías: ISO/IEC 27037, UNE 71506, RFC 3227, NIST SP 800-86 y la
  guía ECSI.

### Identificación

- **Observar, anotar y verificar**.
- Fotografiar antes de tocar nada.
- Lo que llama la atención se **anota**.
- Las fuentes son **físicas** (equipos, discos, móviles) y **lógicas**
  (ficheros, RAM, procesos, registros).

### Adquisición y preservación

- Se sigue el **orden de volatilidad**: CPU → **RAM**, procesos, red, ARP →
  disco → configuración física. La RAM es lo primero realista.
- **Copia bit a bit** con bloqueador de escritura.
- **SHA-256** del original y de la copia: deben coincidir.
- Se trabaja sobre la copia.
- En vivo se obtiene la memoria pero se altera algo; en frío no se altera
  nada pero se pierde lo volátil.

### Cadena de custodia

- Identificación unívoca, preservación, marca de tiempo, ubicación y
  responsable, y registros de cada traspaso.
- Incluye a **todos** los que tocan la evidencia.
- Si se rompe, la prueba puede ser **impugnada** por su fiabilidad.

### Herramientas

- **Volatility** para la memoria: `pslist`/`psscan`, `cmdline`, `consoles`,
  `netscan`, `malfind`.
- **The Sleuth Kit** y Autopsy para los discos: `fls`, `istat`, `icat`,
  `mactime`.
- Para móviles, Cellebrite.
- **SIFT** como distribución.
- Para registros, `grep`, `awk` y un SIEM.

### Informe y línea temporal

- **Línea temporal** con marcas **MACB** en **UTC**: hila los hechos.
- **Informe**: **resumen ejecutivo** (sin tecnicismos) y **detalle técnico**
  (evidencias, procedimiento, hallazgos, cronología, conclusiones).
- Indica los datos personales comprometidos.
