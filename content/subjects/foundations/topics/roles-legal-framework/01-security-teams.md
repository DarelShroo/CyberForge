## Equipos y perfiles profesionales

La ciberseguridad de una organización la sostienen varios equipos con
objetivos distintos que se necesitan entre sí.

| Equipo | Misión | Responsabilidades típicas |
|:--|:--|:--|
| **Red Team** | **Atacar** de forma autorizada, como lo haría un adversario real | Pruebas de intrusión, simulación de campañas, búsqueda de vulnerabilidades y de fallos de detección |
| **Blue Team** | **Defender**: proteger, detectar y responder | Bastionado, gestión de parches, monitorización, respuesta a incidentes |
| **SOC** (*Security Operations Center*) | Centro que **vigila** la seguridad de forma continua (a menudo 24×7) | Recibir y analizar alertas, triaje, escalado y primera respuesta; es parte operativa del Blue Team |
| **Purple Team** | **Unir** ataque y defensa | Red y Blue trabajan juntos: cada técnica de ataque se ejecuta, se comprueba si se detecta y se mejora la defensa |
| **GRC** (*Governance, Risk and Compliance*) | **Gobierno, riesgo y cumplimiento** | Políticas, análisis de riesgos, cumplimiento normativo (RGPD, ENS), relación con la dirección |
| **Auditoría** | **Verificar** de forma independiente | Comprobar que los controles existen y funcionan, y emitir informes con hallazgos y recomendaciones |
| **Yellow Team** | **Construir** software y sistemas seguros | Desarrolladores y arquitectos que integran la seguridad en el diseño y el código (ver la ampliación más abajo) |

### Herramientas y objetivos

| Equipo | Herramientas habituales | Cómo mide su éxito |
|:--|:--|:--|
| **Red Team** | Nmap, Burp Suite, Metasploit, BloodHound, marcos de mando y control | Objetivos alcanzados sin ser detectado; caminos de ataque documentados |
| **Blue Team** | Cortafuegos, EDR, gestión de parches, bastionado (CIS Benchmarks) | Superficie de ataque reducida; tiempo de corrección |
| **SOC** | SIEM (Wazuh, Elastic, Splunk), EDR/XDR, IDS (Suricata, Zeek), gestión de casos | Tiempo medio de detección (MTTD) y de respuesta (MTTR); falsos positivos |
| **Purple Team** | MITRE ATT&CK, Atomic Red Team, MITRE Caldera | Técnicas de ATT&CK cubiertas por una detección que funciona |
| **GRC** | Registro de riesgos, políticas, PILAR (análisis MAGERIT del CCN), cuadros de mando de cumplimiento | Riesgos tratados; cumplimiento de RGPD, ENS, ISO 27001 |
| **Auditoría** | Listas de comprobación, Lynis, OpenSCAP, muestreo de evidencias | Hallazgos verificables con evidencia; seguimiento de su corrección |
| **Yellow Team** | Análisis estático (SAST: Semgrep, SonarQube), análisis de dependencias, revisiones de código | Vulnerabilidades evitadas antes de llegar a producción |

:::ampliacion Yellow Team y los colores combinados
El material original nombra el Yellow Team, pero no lo desarrolla con el
mismo detalle que los demás perfiles. Lo que sigue procede de la
clasificación por colores difundida por April C. Wright (la «pirámide BAD»:
*Build, Attack, Defend*), que no es una norma oficial y cada organización
aplica a su manera:

| Color | Quién | Idea |
|:--|:--|:--|
| **Amarillo** | Quienes **construyen** (desarrollo, arquitectura) | La seguridad empieza en el diseño |
| **Naranja** (amarillo + rojo) | Red Team que **forma** a desarrolladores | Que quien programa piense como un atacante |
| **Verde** (amarillo + azul) | Blue Team que **colabora** con desarrollo | Aplicaciones que registran los eventos que el SOC necesita |
| **Púrpura** (rojo + azul) | Ataque y defensa juntos | Cada técnica probada tiene su detección |
| **Blanco** | Árbitros de los ejercicios | Organizan, fijan las reglas y deciden si una acción está dentro del alcance |

Los temas de desarrollo seguro del curso profundizan en el trabajo del
Yellow Team.
:::

### Cómo colaboran

- El **Red Team** encuentra un camino de ataque; el **Blue Team** lo corrige y
  el **SOC** crea alertas para detectarlo. Si lo hacen juntos y en tiempo
  real, es un ejercicio **Purple Team**.
- **GRC** traduce los hallazgos en **riesgo** para la dirección y fija las
  políticas; la **auditoría** comprueba después que se cumplen.
- El Red Team solo actúa con **autorización expresa y por escrito**, dentro
  de unas reglas acordadas (las RoE del apartado siguiente).

> **Ejemplo.** El Red Team consigue acceso a un servidor con una contraseña
> por defecto. El Blue Team la cambia y revisa el resto de equipos; el SOC
> añade una alerta para los inicios de sesión con cuentas por defecto; GRC
> incorpora a la política la prohibición de mantener credenciales de fábrica
> y la auditoría lo verifica en la siguiente revisión.

### Escenario: los equipos ante un incidente

:::ampliacion Escenario didáctico
Una tienda en línea mediana. El caso es ficticio y muestra cómo se reparten
el **descubrimiento**, la **detección**, la **contención** y la
**documentación** de un incidente.
:::

| Momento | Qué ocurre | Quién actúa | Qué hace |
|:--|:--|:--|:--|
| Semana 1 | Ejercicio autorizado | **Red Team** | Descubre que la API de pedidos acepta *tokens* caducados (fallo de validación) y lo comunica en el informe |
| Semana 1 | Corrección | **Yellow Team** | Corrige la validación y añade una prueba automática para que no vuelva |
| Semana 2 | Detección | **Purple Team** | Repite el ataque y comprueba que el **SOC** no tenía ninguna alerta; crean una regla en el SIEM para *tokens* caducados |
| Semana 6 | Incidente real | **SOC** | La nueva regla salta a las 03:12 en una versión antigua de la API que seguía publicada. Triaje y escalado |
| Semana 6 | Contención | **Blue Team** | Retira la API antigua, revoca los *tokens* y revisa los registros para ver qué datos se consultaron |
| Semana 6 | Obligaciones | **GRC** | Valora si hay brecha de datos personales; se consultaron 300 direcciones de clientes: notificación a la AEPD en 72 horas |
| Semana 10 | Verificación | **Auditoría** | Comprueba que no queda ninguna versión antigua publicada y que el inventario de API está al día |

La lección: el fallo lo **descubrió** un equipo, lo **corrigió** otro y lo
**detectó** un tercero cuando reapareció. Sin colaboración, la versión
antigua habría pasado inadvertida.
