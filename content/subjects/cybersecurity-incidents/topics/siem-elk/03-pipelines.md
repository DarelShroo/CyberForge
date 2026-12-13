## Pipelines y Grok

Un **pipeline** de Logstash tiene tres partes, en `/etc/logstash/conf.d/`:

```
input  { file { path => ["/var/log/snort_alerts.log"] start_position => beginning } }
filter { grok { match => { "message" => "%{GREEDYDATA:cadena}" } } }
output { elasticsearch { hosts => ["http://192.168.1.21:9200"] index => "logstash" } }
```

| Parte | Qué hace | Ejemplos |
|---|---|---|
| **Entrada** | De dónde se leen los datos | `file` (fichero), `beats` (Filebeat), `syslog`, `tcp` |
| **Filtrado** | Dar estructura a cada mensaje | `grok`, `date`, `mutate`, `geoip`, `json` |
| **Salida** | A dónde va el resultado | `elasticsearch` (índice), `file`, `stdout` |

### Grok

**Grok** convierte una línea de texto en **campos** con patrones con nombre:
`%{PATRÓN:campo}`. Cada patrón es una expresión regular predefinida:

| Patrón | Captura |
|---|---|
| `GREEDYDATA` | Todo lo que queda, **codicioso**: una cadena completa en una variable |
| `DATA` | Cualquier texto, lo mínimo posible |
| `WORD` | Una palabra (letras, números y `_`; **sin guiones**) |
| `INT`, `NUMBER` | Números |
| `IP`, `IPV4` | Direcciones IP |
| `HOSTNAME` | Nombres de máquina, con guiones y puntos |
| `SYSLOGTIMESTAMP` | `Sep 29 17:37:38` |
| `MONTH`, `MONTHDAY`, `HOUR`, `MINUTE`, `SECOND`, `SPACE` | Partes de la fecha y espacios |

Además:
- el **punto** `.` es el **comodín**: cualquier carácter, por ejemplo un
  espacio;
- los caracteres especiales se escapan: `\[`, `\{`;
- lo opcional se pone entre `(?: … )?`.

Del más simple al completo, sobre una alerta de Snort:

```
Sep 29 17:37:38 claudiosiem snort: [1:3000002:0] Acceso SSH {TCP} 192.168.1.64:55317 -> 192.168.1.29:22

%{GREEDYDATA:cadena}
%{SYSLOGTIMESTAMP:fecha} %{HOSTNAME:maquina} %{WORD:programa}: \[1:%{INT:sid}:%{INT:rev}\] %{DATA:mensaje}
  \{%{WORD:protocolo}\} %{IP:ip_origen}(?::%{INT:puerto_origen})? -> %{IP:ip_destino}(?::%{INT:puerto_destino})?
```

La salida es un **JSON** con un campo por nombre. Errores típicos:
- `WORD` para una máquina llamada `ids-dmz`: el guion rompe el patrón;
- puertos obligatorios: las alertas ICMP no los tienen y fallan.

Las líneas que no encajan se etiquetan `_grokparsefailure`.

### Más filtros

```
filter {
  grok   { match => { "message" => "…" } }
  date   { match => [ "fecha", "MMM  d HH:mm:ss", "MMM dd HH:mm:ss" ] }   # → @timestamp
  mutate { convert => { "puerto_destino" => "integer" } }
  if "_grokparsefailure" in [tags] { drop { } }
}
```

- `date` fija `@timestamp` desde la fecha del registro. Syslog no lleva
  año: se toma el actual.
- Con varios `match`, Grok prueba los patrones en orden: uno para TCP y otro
  para ICMP, como hace el material.

### Probar los patrones

En Kibana, **Dev Tools → Grok Debugger** aplica un patrón a una línea de
ejemplo y muestra los campos. En la consola de Dev Tools,
`POST logstash/_search` muestra lo que ha llegado al índice.
