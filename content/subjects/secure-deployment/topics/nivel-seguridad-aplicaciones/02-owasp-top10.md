## OWASP y las listas de riesgos habituales

La **Fundación OWASP** (*Open Web Application Security Project*) es una
organización **sin ánimo de lucro** cuyo objetivo es **mejorar la seguridad
del software**. Trabaja con proyectos abiertos liderados por la comunidad
(decenas de miles de miembros, conferencias y formación), y sus guías son
referencia en el desarrollo web.

Su proyecto más conocido es el **OWASP Top 10**: los diez riesgos más
importantes de las aplicaciones web. Para elaborarlo se valoran las
vulnerabilidades encontradas, los ataques conocidos, su impacto, la
exposición de los datos, etc., con datos aportados por empresas y una
encuesta a expertos.

> **Corrección.** El material dice que el Top 10 se publica «de forma anual
> desde 2003». No es anual: hay ediciones de 2003, 2004, 2007, 2010, 2013,
> 2017, 2021 y 2025, cada tres o cuatro años.

### Top 10 de 2021 (el del material)

| | Riesgo | Ejemplo |
|:--|:--|:--|
| **A01** | **Pérdida de control de acceso** | Cambiar `?cuenta=1001` por `?cuenta=1002` y ver la cuenta de otro (IDOR); un usuario normal llega a `/admin` |
| **A02** | **Fallos criptográficos** | Datos sensibles sin cifrar, HTTP en vez de HTTPS, contraseñas con MD5 |
| **A03** | **Inyección** | SQL, órdenes del sistema, LDAP… y, desde 2021, también XSS |
| **A04** | **Diseño inseguro** | Fallos de diseño que ninguna implementación arregla: una recuperación de contraseña por «pregunta secreta» |
| **A05** | **Configuración de seguridad incorrecta** | Cuentas por defecto, mensajes de error detallados, modo de depuración en producción |
| **A06** | **Componentes vulnerables y obsoletos** | Bibliotecas o servidores sin parchear |
| **A07** | **Fallos de identificación y autenticación** | Sin protección frente a fuerza bruta, contraseñas débiles, sesiones que no caducan |
| **A08** | **Fallos de integridad del software y de los datos** | Actualizaciones sin firma, dependencias de orígenes no fiables, deserialización insegura |
| **A09** | **Fallos de registro y monitorización de la seguridad** | Ataques que nadie ve porque no se registran ni se revisan |
| **A10** | **Falsificación de peticiones del lado del servidor (SSRF)** | Hacer que el servidor pida `http://169.254.169.254/` (metadatos de la nube) |

El número **uno es el control de acceso**, no el diseño inseguro (que es el
A04). La inyección es la **A03**.

> **Traducción.** El material habla de «fallos en el logado»: se refiere al
> **registro** (*logging*) de eventos de seguridad, no al inicio de sesión.

### Qué es y qué no es el Top 10

- Es un documento de **concienciación**: señala los riesgos más relevantes
  para empezar por ellos.
- **No** es un estándar de verificación completo ni una lista de ataques: un
  ataque concreto como *man-in-the-middle* no figura como tal (encaja, como
  consecuencia, en los fallos criptográficos).
- Para **verificar** una aplicación requisito a requisito está el **ASVS**
  (siguiente sección).

OWASP mantiene otras listas, como el **Mobile Top 10** para aplicaciones
móviles (unidad 4) y el **API Security Top 10**.

### Actualización: Top 10 de 2025 (ampliación de CyberForge)

La edición de 2025 mantiene el control de acceso en primer lugar (absorbe el
SSRF), sube la **configuración incorrecta** al A02, amplía los componentes
vulnerables a **fallos de la cadena de suministro del software** (A03) e
incorpora la **gestión incorrecta de condiciones excepcionales** (A10: errores
que dejan la aplicación en un estado inseguro). La inyección baja al A05. En
el examen de la unidad se pregunta por la lista de 2021.
