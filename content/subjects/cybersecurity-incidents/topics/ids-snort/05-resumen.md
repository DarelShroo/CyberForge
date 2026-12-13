## Resumen

### SOC, IDS e IPS

- **Tres principios**: protegerse de lo conocido, **alertar de lo
  desconocido** (foco de las unidades 6 y 7) y asumir la vulnerabilidad.
- **SOC**: plataforma, software (agentes IDS y SIEM) y expertos. En
  producción, una sonda por zona que envía al SIEM.
- **IDS**: supervisa y alerta.
- **IPS**: en línea, bloquea (`drop`); necesita dos interfaces.

### Snort

- **Funciones**: rastreo, registro y prevención.
- **Instalación**: el material usa Snort 2 desde apt, gestionado con
  `systemctl`.
- **Configuración**: `snort.conf` (`ipvar HOME_NET`, `EXTERNAL_NET`,
  `local.rules`). Carga a la vez las reglas de la comunidad y las propias.
- **Alertas**: en un fichero; al SIEM por syslog con una **facility**
  (`local6`) y rsyslog.
- **Hoy**: Snort 3 o **Suricata** (misma sintaxis; `suricata.yaml`,
  `fast.log` y `eve.json`).

### Reglas

- **OSI**: ICMP en la capa de red; SSH en la de aplicación (sesiones y
  SFTP); TCP en la de transporte (integridad).
- **Estructura**:
  - *header*: acción, protocolo, origen, puerto, dirección, destino y
    puerto;
  - *trailer*: mensaje y opciones.
- **Opciones clave**: `msg`, `sid` (local ≥ 1000000), `rev`, `itype`,
  `flags:S`, `flow`, `content`, `nocase`, `http_uri` / `http.uri`,
  `detection_filter`.
- **Probar con capturas** (`-r`) y `suricata -T`. Una regla buena salta con
  lo que busca y nada más.

### Cortafuegos

- **iptables**:
  - tablas (`filter`, `nat`…), cadenas (`INPUT`, `OUTPUT`, `FORWARD`,
    `PRE/POSTROUTING`) y objetivos;
  - reenvío con `ip_forward=1`, `MASQUERADE` para que la DMZ salga y
    `DNAT` para publicar servicios;
  - persistencia con `iptables-save >`, `iptables-restore <` e
    `iptables-persistent`.
- El cortafuegos filtra por direcciones; el IDS, por contenido.
