## Formato y esquema del informe

No existe un modelo **oficial ni unificado**: en el ámbito forense hay desde
informes periciales para un juzgado hasta informes de respuesta a
incidentes, como los que publica The DFIR Report. Pero hay un esquema que se
considera **buena práctica**:

| Apartado | Contenido |
|---|---|
| **Resumen ejecutivo** | Las principales conclusiones a alto nivel, en lenguaje formal, directo y sin tecnicismos. Va al principio, tras la portada |
| **Presentación** | Nombre completo de los autores, número de colegiado o tarjeta profesional, titulación, resumen de la capacitación en el área y parte que requiere el informe (un juzgado, un cliente…) |
| **Alcance** | Ámbito de la investigación, motivo de la contratación y **preguntas concretas** que hay que responder |
| **Antecedentes** | Plantilla de toma de datos inicial, **autorización de acceso** y contexto o situación particular de la investigación, para que el lector entienda sus condicionantes |
| **Investigación** | Fuentes de información y datos de partida; normas, estándares y leyes aplicables; terminología y abreviaturas; **herramientas**; **limitaciones**; garantía de custodia y salvaguarda de evidencias; evidencias declaradas en el acta notarial; geolocalización; **línea de tiempo**; investigación realizada y proceso de análisis |
| **Conclusiones** | **Dictamen final**, conclusiones finales y **hechos que las soportan** |
| **Anexos** | Toda la información en bruto necesaria para que un tercero pueda reproducir el análisis: documentos de análisis detallados, documentos regulatorios o específicos y documento de garantías de las evidencias |

### Detalles que se suelen olvidar

- Las **conclusiones** van siempre **dentro** del informe, nunca en un anexo,
  aunque sean extensas: son su parte principal.
- Las **«fuentes de información y datos de partida»** van en Investigación,
  no en Antecedentes. Y la **«investigación realizada»** va en
  Investigación, no en Anexos.
- **Figuras** con pie, que diga qué muestran y de dónde salen.
- **Horas** siempre con su **zona horaria**. Lo ideal es normalizarlas todas
  a UTC e indicar la conversión.
- **Paginación**, control de versiones, fecha y **firma**, que puede ser
  electrónica.
- La **metodología**: las normas de referencia (ISO/IEC 27037, UNE 71506)
  y las fases seguidas.
