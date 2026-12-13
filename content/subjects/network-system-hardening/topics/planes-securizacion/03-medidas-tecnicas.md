## Medidas técnicas de seguridad

Una **medida técnica** se basa en una o varias tecnologías y protege un activo
o servicio frente a amenazas, normalmente en sus tres dimensiones:
confidencialidad, integridad y disponibilidad. Revisar uno a uno los ficheros
en busca de virus sería una tarea imposible para una persona; un antimalware
lo hace de forma eficaz y sin cansarse.

Se agrupan en **preventivas** (evitan que la amenaza se materialice) y
**reactivas** (contienen, eliminan o corrigen un incidente ya producido).
Algunas herramientas tienen ambas facetas. Ambos grupos se **complementan**:
tener buenas medidas preventivas no hace innecesarias las reactivas.

| Herramienta | Preventiva | Reactiva | Qué hace |
|:--|:-:|:-:|:--|
| Antimalware | ✔ | | Detecta y bloquea software malicioso conocido |
| **EDR / XDR** | ✔ | ✔ | Detección y respuesta en el *endpoint* (EDR, 1.ª generación) o extendida a red, correo y nube (XDR); usan análisis de comportamiento e IA; pueden aislar el equipo |
| Cortafuegos | ✔ | | Permite o bloquea tráfico según reglas |
| **Copias de seguridad** | ✔ | | Permiten recuperar la información; pilar de la contingencia |
| **DLP** | ✔ | | Evita la fuga o el envío no autorizado de información |
| Verificación de integridad | ✔ | ✔ | Base de datos de *hashes* de ficheros; alerta ante cambios y puede restaurar (p. ej. AIDE, ver BRS09) |
| Conexiones seguras (VPN, TLS) | ✔ | | Cifran el tráfico: quien lo intercepta no puede leerlo |
| **IDS** | ✔ | | Detecta comportamientos anómalos en la red o en un host y **avisa** |
| **IPS** | | ✔ | IDS que además **actúa** (bloquea) |
| *Virtual patching* | ✔ | ✔ | Protege sistemas que no se pueden parchear filtrando los ataques contra sus vulnerabilidades |
| **SIEM** | ✔ | | Recoge y correlaciona eventos de muchas fuentes para detectar anomalías |
| Plan de contingencia | | ✔ | Política que combina copias, gestión de incidentes y procedimientos para restaurar la actividad |

> **Corrección del material.** El texto del curso desarrolla SIEM como
> «sistemas de identificación de eventos de seguridad». Las siglas significan
> *Security Information and Event Management* (gestión de información y
> eventos de seguridad).

INCIBE mantiene un **catálogo de empresas y soluciones de ciberseguridad** con
miles de productos y servicios clasificados por categoría, útil para elegir
proveedor.
