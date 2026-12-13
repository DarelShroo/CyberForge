Has llevado el libro de firmas de «cualquiera ejecuta código en el navegador de todos» a una aplicación defendida por capas:

- **XSS almacenado**: el comentario se guarda una vez y se ejecuta en el navegador de **cada** visitante. Con él se muestran alertas, se redirige a una web falsa o se roba la cookie de sesión. El límite `maxlength` del formulario no protege nada: solo lo aplica el navegador.
- **Codificación de salida** (ASVS 5.3.3, CWE-79): es la corrección principal. Convertir `<`, `>`, `&`, `"` y `'` en entidades al generar el HTML neutraliza las cargas que ya estaban en la base de datos y conserva textos legítimos como «<3».
- **Validación de entrada** con lista blanca en el servidor (ASVS 5.1.3): reduce la superficie, pero no sustituye a la codificación.
- **Cookie de sesión** con `HttpOnly` (JavaScript no la lee: un XSS ya no la roba) y `SameSite` (no viaja en peticiones iniciadas desde otros sitios, contra CSRF). Con HTTPS, además `Secure`.
- **Cabeceras de seguridad**: una CSP sin `'unsafe-inline'` hace que el navegador no ejecute scripts en línea aunque una carga se cuele; `nosniff`, `frame-ancestors` y `Referrer-Policy` cierran otros vectores. Exige separar el JavaScript en ficheros propios.
- **Contraseñas** con una función de derivación de claves lenta y con **sal** (scrypt, PBKDF2, bcrypt o Argon2), nunca MD5 ni SHA a secas. La migración al iniciar sesión cambia los hashes antiguos sin pedir a nadie que cambie su contraseña.
- **Control de acceso**: el servidor decide por **rol** y deniega por defecto (A01 del Top 10). Ocultar el botón en la interfaz no basta.
- **Fuerza bruta**: un bloqueo temporal por cuenta, comprobado **antes** de verificar la contraseña. En producción se combina con limitación por IP, CAPTCHA, MFA y alertas, y se vigila que el bloqueo no sirva para dejar sin servicio a un usuario concreto.

Ninguna capa es suficiente sola: la defensa en profundidad hace que el fallo de una no comprometa la aplicación.
