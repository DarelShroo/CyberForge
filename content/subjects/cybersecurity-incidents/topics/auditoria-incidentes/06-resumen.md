## Resumen

### Incidentes y taxonomía

- **Incidente**: evento inesperado que puede comprometer el negocio y la
  seguridad de la información. Para combatirlo hay que conocer su
  tipología, su impacto y su causa raíz, y contenerlo.
- **Taxonomía** de INCIBE-CERT y la Guía Nacional, basada en la RSIT:
  contenido abusivo, contenido dañino, obtención de información, intento
  de intrusión, intrusión, disponibilidad, compromiso de la información,
  fraude, vulnerabilidad y otros.
- Para clasificar hay que preguntarse si el atacante **intenta** o **ya ha
  entrado**, si la información se **compromete** o si es una **debilidad**
  sin explotar.

### Detección

- **Precursor**: puede ocurrir (escáner, nuevo exploit, amenaza anunciada).
- **Indicador**: puede haber ocurrido o estar ocurriendo (alertas del IDS o
  del antivirus, intentos fallidos, cambios no previstos).
- **Fuentes**: red, equipos, aplicaciones, SIEM, personas y fuentes
  externas.
- En el sector público: SAT-SARA, SAT-INET y SAT-ICS del CCN-CERT.

### Seguridad física

- ISO/IEC 27001:2022, tema 7.
- **Áreas seguras**: perímetro, entrada, oficinas, amenazas ambientales,
  trabajo en áreas seguras, carga y descarga, monitorización.
- **Equipos**: emplazamiento, suministros, cableado, mantenimiento,
  retirada, fuera de las instalaciones, eliminación segura, equipo
  desatendido, puesto despejado.

### OSINT

- **Proceso**: requisitos, fuentes, adquisición, procesamiento, análisis y
  presentación.
- **Problemas**: exceso de información y fiabilidad de las fuentes.
- **Herramientas**: buscadores y *dorks*, Shodan, metadatos (Metagoofil,
  exiftool, FOCA), dominios, theHarvester, Maltego y Palantir.
- Los **metadatos** de los documentos publicados revelan nombres, usuarios,
  servidores y software: hay que limpiarlos.

### Gestión

- **Detección temprana**, apoyada en el SIEM y el forense; medición del
  rendimiento.
- **Valoración**: peligrosidad e impacto, que fijan la prioridad, el
  escalado y la notificación.
- **Ticket** con clasificación, acciones, comunicaciones y estado.
- **Riesgo** (MAGERIT/PILAR): valor × degradación × frecuencia, reducido con
  salvaguardas hasta el riesgo residual.
