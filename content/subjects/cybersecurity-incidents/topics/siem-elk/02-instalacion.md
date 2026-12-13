## Instalación y configuración

El material instala la **versión 6.5.4** en una Raspberry Pi (mínimo 4 GB).
La guía complementaria de la unidad cubre la **8.x**, que cambia sobre todo
en seguridad.

### Elasticsearch

```
# /etc/elasticsearch/elasticsearch.yml
cluster.name: siem.sky.net
node.name: node01.siem.sky.net
network.host: 192.168.1.21
discovery.type: single-node
```

- **Memoria**: Elasticsearch y Logstash son aplicaciones **Java**. Su RAM se
  limita en las **opciones de la máquina virtual Java** (`jvm.options`):
  `-Xms256m` y `-Xmx256m` en el laboratorio. En la 8.x se hace en
  `jvm.options.d/`. Kibana (Node.js) no usa la JVM.
- **Comprobación**: `systemctl status elasticsearch`. Con `nmap -p9200 IP`
  se ve si el puerto está a la escucha (`-sV` intenta identificar el
  servicio). En el navegador, `http://IP:9200` responde con un **JSON** con
  la versión y el clúster.

### Logstash

```
# /etc/logstash/logstash.yml
node.name: node01.siem.sky.net
http.host: "192.168.1.21"
```

También se limita su memoria en `jvm.options`. Si en
`/var/log/logstash/logstash-plain.log` aparece *Successfully started
Logstash API endpoint*, ha arrancado.

### Kibana

```
# kibana.yml
server.port: 80                       # en la 8.x, por defecto 5601
server.host: "192.168.1.21"
elasticsearch.url: "http://192.168.1.21:9200"   # en la 8.x: elasticsearch.hosts
```

El material sustituye el Node.js incluido por la versión 8.14 para ARM y
crea un servicio systemd. Con el puerto 80, no puede convivir con otro
servidor web en la misma máquina.

### Orden de arranque

**Elasticsearch siempre primero**: los demás dependen de él. Después Kibana,
Logstash y la sonda Snort. Kibana puede tardar varios minutos en estar
disponible.

### La 8.x: seguridad activada por defecto

- **TLS y autenticación** activados al instalar.
- Se genera la contraseña del usuario `elastic` y un **token de
  inscripción** (*enrollment token*) para unir Kibana:
  `elasticsearch-create-enrollment-token -s kibana`.
- Kibana se configura con ese token desde el navegador. Para su usuario de
  sistema se usa `elasticsearch-reset-password -u kibana_system`.
- **Filebeat** se instala en cada sonda:
  - `filebeat.yml` con la entrada (`/var/log/snort/…`) y la salida a
    Logstash (puerto **5044**);
  - `filebeat test output` comprueba la conexión;
  - para probar, se puede sacar por consola.
- Logstash escucha a los Beats con `input { beats { port => 5044 } }` y
  escribe en Elasticsearch por HTTPS, con usuario y certificado de la CA.

Un SIEM sin TLS ni autenticación expone todos los registros de la empresa:
la configuración segura **no es opcional**.
