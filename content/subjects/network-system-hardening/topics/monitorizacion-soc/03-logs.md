## Herramientas de almacenamiento de registros (*logs*)

Los registros permiten **vigilar** el sistema (monitorización), **detectar**
incidentes, **investigarlos** después y **demostrar** lo ocurrido (evidencias
exigidas por la normativa). Se generan en cada equipo, pero deben enviarse a
un **sistema centralizado** que recoge información de muchas fuentes:

- Sistemas operativos (Windows **Event Viewer**, Linux **syslog**/journald).
- Aplicaciones (servidor web, FTP, correo…) y **bases de datos**.
- Herramientas de seguridad: antivirus/EDR, **NIDS**, **HIDS**.
- Dispositivos de red: switches, **cortafuegos**, routers, proxies, NAC.

Centralizar permite además aplicar técnicas de **big data** para encontrar
patrones anómalos y conservar los registros aunque el atacante borre los
del equipo.

### El problema: «una aguja en un pajar»

- Crece la **información** recibida (más equipos, más fuentes, más detalle).
- Crecen el número de **ataques** y su **duración**, lo que obliga a
  **retener** más tiempo.
- La **regulación** obliga a conservar registros como evidencia.

El pajar cada vez es más grande y la aguja cambia de forma: lo importante es
**localizar** la información de forma eficiente. Los registros de distintos
dispositivos tienen **formatos, cantidad de información y número de campos
diferentes**, y por eso hay que **parsearlos** y **normalizarlos**.

### Recorrido de un registro hasta el disco

1. **Recopilación** en la fuente (extracción del registro).
2. **Envío** al punto central de recogida (cifrado: los registros contienen
   información sensible sobre equipos, configuraciones y usuarios).
3. **Parseo**: se **extraen los campos útiles** de cada formato (fecha, IP,
   usuario, acción, resultado…).
4. **Indexado**: se construyen **índices** para que la búsqueda sea rápida.
   Es la fase **más crítica** para poder buscar después de forma rápida y
   eficiente entre millones de eventos.
5. **Almacenamiento** en disco.

Algunas herramientas almacenan el registro **antes** de tratarlo (en bruto,
*raw*) y otras **después**.

### Herramientas

| Herramienta | Papel |
|:--|:--|
| **syslog** (rsyslog, syslog-ng) | Servicio de registro de Linux; reenvía a un servidor central (`*.* @@siem.acme.local:514` por TCP; 6514 con TLS) |
| **Event Viewer** (Visor de eventos) | Registros de Windows (Seguridad, Sistema, Aplicación, PowerShell…); se centralizan con *Windows Event Forwarding* o un agente |
| **Logstash**, **Graylog** | Recogida, parseo y almacenamiento centralizado de registros |
| **Splunk** | No nació para seguridad, pero su **indexación** y su capacidad de búsqueda sobre grandes volúmenes lo han hecho habitual en los SOC: mejor búsqueda para detectar amenazas, investigaciones ágiles y tiempos de respuesta cortos |

En la arquitectura de **Splunk**, los *forwarders* recogen y envían, y el
**Splunk Indexer** **procesa los registros y los almacena con índices**
organizados de forma eficiente; el *search head* lanza las búsquedas.

### Retención local y centralizada

En **cada equipo** se guardan registros con **menor retención** (para no
perder información si el envío al SOC falla); en el **sistema centralizado**,
con la retención que exijan la política y la normativa. En Linux, `logrotate`
controla la rotación local:

```
/var/log/auth.log {
    weekly
    rotate 8          # 8 semanas en local
    compress
    missingok
}
```

### Dimensionar el almacenamiento

El tamaño depende del **tamaño y formato** de cada registro, del **tiempo de
retención** y de la **cantidad de fuentes** (y de sus eventos por segundo,
EPS):

```
almacenamiento = EPS × 86 400 s/día × días de retención × bytes por evento
```

Ejemplo de la unidad (cortafuegos perimetral, 2000 eventos/s de 500 bytes):

| Retención | Cálculo | Resultado |
|:--|:--|:--|
| 1 día | 2000 × 86 400 × 500 | 86,4 GB |
| 20 días | × 20 | **1728 GB** |
| 30 días (un mes) | × 30 | **2592 GB** |

> **Corrección al material.** El caso práctico multiplica por
> **20 días** y da 2592 GB «de almacenamiento mensual». 2592 GB corresponde a
> **30 días**; con 20 días el resultado es 1728 GB. A esa cifra hay que sumar
> los índices, las réplicas y la compresión de la herramienta.

Conclusión de la unidad: hay que **elegir bien las fuentes** y la
información que llega, para no consumir recursos de forma ineficiente.

### Errores frecuentes

- Recoger «todo» en modo detallado (*verbose*) sin saber quién lo va a
  analizar ni cuánto ocupa.
- Enviar los registros en claro por la red.
- Dejar los registros solo en el equipo que los genera: el atacante los
  borra.
- Confundir **parseo** (extraer campos) con **indexado** (índices para
  buscar) o con el **envío**.

> **Resumen.** Los registros se recopilan, se envían cifrados a un punto
> central, se parsean, se indexan y se almacenan. Se dimensionan con
> EPS × segundos × días × tamaño, y el indexado es lo que permite buscar
> rápido. Splunk, Logstash, Graylog, syslog y Event Viewer son las
> herramientas de la unidad.
