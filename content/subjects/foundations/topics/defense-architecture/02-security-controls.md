## Clasificación de las medidas de seguridad

### Preventivas, detectivas y correctivas

Según **cuándo** actúan respecto a un incidente:

| Tipo | Objetivo | Ejemplos |
|:--|:--|:--|
| **Preventivas** | Evitar que el incidente ocurra | Cortafuegos, MFA, permisos mínimos, parches, cifrado, formación |
| **Detectivas** | Descubrir que está ocurriendo o que ha ocurrido | IDS, revisión de registros, alertas, comprobación de *hashes* |
| **Correctivas** | Limitar el daño y volver a la normalidad | Restaurar copias, aislar un equipo, aplicar un parche tras el incidente, IPS que corta una conexión |

Una buena arquitectura combina los tres tipos: la prevención nunca es
perfecta, así que hay que **detectar** lo que pase y saber **corregirlo**.
Una misma herramienta puede tener varios papeles (un IPS detecta y bloquea).

### Firewall tradicional frente a WAF

| | **Firewall tradicional** | **WAF** (*Web Application Firewall*) |
|:--|:--|:--|
| Capas | **L3/L4**: IP, protocolo, puertos | **L7**: el contenido de HTTP/HTTPS |
| Decide por | Origen, destino, puerto y estado de la conexión | URL, parámetros, cabeceras y cuerpo de la petición |
| Ve una **inyección SQL** o un **XSS** | No: la petición llega al puerto 443 permitido | Sí: reconoce el patrón dentro de la petición |
| **APIs** | Solo puede abrir o cerrar el puerto | Valida peticiones a la API (formato, métodos, abusos) |

- **Inyección SQL**: el atacante mete instrucciones SQL en un campo
  (p. ej. `' OR '1'='1`) para que la base de datos ejecute lo que él quiere.
- **XSS** (*Cross-Site Scripting*): inyecta código JavaScript en una página
  para que se ejecute en el navegador de otros usuarios.

No se sustituyen: el *firewall* reduce lo que llega al servidor; el WAF
inspecciona lo que sí debe llegar.

### IDS frente a IPS

| | **IDS** (sistema de detección de intrusiones) | **IPS** (sistema de prevención de intrusiones) |
|:--|:--|:--|
| Actuación | **Detección pasiva**: analiza y **alerta** | **Prevención activa**: analiza y **bloquea** |
| Ubicación | Fuera del camino del tráfico: recibe una **copia** (puerto espejo) | **En línea** (*inline*): el tráfico lo atraviesa |
| Si se equivoca (falso positivo) | Una alerta de más | Corta tráfico legítimo |
| Si falla o se satura | La red sigue funcionando sin vigilancia | Puede cortar la red, salvo que se configure para dejar pasar |
| Tipo de medida | Detectiva | Preventiva (y correctiva) |

### Arquitecturas de despliegue

- **IDS fuera de banda**: recibe una **copia** del tráfico por un **puerto
  espejo** (SPAN) del conmutador o por un **TAP** (un dispositivo que copia
  el tráfico del cable). Si se cae, la red no lo nota.
- **IPS en línea**: se intercala en el cable o en el cortafuegos (muchos
  cortafuegos de nueva generación lo integran). Debe dimensionarse para todo
  el tráfico y decidir qué pasa si falla: dejar pasar (*fail-open*,
  prioriza la disponibilidad) o cortar (*fail-closed*, prioriza la
  seguridad).
- **NIDS/NIPS** (de red) frente a **HIDS** (de equipo): el de red ve el
  tráfico de un segmento; el de equipo vigila un servidor concreto
  (ficheros, registros, procesos) e incluso el tráfico cifrado, que en el
  equipo ya está descifrado.
- **Monitorización**: las alertas de IDS/IPS, cortafuegos, WAF y equipos se
  envían a un **SIEM**, donde el SOC las correlaciona. El **bloqueo
  automático** de un IPS se reserva para firmas muy fiables, para que un
  falso positivo no corte el negocio.

<figure class="diagram"><svg viewBox="0 0 680 300" role="img" aria-labelledby="ad-t ad-d"><title id="ad-t">Arquitectura defensiva</title><desc id="ad-d">Internet entra por un cortafuegos L3/L4 con IPS en línea; tras él, la DMZ con un WAF delante del servidor web y la red interna. Un IDS recibe copia del tráfico por un puerto espejo. Todo envía registros al SIEM.</desc><rect class="box-danger" x="10" y="120" width="90" height="44" rx="4"/><text x="55" y="146" text-anchor="middle">Internet</text><rect class="box-accent" x="140" y="112" width="120" height="60" rx="4"/><text x="200" y="136" text-anchor="middle" class="t-title">Cortafuegos</text><text x="200" y="154" text-anchor="middle" class="t-muted">L3/L4 + IPS</text><line class="line" x1="100" y1="142" x2="140" y2="142"/><rect class="zone" x="290" y="20" width="230" height="110" rx="6"/><text x="300" y="38" class="t-muted">DMZ</text><rect class="box-info" x="300" y="50" width="80" height="60" rx="4"/><text x="340" y="76" text-anchor="middle" class="t-title">WAF</text><text x="340" y="94" text-anchor="middle" class="t-muted">L7</text><rect class="box" x="410" y="50" width="100" height="60" rx="4"/><text x="460" y="84" text-anchor="middle">Web</text><line class="line" x1="380" y1="80" x2="410" y2="80"/><line class="line" x1="260" y1="130" x2="300" y2="80"/><rect class="zone" x="290" y="160" width="230" height="120" rx="6"/><text x="300" y="178" class="t-muted">Red interna</text><rect class="box" x="300" y="190" width="100" height="70" rx="4"/><text x="350" y="222" text-anchor="middle">Servidores</text><text x="350" y="240" text-anchor="middle" class="t-muted">HIDS</text><rect class="box" x="410" y="190" width="100" height="70" rx="4"/><text x="460" y="230" text-anchor="middle">Usuarios</text><line class="line" x1="260" y1="155" x2="300" y2="220"/><rect class="box-warn" x="140" y="220" width="120" height="50" rx="4"/><text x="200" y="242" text-anchor="middle" class="t-title">IDS</text><text x="200" y="259" text-anchor="middle" class="t-muted">copia (SPAN/TAP)</text><line class="line-danger" x1="200" y1="172" x2="200" y2="220"/><rect class="box-info" x="560" y="120" width="110" height="60" rx="4"/><text x="615" y="146" text-anchor="middle" class="t-title">SIEM</text><text x="615" y="164" text-anchor="middle" class="t-muted">SOC</text><line class="line" x1="520" y1="80" x2="560" y2="140"/><line class="line" x1="520" y1="225" x2="560" y2="160"/></svg><figcaption>El cortafuegos filtra por IP y puerto; el WAF inspecciona el HTTP de la web; el IDS observa una copia; el SIEM centraliza todo para el SOC.</figcaption></figure>

Ambos se colocan donde el tráfico es más valioso: tras el cortafuegos
perimetral, en la DMZ y delante de los servidores críticos. Su configuración
se estudia en [diseño de redes seguras](#/asignaturas/network-system-hardening/temas/redes-seguras)
y la de cortafuegos y WAF en [seguridad perimetral](#/asignaturas/network-system-hardening/temas/seguridad-perimetral).
