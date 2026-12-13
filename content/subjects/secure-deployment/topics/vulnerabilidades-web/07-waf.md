## Seguridad de portales y aplicativos web: el WAF

Aunque el código sea seguro, la aplicación depende de componentes que el
programador no controla (bases de datos, bibliotecas, el propio servidor) y
recibe tráfico automatizado a gran escala. Un **WAF** (*Web Application
Firewall*, cortafuegos de aplicaciones web) añade una capa **externa al
software**.

### En qué se diferencia de un cortafuegos tradicional

| | Cortafuegos de red | WAF |
|:--|:--|:--|
| Capa | 3-4 (IP, puertos, estado de la conexión) | **7**: entiende HTTP (URL, parámetros, cabeceras, cuerpo, cookies) |
| Decide con | Origen, destino, puerto, protocolo | El **contenido** de la petición y de la respuesta |
| Detecta | Accesos a puertos no permitidos | Inyección SQL, XSS, recorrido de directorios, *bots*, abuso de la API |
| Despliegue | Perímetro de red | Delante de la aplicación (proxy inverso), en el servidor web (módulo) o en la nube |

No es «un cortafuegos con más funciones»: es otra herramienta, que exige
conocer la aplicación para administrarla bien.

### Modelos de seguridad

- **Negativo** (lista de bloqueo): reglas que describen ataques conocidos. El
  ejemplo de referencia es **ModSecurity** con el **OWASP Core Rule Set
  (CRS)**, que funciona desde el primer día con un sistema de puntuación de
  anomalías y niveles de paranoia.
- **Positivo** (lista de lo permitido): describe el tráfico legítimo de la
  aplicación (rutas, parámetros, tipos y longitudes) y bloquea lo demás. Más
  preciso, pero hay que construirlo; algunos productos lo **aprenden**
  observando el tráfico durante un tiempo.

> **Matiz al material.** El material dice que un WAF «se dedica a estar
> durante meses aprendiendo» la aplicación. Eso describe el modo de
> **aprendizaje** del modelo positivo de algunos productos; un WAF con reglas
> (como CRS) protege desde el despliegue y se **ajusta** después para eliminar
> falsos positivos.

### Modos de funcionamiento

1. **Detección** (*monitor*): registra lo que bloquearía, sin bloquear. Se
   usa al principio para ajustar las reglas.
2. **Prevención** (*blocking*): bloquea las peticiones que superan el umbral.

### Formas de desplegarlo

| Tipo | Ejemplo | Cómo se conecta |
|:--|:--|:--|
| *Appliance* físico o virtual | Equipos dedicados en el CPD | Proxy inverso o en línea |
| Módulo del servidor | ModSecurity en Apache o nginx | En el propio servidor web |
| En la nube (WAF como servicio) | Servicios de CDN con WAF | Se cambian los **registros DNS** para que el tráfico pase primero por el servicio, y se instalan los **certificados** del dominio en él |

El cambio de DNS es lo que hace tan rápido desplegar un WAF en la nube (y es
la respuesta a la pregunta del examen sobre qué cambio es habitual). Después
hay que **impedir el acceso directo** al servidor de origen (solo admitir
tráfico desde el WAF): si no, el atacante lo rodea.

### Qué aporta y qué no

- Bloquea ataques conocidos y automatizados, *bots* y parte de la denegación
  de servicio; da **parches virtuales** mientras se corrige el código.
- Registra y alerta (útil para el SOC).
- **No** corrige el código ni entiende la lógica de negocio: un control de
  acceso roto con peticiones «normales» pasa sin problemas. Es una medida más
  de la defensa en profundidad.

### Resumen de la unidad

- Todo lo que llega del navegador lo controla el usuario: se **valida en el
  servidor**, se **parametriza** al consultar y se **codifica** al mostrar.
- **Autenticación** primero y **autorización** en cada petición, con roles y
  mínimo privilegio; JWT, OAuth 2.0 + OpenID Connect o TLS mutuo según el
  caso.
- La **sesión** vale tanto como la contraseña: identificador aleatorio,
  regenerado, en cookie `HttpOnly`, `Secure` y `SameSite`, con caducidad.
- **XSS**: reflejado, almacenado o DOM; se corrige codificando la salida y se
  mitiga con CSP y `HttpOnly`.
- **Contraseñas**: no guardarlas si no hace falta; si hace falta, Argon2id,
  scrypt, bcrypt o PBKDF2 con sal única, nunca MD5 ni hashes rápidos.
- **Contramedidas**: HSTS, CSP, cabeceras, límites de intentos y CAPTCHA
  adaptativo; **WAF** como capa externa, no como sustituto del código seguro.
