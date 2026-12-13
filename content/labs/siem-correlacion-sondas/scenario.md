El SOC ya tiene **tres sondas Snort**: en la DMZ (`ids-dmz`), en la LAN
(`ids-lan`) y en el acceso VPN (`ids-vpn`). Todas envían sus alertas por
syslog a la máquina SIEM, que las guarda en `/var/log/central/snort.log`.

Ahora toca lo que hace el SIEM con ese registro:

1. **Filtrar**: un patrón **grok**, el filtro de Logstash, que convierta
   cada línea en campos.
2. **Indexar**: un documento por alerta con su `@timestamp`, lo que
   Logstash enviaría a Elasticsearch.
3. **Tablero**: los contadores de ping por red de origen y los totales de
   SSH y phpMyAdmin.
4. **Histograma** de intentos SSH por intervalos de 10 minutos.
5. **Correlación**: una regla que junta lo que ven varias sondas.

El stack ELK no cabe en este entorno (256 MB de memoria). Aquí se hace el
mismo proceso con herramientas de consola:
- `grok-test` aplica tu patrón con las definiciones estándar de Logstash y
  el mismo motor de expresiones (Oniguruma, a través de `jq`);
- `jq` hace de Elasticsearch y Kibana.

**Cómo se comprueba.**
- El patrón se prueba con líneas que no están en el registro: otras sondas,
  otros días y otros mensajes.
- El índice, los contadores, el histograma y la correlación se comparan con
  los eventos que generaron el registro.
