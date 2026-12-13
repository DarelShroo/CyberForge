## Kibana: visualización y tableros

Kibana se usa desde el navegador. Las secciones del material (en la 8.x,
dentro de *Analytics*):

| Sección | Para qué |
|---|---|
| **Discover** | Ver los **índices** y sus documentos; buscar y filtrar (KQL) |
| **Visualize** (Visualize Library / Lens) | Crear **métricas** y gráficos a partir de un índice |
| **Dashboard** | Componer **tableros** con varias visualizaciones |
| **Dev Tools** | Consola para consultar Elasticsearch y el **Grok Debugger** |

En la 8.x, Discover necesita antes una **vista de datos** (*data view*,
antes *index pattern*), por ejemplo `logstash*`, con `@timestamp` como campo
de tiempo.

### Un contador

1. **Visualize → +** → tipo **Metric**, sobre el índice `logstash*`.
2. Agregación **Count**, con una etiqueta (*Custom Label*):
   «Pings desde la red interna».
3. **Filtro**, por ejemplo `sid : 1000001 and ip_origen : 172.16.10.0/24`.
4. **Refresco periódico** (por ejemplo, 5 s). Sin él, el tablero hace una
   consulta y se detiene.
5. **Save**.

### Un histograma

1. Tipo **Vertical Bar**.
2. Eje Y: **Count**, con etiqueta («Número de SSH»).
3. Filtro de la regla (`sid : 1000003`).
4. Eje X: **Date Histogram** sobre `@timestamp`, con intervalo automático o
   de 10 minutos.
5. Ejecutar y guardar.

### El tablero multipunto

**Dashboard → Add**:
- se añaden los contadores (pings de la red interna y externa) y los
  histogramas (SSH y phpMyAdmin);
- se colocan a gusto y se guarda con un nombre.

Con el refresco activo, un ataque se ve crecer en directo.

### Del tablero a la detección

Un tablero lo mira una persona; una **regla de detección** avisa sola. En
Elastic Security:
- reglas por **umbral**: más de N eventos de un origen en T minutos;
- reglas por **secuencia** (EQL): A seguido de B desde la misma IP;
- reglas de **machine learning**.

Es la correlación que hace un SOC en continuo: la etapa final del proceso
SIEM, el análisis para detectar patrones y prevenir.

```
sequence by ip_origen with maxspan=10m
  [ any where sid == "1000003" ] with runs=10
  [ any where sid == "1000005" ]
```
