## Incidentes y taxonomía

Un **incidente de ciberseguridad** es un evento, o una serie de eventos,
singulares, inesperados o no deseados, con una probabilidad significativa de
**comprometer las operaciones del negocio** y de **amenazar la seguridad de
la información**.

Para combatirlo hay que:
- conocer su **tipología**;
- analizar su **impacto**;
- determinar su **causa raíz**;
- **reaccionar** para contenerlo.

La unidad se centra en **prepararse antes** de que aparezca.

### La taxonomía de referencia

Clasificar todos los incidentes con las mismas categorías permite:
- alinear el análisis, el impacto, la contención y el tratamiento;
- comparar entre organizaciones;
- notificar al CSIRT de referencia: **INCIBE-CERT** para empresas y
  ciudadanos, **CCN-CERT** para el sector público.

La taxonomía de INCIBE-CERT y de la **Guía Nacional de Notificación y
Gestión de Ciberincidentes** sigue la ***Reference Security Incident
Taxonomy*** (RSIT), mantenida por un grupo internacional de CSIRT
coordinado por ENISA.

| Clasificación | Tipos | Idea clave |
|---|---|---|
| **Contenido abusivo** | SPAM, delito de odio, pornografía infantil o contenido violento | El contenido en sí es el problema |
| **Contenido dañino** | Sistema infectado, servidor C&C, distribución de malware, configuración de malware, dominio DGA | Hay *malware* de por medio |
| **Obtención de información** | Escaneo de redes, análisis de paquetes (*sniffing*), ingeniería social | Reconocimiento previo a un ataque |
| **Intento de intrusión** | Explotación de vulnerabilidades conocidas (CVE), intento de acceso con vulneración de credenciales (fuerza bruta), ataque desconocido | Se intenta, pero **no consta** que se haya conseguido |
| **Intrusión** | Compromiso de cuenta con o sin privilegios, compromiso de aplicaciones (inyección SQL), robo físico | El atacante **ya está dentro** |
| **Disponibilidad** | DoS, DDoS, sabotaje, interrupciones | El servicio se interrumpe o se degrada |
| **Compromiso de la información** | Acceso no autorizado, modificación no autorizada (ransomware), pérdida de datos, fuga de información | La información se ve, cambia o se pierde |
| **Fraude** | Uso no autorizado de recursos, derechos de autor, suplantación, *phishing* | Engaño o uso ilegítimo con ánimo de lucro |
| **Vulnerabilidad** | Criptografía débil, amplificador DDoS, servicio con acceso no deseado (Telnet, RDP), revelación de información (SNMP, Redis), sistema vulnerable | Una **debilidad** expuesta, todavía sin explotar |
| **Otros** | APT, ciberterrorismo, daños informáticos en infraestructuras críticas | Lo que no encaja en las anteriores |

### Casos que se confunden a menudo

| Caso | Clasificación |
|---|---|
| Correo que imita al banco y pide credenciales | **Fraude** (*phishing*), no ingeniería social |
| 800 intentos fallidos de SSH | **Intento de intrusión**. Si uno acierta y se usa la cuenta, pasa a **intrusión** |
| Ransomware que cifra ficheros | **Compromiso de la información** (modificación no autorizada). El equipo infectado es, además, **contenido dañino** |
| Telnet accesible desde Internet | **Vulnerabilidad**: nadie ha entrado todavía |
| Stealers y keyloggers | Herramientas de robo de datos y de captura de pulsaciones. La taxonomía los incluye en la **ingeniería social** (obtención de información) |
| Un servidor propio que sirve malware a terceros | **Contenido dañino** (distribución de malware) |

### Vectores de infección

Un **vector de infección** es el portador que lleva el código malicioso al
sistema, igual que el mosquito transmite la malaria. Por ejemplo:
- un adjunto o un enlace de un correo;
- un USB;
- una web comprometida (*drive-by*);
- la explotación de un servicio expuesto, que abre una *shell* inversa;
- una actualización comprometida (cadena de suministro).

Identificar el vector es identificar la **causa raíz**.
