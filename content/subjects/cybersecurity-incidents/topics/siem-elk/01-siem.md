## El SIEM en el SOC

La detección del IDS es **la primera etapa** del tratamiento de la
información en un SOC. Después hay que **filtrar, clasificar y almacenar**
lo recogido. La etapa final, continua, es el **análisis** para detectar
patrones de ataque y sacar conclusiones para la prevención.

Un **SIEM** (*Security Information and Event Management*) hace ese trabajo:
- **recoge** registros de muchas fuentes: sondas IDS, servidores,
  cortafuegos, aplicaciones;
- los **normaliza** a campos comunes;
- los **almacena** indexados;
- los **correlaciona** para encontrar lo que ninguna fuente ve sola;
- los **presenta** en métricas, histogramas y tableros, y genera
  **alarmas**.

### El stack ELK

| Componente | Papel en el SOC | Detalles |
|---|---|---|
| **Elasticsearch** | **Almacenamiento**: el corazón del SIEM | Base de datos **NoSQL** (*Not only SQL*) que guarda cualquier documento JSON aunque no encaje en una estructura fija; escala a grandes volúmenes. Puerto **9200**; responde en **JSON** |
| **Logstash** | **Filtrado** | Herramienta **ETL** (*Extract, Transform, Load*). Sus **pipelines** leen los registros, los filtran con **Grok** y los insertan en Elasticsearch |
| **Kibana** | **Monitorización** | Cuadros de mando, métricas, alarmas y herramientas de desarrollo. Basado en **Node.js**; se usa con un **navegador**, sin instalar nada en el PC |
| **Beats** (Filebeat) | Transporte | Agentes ligeros en cada sonda o servidor que envían los registros a Logstash o a Elasticsearch |

Flujo del prototipo del módulo: Snort escribe sus alertas, Logstash las lee
y las filtra, Elasticsearch las guarda y Kibana las muestra. En producción,
**Filebeat** en cada sonda lleva los registros a un Logstash central: es la
monitorización **multipunto** de la tarea.

### SIEM y correlación

La ventaja del SIEM es **correlacionar**. Un ejemplo:
1. la sonda de la DMZ ve una ráfaga de intentos SSH;
2. minutos después ve un acceso a phpMyAdmin desde la misma IP;
3. la de la VPN ve a esa IP probando también.

Por separado son tres avisos menores; juntos son un ataque dirigido. Los
SIEM expresan esto con **reglas de correlación**:
- condiciones;
- ventanas de tiempo;
- umbrales;
- secuencias.

### Alternativas

- **Comerciales**: Splunk, IBM QRadar, Microsoft Sentinel.
- **Abiertas**: Wazuh (basado en OpenSearch, la bifurcación abierta de
  Elasticsearch), Graylog, Security Onion (que integra Suricata, Zeek y
  Elastic).
- En España, la plataforma **GLORIA** del CCN-CERT para el sector público.
