## Informe y exposición de conclusiones

Exponer los resultados es una de las partes más importantes del análisis.
En IoT el informe debe ser especialmente cuidadoso, porque es habitual
encontrarse con estas situaciones:
- evidencias **poco fiables**, que pueden dar información falsa;
- datos que pueden haberse **alterado o borrado** porque el dispositivo no
  tiene mecanismos que lo impidan;
- y, como resultado, una **cadena de custodia poco sólida**.

### Recomendaciones

1. **Describir la naturaleza de cada fuente de información**:
   - qué es el dispositivo, con su modelo y firmware, y cómo se obtuvo;
   - los **tipos de eventos** que genera;
   - su **línea de tiempo**: referencia horaria y correcciones aplicadas;
   - la **naturaleza de sus errores**, si los hay;
   - su **fiabilidad**.
2. **Describir la cadena de custodia** y cómo se elaboró, incluidas las
   entregas de terceros como el fabricante o la operadora.
3. Distinguir los **hechos** de las **inferencias**. Por ejemplo: «la
   cámara registró una conexión RTSP desde 192.168.1.77 a las 02:13:48
   (hora corregida)» frente a «el sospechoso vio el directo».
4. Reconocer las **limitaciones**: firmware cifrado, datos que solo estaban
   en la nube, fuentes descartadas.
5. Como en cualquier informe forense:
   - un **resumen ejecutivo** para quien decide;
   - un **detalle técnico** reproducible para otro perito;
   - las **conclusiones** respondiendo a las preguntas del encargo.

### Exposición oral

- Explicar los dispositivos con analogías sencillas: «la cámara no tiene
  pila para el reloj; tras el apagón creyó que estábamos en 1970».
- Llevar preparada la justificación de cada corrección de hora y de cada
  fuente descartada: es lo que la otra parte intentará cuestionar.
- No exagerar el grado de certeza.
