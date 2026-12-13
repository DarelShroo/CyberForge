## 2FA y MFA

Cuantos más factores **independientes** se combinan, más difícil es suplantar
a alguien. Si una red social filtra tu contraseña y la reutilizas en el
correo, un segundo factor impide que el atacante entre solo con ella.

- **2FA** (doble factor): dos factores **de categorías distintas**, por
  ejemplo contraseña + código TOTP.
- **MFA** (multifactor): dos o más factores de categorías distintas; el
  término general.

> **Corrección del material.** El texto del curso afirma que un 2FA puede
> repetir factor, como usuario y contraseña más «una contraseña adicional».
> Dos elementos del **mismo** factor (dos cosas que sé) son una
> **verificación en dos pasos**, no un doble factor: quien roba una por
> *phishing* puede robar la otra igual. Tampoco fue PCI DSS lo que llevó a la
> banca europea a exigir varios factores, sino la **Directiva PSD2** y su
> **autenticación reforzada de clientes** (SCA), obligatoria desde 2019-2021.

### ¿Más factores es siempre mejor?

Más capas aumentan la seguridad, pero empeoran la **usabilidad**; un sistema
incómodo invita a saltárselo. Por eso se usan enfoques que añaden contexto sin
molestar:

- **MFA adaptativo** (basado en riesgo): pide más factores solo si cambia el
  contexto —ubicación (accedes desde otro país), dispositivo nuevo, hora
  inusual—.
- **SSO** (*Single Sign-On*, inicio de sesión único): una sola autenticación
  fuerte da acceso a muchas aplicaciones (federación con SAML, OpenID
  Connect; «iniciar sesión con…»). No es un factor, pero reduce el número de
  contraseñas y permite exigir MFA en un único punto.

### Ventajas e inconvenientes (tarea oficial)

| Ventajas | Inconvenientes |
|:--|:--|
| Una contraseña filtrada ya no basta para entrar | Más fricción para el usuario; resistencia al cambio |
| Mitiga *credential stuffing* y fuerza bruta | Dependencia de un dispositivo (pérdida del móvil, batería) |
| Cumple requisitos normativos (PSD2, ENS, NIS2) | Los métodos débiles (SMS) siguen siendo vulnerables a SIM *swapping* |
| Permite políticas por riesgo (adaptativo) | *Phishing* en tiempo real y fatiga *push* contra OTP y notificaciones |
| Se integra con SSO para centralizar el control | Coste de despliegue, soporte y procedimientos de recuperación de cuentas |

### Ampliación: autenticación resistente al *phishing*

**FIDO2/WebAuthn** (llaves de seguridad y *passkeys*) usa criptografía de
clave pública ligada al **dominio**: una web falsa no puede obtener una firma
válida para la web real. Es la recomendación actual de CISA, NIST y CCN para
cuentas privilegiadas.
