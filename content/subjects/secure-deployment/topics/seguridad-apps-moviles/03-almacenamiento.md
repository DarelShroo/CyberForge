## Almacenamiento seguro de datos

Aunque la app esté verificada y el usuario haya concedido los permisos, llega
el momento clave: **guardar datos en el dispositivo**. Muchos serán de
carácter personal, así que hay que tener en cuenta el **Reglamento General de
Protección de Datos** (RGPD, en inglés GDPR), el reglamento europeo sobre el
tratamiento de datos personales: minimización (guardar solo lo necesario),
limitación del plazo de conservación y seguridad adecuada al riesgo.

El objetivo principal de proteger los datos del móvil es **evitar la fuga de
información** si el dispositivo se pierde, se roba, se copia o otra app
consigue leerlos.

### Cifrado del dispositivo

Los sistemas móviles cifran el almacenamiento con **cifrado simétrico**
(normalmente AES). La clave no se guarda tal cual: se protege con un
componente de hardware y se **deriva del código de desbloqueo** del usuario.
La huella o la cara desbloquean ese material de claves de forma cómoda, pero
el secreto de fondo sigue siendo el código.

- **Android** usa **cifrado basado en ficheros** (FBE, obligatorio desde
  Android 10): cada fichero tiene su clave; parte de los datos están
  disponibles desde el arranque y el resto solo tras el primer desbloqueo.
- **iOS** usa **Data Protection**: cada fichero tiene una clase de protección
  (por ejemplo, «disponible solo con el dispositivo desbloqueado») y las
  claves las gestiona el **Secure Enclave**.

> **Corrección.** El material dice que se cifra «con sistemas de cifrado
> tanto simétrico como asimétrico». El contenido se cifra con algoritmos
> **simétricos** por rendimiento; la criptografía asimétrica aparece en otras
> piezas (firma, intercambio de claves), no en el cifrado del disco.

El cifrado del dispositivo protege frente a quien tiene el teléfono **apagado
o bloqueado**. No protege de nada cuando el móvil está desbloqueado y otra
pieza tiene acceso (una copia de seguridad, un móvil rooteado, la propia app
comprometida). Para eso la app debe proteger **sus** datos.

### Gestores de claves: Keystore y Keychain

| | Android **Keystore** | iOS **Keychain** (llavero) |
|:--|:--|:--|
| Qué guarda | **Claves criptográficas** que la app genera y usa para cifrar, descifrar o firmar | **Pequeños secretos** (contraseñas, tokens, claves); el propio sistema los cifra |
| Protección | Las claves pueden vivir en hardware (TEE o **StrongBox**) y **no se pueden extraer**: la app pide la operación, no la clave | Cifrado con claves ligadas al dispositivo y al Secure Enclave; atributos de accesibilidad (por ejemplo, solo con el dispositivo desbloqueado, no migrar a otro dispositivo) |
| Uso típico | Generar una clave AES en el Keystore y usarla para cifrar los datos que la app guarda | Guardar directamente el token de sesión, o una clave para cifrar los datos |
| Autenticación | Se puede exigir biometría o el código para usar la clave | Igual (control de acceso con Face ID / Touch ID) |

> **Pregunta trampa del examen.** La *keystore* es de **Android**; en iOS el
> equivalente es el **Keychain**.

### Dónde suelen fugarse los datos

Las guías de pruebas (OWASP MASTG) revisan siempre estos sitios:

- **SharedPreferences** (Android) y `UserDefaults` (iOS): ficheros XML/plist
  **en claro** dentro del directorio de la app. No son para secretos.
- **Bases de datos SQLite** sin cifrar.
- **Copias de seguridad**: con `android:allowBackup="true"` los datos de la
  app pueden copiarse a otro equipo; en iOS, las copias de iTunes/iCloud
  incluyen los datos que no se excluyan.
- **Registros** (`Logcat`, `NSLog`): un `println` con el token durante el
  desarrollo que se queda en producción.
- **Almacenamiento externo** (tarjeta SD, carpetas compartidas), que leen
  otras apps.
- **Portapapeles**, capturas automáticas al pasar a segundo plano y
  **cachés** del teclado o de las peticiones web.

### Buenas prácticas

1. **No guardar lo que no hace falta**. En particular, **nunca la
   contraseña**: tras iniciar sesión, el servidor entrega un **token** de
   duración limitada que puede **revocar**.
2. Guardar los secretos (tokens, claves) en el **Keystore / Keychain**.
3. Cifrar los datos sensibles con una clave del Keystore/Keychain (por
   ejemplo, con la biblioteca *Jetpack Security* o SQLCipher para la base de
   datos).
4. Desactivar o limitar las copias de seguridad de los datos sensibles.
5. Borrar los datos al cerrar sesión y no escribir datos personales en los
   registros.

Todo esto hay que decidirlo en la **fase de diseño**: cambiar la estrategia
de almacenamiento de una app publicada obliga a migrar los datos de todos los
usuarios.
