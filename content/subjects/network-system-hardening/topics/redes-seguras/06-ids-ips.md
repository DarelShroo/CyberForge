## Monitorización: IDS e IPS

| | **IDS** (detección) | **IPS** (prevención) |
|:--|:--|:--|
| Qué hace | Analiza el tráfico o la actividad y **alerta** | Además **actúa**: descarta paquetes, corta conexiones, bloquea |
| Despliegue de red | Pasivo: copia del tráfico (puerto espejo/SPAN o TAP) | **En línea**: el tráfico atraviesa el IPS |
| Carácter | Reactivo | Preventivo |
| Riesgo | Detecta tarde | Un falso positivo **corta tráfico legítimo** |

Hoy casi todas las soluciones combinan ambas funciones, a menudo dentro de
cortafuegos de nueva generación o UTM.

### Dónde se instalan

- **NIDS/NIPS** (red): vigilan un segmento completo y protegen varios equipos a
  la vez. Interpretan cabeceras y contenido de TCP, UDP, ICMP y aplicaciones;
  detectan escaneos, herramientas conocidas, sesiones no permitidas
  (telnet, FTP) y secuencias de ataques conocidos. Necesitan configurar el
  *switch* (SPAN) para ver el tráfico.
- **HIDS/HIPS** (equipo): instalados en servidores o puestos críticos. Ven
  registros, integridad de ficheros (AIDE, BRS09), procesos y su tráfico.
  Consumen recursos del equipo y pueden **reaccionar**: bloquear una cuenta o
  una IP (p. ej. **fail2ban**), ejecutar un *script*, alertar.
- **Híbridos**: HIDS con capacidad de analizar la red.

### Cómo detectan

- **Firmas**: reglas que describen ataques conocidos. Precisas, pero no ven
  ataques nuevos hasta que hay regla (**ventana de oportunidad**).
- **Anomalías**: modelo del comportamiento normal y alertas por desviación.
  Ven ataques nuevos, con más **falsos positivos**.

Errores: **falso positivo** (alerta sin ataque: ruido y trabajo de afinado)
y **falso negativo** (ataque sin alerta: el error grave).

### Reglas de Snort/Suricata

```
alert tcp $EXTERNAL_NET any -> $HOME_NET 22 (msg:"Fuerza bruta SSH"; flags:S; \
  detection_filter:track by_src, count 5, seconds 60; sid:1000001; rev:1;)
```

Acción (`alert`, `drop`, `pass`), protocolo, origen → destino y, entre
paréntesis, las opciones: mensaje, condiciones (`content`, `flags`, umbrales)
e identificador (`sid`, `rev`). Soluciones libres: **Snort 3**, **Suricata**
(multihilo, también IPS) y **Zeek** (análisis de tráfico y registros).

> **Nota.** Snort ya no se distribuye en Debian 12 y Suricata no está en su
> repositorio principal, y además necesitan más memoria de la que tiene el
> laboratorio de CyberForge, así que la práctica de IDS se trabaja aquí con
> reglas y su interpretación. En la tarea oficial se instala en una máquina
> virtual y se lanza un `nmap` contra ella.

### Limitaciones y evasión

- El **tráfico cifrado** (TLS, VPN, SSH) oculta el contenido: un NIDS solo ve
  metadatos (direcciones, SNI, huellas TLS) salvo que se descifre en un *proxy*.
- **Inserción y evasión**: fragmentar paquetes, alterar su orden o su
  contenido, canales encubiertos, falsificar el origen.
- **DoS contra el IDS**: inundarlo de eventos, llenar sus registros o
  provocar bloqueos automáticos de cuentas legítimas (un HIPS mal ajustado se
  convierte en arma).
- Con muchos sensores, gestionar los eventos es complejo: se centralizan en
  un **SIEM** (asignatura de Incidentes).

IDS e IPS son una pieza más de la defensa, no una solución completa.
