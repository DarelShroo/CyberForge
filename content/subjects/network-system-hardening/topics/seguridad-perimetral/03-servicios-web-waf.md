## Seguridad de portales y aplicaciones web. WAF

La seguridad de un servicio web se trabaja en todo su ciclo de vida:

- **Desarrollo**: desarrollo seguro (*security by design*).
- **Instalación**: configuración segura del servicio y de su plataforma.
- **Mantenimiento**: monitorización y mejora continua.

Cuanto antes se tenga en cuenta, más barata y eficaz es: aplicada en las
**pruebas** obligaría a rediseñar, y en **producción** el sistema ya está
expuesto (*assume the breach*) y quedarán riesgos que asumir.

Referencias: **OWASP** (metodología de desarrollo seguro; OSSTMM, en cambio,
es de pruebas de seguridad), guía **CCN-STIC-812** (seguridad en entornos y
aplicaciones web) y **NIST SP 800-44** (servidores web públicos).

### Arquitectura en capas y defensa en profundidad

El servicio se monta en capas, desde la más externa a la más interna, y
pasar de una a otra exige atravesar un control:

| Capa | Contenido |
|:--|:--|
| 1 | Dispositivos de protección perimetral (**DPP**): cortafuegos, proxy inverso, WAF, IDS |
| 2 | Servidor web (capa de **presentación**, en la **DMZ**) |
| 3 | Cortafuegos **interno** entre la web y sus servicios asociados |
| 4 | Servicios asociados: bases de datos, ficheros… (red interna) |

Hay que bastionar cada componente: el sistema operativo, el servicio web y
los servicios asociados.

### WAF: cortafuegos de aplicaciones web

Un **WAF** se sitúa entre los clientes y el servidor web como un **proxy**
(intermediario) e inspecciona el contenido HTTP: trabaja en la **capa 7**.
Protege de los ataques propios de las tecnologías web, los del **OWASP Top
10** (inyección SQL, XSS, rutas, autenticación…). Como en un cortafuegos de
red, parte de un conjunto de reglas para los ataques más comunes (p. ej. el
*OWASP Core Rule Set* de ModSecurity) que hay que **adaptar** a cada
aplicación para no bloquear tráfico legítimo.

> **Matiz al material (pág. 23).** Se presenta como objetivo principal del
> WAF proteger de *malware* o de denegación de servicio. Su función principal
> es frenar ataques **a la aplicación** (capa 7); la protección DDoS de
> volumen es de otros servicios (*anti-DDoS*, CDN) y el *malware* de los
> antivirus/EDR, aunque algunos WAF incluyan funciones de ambos.

**OWASP Top 10.** El material cita la edición **2021** con nombres
incompletos. La versión vigente es la **2025**: A01 Broken Access Control,
A02 Security Misconfiguration, A03 *Software Supply Chain Failures* (nueva),
A04 Cryptographic Failures, A05 Injection (incluye XSS), A06 Insecure Design,
A07 Authentication Failures, A08 Software or Data Integrity Failures, A09
Security Logging and Alerting Failures y A10 *Mishandling of Exceptional
Conditions* (nueva).

### Navegación de los usuarios: listas blancas o negras

- **Listas negras**: se bloquean dominios conocidos como maliciosos (IOC de
  empresas y organismos de ciberseguridad). Fáciles de implantar, pero solo
  frenan lo ya conocido.
- **Listas blancas**: solo se navega a los dominios que permite la política
  de la empresa. Configuración inicial más costosa y cada alta requiere un
  análisis de riesgos, pero el control es mucho mayor.

### Mantenimiento

- Todos los componentes, configurados de forma segura y **monitorizados**,
  con los eventos enviados al **SOC**.
- Si el servicio lo gestiona un tercero: protocolo de notificación de
  incidentes (aviso, tiempos de resolución, canal, actores) y una **matriz
  RACI** con las responsabilidades de cada parte.
- Dimensionar los registros según su **retención** e incluir los de todas
  las capas (cortafuegos, proxy, web, base de datos) para poder reconstruir
  un incidente.

### Medidas de seguridad sobre servicios web

- **HTTPS** con certificado de una CA reconocida.
- Administración por una **VLAN de administración** propia y protocolos
  seguros; **2FA** para las cuentas de administración y equipos de
  administración definidos. Más requisitos para las partes privadas de la web.
- **Autenticación** con identificador único por usuario y **política de
  contraseñas** que impida las débiles.
- Protección frente a **fuerza bruta**: CAPTCHA, limitación de intentos y
  bloqueo temporal.
- **Procedimientos operativos** seguros: alta/baja/modificación de usuarios,
  recuperación y cambio de contraseñas, subida y descarga de ficheros.
- **Eliminar usuarios y contraseñas por defecto** de todos los componentes.
- Documentos publicados **sin metadatos** (autores, rutas internas, versiones).
- **Parches** con prioridad máxima: lo publicado en la DMZ es accesible para
  cualquier atacante (servidor web, base de datos, CMS…).
- **Interconexiones** con servicios externos cifradas, con autenticación
  fuerte entre servicios (certificados, 2FA) y filtrado por IP, para que un
  incidente en el tercero no se extienda a nuestra infraestructura.
- **Diagrama de arquitectura** con los flujos entre componentes y protocolos.
- **Auditorías** periódicas (menos de 6 meses entre una y otra) con
  seguimiento de las medidas correctoras.
- **Cifrado en reposo** de la información almacenada.
