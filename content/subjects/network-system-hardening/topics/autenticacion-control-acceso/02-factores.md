## Factores de autenticación y sus debilidades

Los mecanismos se agrupan en tres **factores**:

| Factor | Categoría | Ejemplos |
|:--|:--|:--|
| **Algo que sé** | Conocimiento | Contraseña, frase de paso, PIN |
| **Algo que tengo** | Posesión | Token OTP, móvil con app autenticadora, tarjeta inteligente, llave FIDO2, clave privada |
| **Algo que soy** | Inherencia (biometría) | Huella, rostro, iris, voz |

Cada uno tiene ataques típicos y **políticas** que los mitigan (criterios b–e
del RA2):

### Contraseñas y frases de paso

| Ataque | Mitigación |
|:--|:--|
| Fuerza bruta (probar todas las combinaciones) | Longitud mínima (≥ 12), bloqueo o retardo tras intentos fallidos |
| Diccionario (palabras y contraseñas comunes) | Comprobación contra diccionarios y listas de contraseñas filtradas |
| *Credential stuffing* (reutilización de contraseñas filtradas) | Contraseña única por servicio, gestor de contraseñas, MFA |
| *Phishing* | Concienciación, MFA resistente al *phishing* |
| Robo de la base de datos de *hashes* | *Hash* lento con sal (yescrypt, bcrypt, Argon2), nunca texto claro ni cifrado reversible |

Una **frase de paso** (*passphrase*, p. ej. «cuatro-gatos-pintan-faroles»)
es larga y fácil de recordar: la longitud aporta más seguridad que los
símbolos raros.

### Certificados digitales y tarjetas inteligentes

Se autentica demostrando la posesión de una **clave privada** (que nunca sale
de la tarjeta o del equipo) asociada a un certificado firmado por una
autoridad de confianza.

| Riesgo | Mitigación |
|:--|:--|
| Robo de la clave privada (fichero sin proteger) | Clave en tarjeta/HSM no exportable, protegida por PIN |
| Certificado caducado o revocado aceptado | Comprobar validez y revocación (CRL/OCSP) |
| Autoridad no fiable | Solo CA de confianza; ver BRS04 |

### Tokens y contraseñas de un solo uso (OTP)

Un **OTP** (*One-Time Password*) solo vale una vez:

- **HOTP** (RFC 4226): basado en un contador.
- **TOTP** (RFC 6238): basado en la hora; el código cambia cada 30 s. Lo
  generan apps como FreeOTP, Aegis o Google Authenticator, y en Linux la
  herramienta `oathtool`. Hay soluciones **libres**, no todo es de pago.
- **SMS**: el más débil (duplicado fraudulento de SIM, interceptación).

| Riesgo | Mitigación |
|:--|:--|
| *Phishing* en tiempo real (el atacante reenvía el código al instante) | FIDO2/WebAuthn |
| Robo del secreto compartido (semilla TOTP) | Proteger el fichero de secretos del servidor (solo root) |
| Fatiga de notificaciones *push* | Número de verificación, límite de solicitudes |

### Biometría

| Concepto | Significado |
|:--|:--|
| **FAR** (falsa aceptación) | Acepta a quien no es: **falso positivo**, el error grave |
| **FRR** (falso rechazo) | Rechaza al usuario legítimo: incómodo |
| Irrevocabilidad | Una contraseña se cambia; una huella robada, no |

Por eso la biometría se usa preferentemente **en local** (desbloquea una
clave guardada en el dispositivo) y combinada con otros factores. Como la
mayoría de los sistemas biométricos, **no es fiable al 100 %**.
