## Resumen

### El SIEM

- **Etapas**: detección (IDS), filtrado, clasificación y almacenamiento, y
  análisis continuo para prevenir.
- **Funciones**: recoger, normalizar, almacenar, **correlacionar** y
  presentar.

### Componentes de ELK

| Componente | Función | Detalles |
|---|---|---|
| **Elasticsearch** | Almacenamiento | NoSQL, puerto 9200, JSON |
| **Logstash** | Filtrado | ETL, pipelines con Grok |
| **Kibana** | Monitorización | Node.js, navegador |
| **Filebeat** | Envío | De cada sonda a Logstash (5044) |

### Instalación

- **Memoria**: Elasticsearch y Logstash, en las opciones de la **JVM**.
- **Orden de arranque**: **Elasticsearch primero**.
- **Comprobaciones**: `nmap -p9200` y el JSON en el navegador.
- **La 8.x**: TLS y autenticación por defecto, token de inscripción para
  Kibana y Filebeat en cada sonda.

### Pipelines y Grok

- **Partes**: entrada (`file`, `beats`), filtro (`grok`, `date`, `mutate`)
  y salida (`elasticsearch`).
- **Grok**: `%{PATRÓN:campo}`.
  - `GREEDYDATA` captura todo;
  - el **punto** es el comodín;
  - `HOSTNAME` para nombres con guiones;
  - lo opcional, entre `(?: … )?`.
- Las líneas que no encajan quedan como `_grokparsefailure`.
- Los patrones se prueban en el **Grok Debugger** de Kibana (Dev Tools).

### Kibana

- **Discover** muestra los índices; **Visualize** crea métricas e
  histogramas (Count, Date Histogram, filtros, refresco); **Dashboard**
  compone tableros.
- **Reglas de detección** (umbral, secuencia) para que la correlación avise
  sola.
