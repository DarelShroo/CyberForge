Has recorrido el camino de una alerta en un SIEM.

- **Grok.**
  - Un patrón grok es una expresión regular con nombres.
  - `HOSTNAME` en lugar de `WORD`, para los nombres con guiones de las
    sondas.
  - Puertos **opcionales**, para que las alertas ICMP no acaben como
    `_grokparsefailure`.
  - Probarlo con líneas que no has visto es lo que hace el *Grok Debugger*
    de Kibana.
- **Índice.**
  - Un documento por alerta con campos normalizados y `@timestamp`.
  - Syslog no lleva año: el filtro `date` de Logstash lo añade.
  - Las líneas que no son alertas no deben contaminar el índice.
- **Tablero.**
  - Los contadores y el histograma son las *Visualize* de Kibana: `Count`
    con un filtro y un *Date Histogram* sobre `@timestamp`.
  - El pico de las 10:20 y las 10:30 salta a la vista.
- **Correlación multipunto.**
  - Ninguna sonda por sí sola cuenta la historia completa.
  - `203.0.113.66` hace 14 intentos SSH en menos de 5 minutos contra la
    DMZ, entra después en phpMyAdmin y también prueba la VPN.
  - `203.0.113.99`, con una ráfaga pero sin acceso posterior, y
    `198.51.100.9`, con acceso pero sin ráfaga, son ruido para esta regla.

En un ELK real:
- **Filebeat** lleva los registros de cada sonda a **Logstash**;
- el `grok` y el `date` van en el *pipeline*;
- **Elasticsearch** guarda el índice;
- **Kibana** dibuja el tablero;
- la correlación es una regla de detección de Elastic Security, o una
  consulta EQL o ES|QL.
