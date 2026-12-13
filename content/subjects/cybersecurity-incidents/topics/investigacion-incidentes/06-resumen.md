## Resumen

### Gestión

- **Fases**: preparación (personas, procedimientos, tecnología),
  identificación, contención, mitigación, recuperación y post-incidente.
- **CSIRT de referencia** (INCIBE-CERT): apertura, priorización y
  resolución.

### Recopilación (RFC 3227)

- **Principios**: imagen precisa, notas con hora y zona, minimizar cambios,
  recoger antes de analizar, orden de volatilidad.
- **Volatilidad**: caché, procesos, memoria, red; después temporales,
  disco, registros, topología y documentos.
- **Evitar**:
  - apagar;
  - fiarse de los programas del sistema;
  - alterar las fechas de acceso.
- **Privacidad**: autorización por escrito, NDA y minimización (nada de
  «Diógenes del dato»).
- **Procedimiento**: recoger todo lo sospechoso, documentar cada tarea y su
  secuencia, mantener la cadena de custodia y, al final, descartar lo
  inútil.
- **Transparencia**: métodos conocidos, reproducibles y que no alteran.
- **Pasos**: dónde, qué, orden, recogida, reloj, qué más, documentar y las
  personas.

### Almacenamiento

- **Cadena de custodia** (quién, cuándo, dónde, cómo y traspasos) y almacén
  seguro, cifrado y con control de acceso.
- No guardar el malware con los datos; muestras en cuarentena.
- Cuidado con el **fuego amigo**.
- **Kit**: herramientas propias, de consola, en solo lectura: procesos,
  estado del sistema y copia bit a bit.
- «Si te mido, te interfiero».

### Análisis e investigación

- **Análisis preliminar**: identificar, eliminar lo sobrante, complementar
  y correlacionar.
- **Antes**: Red Team, SOC, SIEM, pruebas de intrusión, riesgos.
- **Durante**: plan de respuesta, Blue y Purple Team.
- **Después**: DFIR, IoC e IoA.
- Un buen IoC no da falsos positivos.

### Intercambio y contención

- Notificar a organismos (Ventanilla Única), proveedores y socios.
- Compartir IoC con STIX o MISP, con TLP.
- **Triaje**: evaluar, clasificar y priorizar.
- **Contener sin destruir**: aislar, recoger, conservar la muestra y, solo
  entonces, detener, deshabilitar la persistencia, bloquear IoC y cambiar
  credenciales.
