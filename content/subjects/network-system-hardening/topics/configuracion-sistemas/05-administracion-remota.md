## Securización de la administración remota

**Caso práctico.** Los administradores trabajaron desde casa y, para
facilitarlo, se **relajaron las reglas** que solo permitían administrar
desde IP internas. Si una de sus cuentas se compromete, el impacto es máximo;
además, sus ordenadores personales no están controlados y el tráfico viaja
por Internet. Solución: **doble factor**, **VPN** hasta la red interna y
acceso a través de una **máquina de salto**, nunca directamente a los
equipos finales.

### Requisitos de un acceso remoto seguro

- **Actualizado**: las herramientas de administración remota son elementos
  **críticos** (dan el control del sistema, permiten extraer información y
  elevar privilegios).
- **Comunicaciones cifradas** con protocolos seguros.
- **Autenticación**: usuario y contraseña **más un segundo factor** (2FA/MFA).
- Protecciones de la autenticación:
  - **bloqueo** de la cuenta ante fuerza bruta;
  - **no revelar** si un usuario existe (mismo mensaje para usuario y
    contraseña incorrectos);
  - **CAPTCHA** contra herramientas automáticas (fuerza bruta y recopilación
    de usuarios).
- **Control del origen**: desde qué ubicaciones y **qué dispositivos**. Se
  puede analizar el **estado del equipo** de origen antes de dejarle entrar
  (actualizado, con antivirus, con cortafuegos).
- **Procedimientos** de recuperación de contraseñas y de **baja** de usuarios.

### Gobierno de los accesos

- Cada acceso lo **aprueba** el responsable del sistema, con un **nivel** y
  un **tiempo** definidos.
- **Recertificación** periódica: revisar quién sigue necesitando acceso.
- **Monitorización** y auditoría de los registros de la herramienta remota
  para detectar intentos no deseados.
- **Pocos accesos y centralizados**: un **punto central** (bastión) desde el
  que se salta a los sistemas, en lugar de muchas herramientas de control
  remoto contra muchos equipos.
- Alineado con los procesos de **alta, modificación y baja** de usuarios y
  con los **procedimientos operativos de seguridad (POS)**.
- Los **usuarios privilegiados** necesitan requisitos reforzados: su acceso
  tiene más impacto.
- Si la herramienta debe estar **expuesta a Internet**, más medidas aún, en
  un modelo de **defensa en profundidad**.

### PIM y PAM

| Siglas | Qué es |
|:--|:--|
| **PAM** (*Privileged Access Management*) | Gestiona y controla los **accesos privilegiados**: bóveda de credenciales, sesiones grabadas, acceso *just-in-time*, rotación de contraseñas de cuentas de administración |
| **PIM** (*Privileged Identity Management*) | Gestiona las **identidades privilegiadas**: quién tiene un rol de administración, durante cuánto tiempo y con qué aprobación |

Las dos ayudan a controlar a los usuarios privilegiados mucho mejor que un
directorio LDAP o que Kerberos, que son protocolos de acceso a información y
de autenticación.

> **Precisión.** El material traduce PIM como «gestión de identidades». La
> gestión de identidades en general es **IAM/IdM**; PIM se refiere a las
> identidades **privilegiadas**. Ojo también con la sigla PAM: en Linux,
> **PAM** son los *Pluggable Authentication Modules* (`/etc/pam.d`), algo
> distinto.

### Cuentas de servicio

Las cuentas que usan los servicios y aplicaciones **no deben poder iniciar
sesiones interactivas** (shell `/usr/sbin/nologin`, «denegar inicio de sesión
local» en Windows): si se roban sus credenciales, no sirven para entrar.
