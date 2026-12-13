## Línea temporal y cadena de custodia

Para que una evidencia valga en un juicio hace falta una **cadena de
custodia fiable**:
- de dónde proceden los datos;
- quién los ha manejado;
- quién los ha modificado y qué ha cambiado;
- cuándo ocurrió todo exactamente.

En IoT conseguirlo es más complejo, también técnicamente.

### Dos puntos de fallo

1. **El seguimiento fiable de la fuente**: quién envió, recibió y alteró los
   datos, y si estaba autorizado. Muchas veces el dato llega a través de un
   **concentrador o puente**, que puede generar eventos no fiables por un
   error en el origen o por una hora equivocada.
2. **La línea temporal**: cuándo sucedieron los hechos, con un **sello de
   tiempo** coherente.

Por diseño, los dispositivos IoT fallan más que los sistemas de TI
tradicionales y pierden más datos, porque no están pensados para ser
robustos. Generan muchos eventos, y muchos de ellos no son fiables. El
analista acaba trabajando con una mezcla de eventos fiables, corruptos y
dudosos que no deja distinguir lo válido de lo descartable. Esto afecta a la
línea temporal y a la validez de la fuente, y con ello a la cadena de
custodia y a la propia evidencia.

### Problemas típicos con la hora

- **Sin reloj con batería** (RTC): tras un corte de luz, el dispositivo
  arranca en **1970-01-01** (época Unix) o en la fecha de compilación del
  firmware, hasta que sincroniza por **NTP**. Los eventos de ese intervalo
  hay que corregirlos con el desfase que revela la sincronización.
- **Zona horaria** desconocida o mal configurada; cambios de horario de
  verano.
- **Deriva** del reloj en dispositivos que nunca sincronizan.
- Eventos con la hora **del concentrador o de la nube** (la de recepción)
  en lugar de la del suceso.
- Búferes circulares que **sobrescriben** lo antiguo.

### Cómo tratarlo

1. Revisar **cada fuente**, a mano y con herramientas, y anotar su
   referencia horaria: UTC o local, y si sincroniza.
2. Buscar **anclas**: eventos que aparecen en dos fuentes a la vez. Por
   ejemplo, la cámara detecta movimiento y el router registra la conexión
   del móvil. Con ellas se calcula el desfase de cada fuente.
3. **Normalizar** todas las horas a UTC, conservando la original junto a la
   corregida.
4. **Descartar** las fuentes que generan eventos no fiables y explicar por
   qué.
5. Documentar cada corrección en el informe y en la cadena de custodia.
