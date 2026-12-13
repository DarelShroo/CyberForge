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

Ambos se colocan donde el tráfico es más valioso: tras el cortafuegos
perimetral, en la DMZ y delante de los servidores críticos. Su configuración
se estudia en [diseño de redes seguras](#/asignaturas/network-system-hardening/temas/redes-seguras)
y la de cortafuegos y WAF en [seguridad perimetral](#/asignaturas/network-system-hardening/temas/seguridad-perimetral).
