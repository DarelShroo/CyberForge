## Fugas en los ejecutables, tráfico de red e ingeniería inversa

El índice de contenidos de la tarea incluye un apartado, «**Fuga en los
ejecutables**», que el texto de la unidad no desarrolla, y dos criterios de
evaluación prácticos: **monitorizar el tráfico** de las apps para detectar
protocolos inseguros e **inspeccionar sus binarios** en busca de información
sensible. Esta sección los cubre.

### Lo que hay dentro de un APK o un IPA

La app se descarga entera en el dispositivo de cualquiera. Todo lo que lleve
dentro, **un atacante lo puede leer**:

- un APK es un ZIP: `unzip` (o `python3 -m zipfile -e`) lo extrae;
- **apktool** decodifica el manifiesto y los recursos;
- **jadx** descompila `classes.dex` a un Java muy legible;
- `strings` saca las cadenas de cualquier binario;
- en iOS, el IPA también es un ZIP; el binario se analiza con herramientas
  como `otool`, `class-dump` o Ghidra;
- herramientas como **MobSF** automatizan todo el análisis estático.

Lo que se busca:

| Fuga | Ejemplo |
|:--|:--|
| Claves de API y secretos | `AIzaSy…` en `strings.xml`, un token de administrador en el código |
| Credenciales de pruebas | Usuario y contraseña de depuración en `assets/config.json` |
| Direcciones internas | URL de entornos de preproducción, IP privadas |
| Lógica de seguridad en el cliente | «si `esPremium` es `true`…», comprobaciones de licencia |
| Configuración insegura | App depurable, copias permitidas, HTTP permitido |

La corrección **no** es esconder mejor el secreto: un secreto que viaja dentro
de la app **no es un secreto**. Las claves de servicios de terceros se
restringen (por app, firma y API) o se usan solo desde el servidor, y cada
usuario recibe sus propias credenciales tras autenticarse.

### Monitorizar el tráfico

Para saber qué envía una app se intercepta su tráfico:

- **tcpdump** o **Wireshark** capturan los paquetes (en el propio
  dispositivo rooteado, en un punto de acceso o en un emulador). Con HTTP se
  ve todo: rutas, cabeceras, contraseñas. Con HTTPS solo el saludo TLS y el
  nombre del servidor (SNI).
- Un **proxy de interceptación** (Burp Suite, mitmproxy, OWASP ZAP) hace de
  intermediario e instala su propia autoridad de certificación en el
  dispositivo de pruebas para ver también el HTTPS. Si la app lo acepta sin
  más en un dispositivo normal, algo falla.

Las plataformas ya empujan hacia el cifrado: en Android, desde la versión 9,
el tráfico en claro está **prohibido por defecto** y se controla con
`android:usesCleartextTraffic` y el fichero `network_security_config.xml`; en
iOS, **App Transport Security** (ATS) exige HTTPS salvo excepciones
declaradas. Para datos especialmente sensibles se añade **certificate
pinning**: la app solo acepta el certificado (o la clave pública) de su
servidor, aunque el dispositivo confíe en otra autoridad.

### Defensas contra la ingeniería inversa (OWASP MASTG)

Si el atacante controla el dispositivo, nada en el cliente es infalible. Las
defensas de **resiliencia** solo lo **encarecen**, y se usan en apps de alto
riesgo (banca, pagos, juegos, DRM) como capa adicional, nunca en lugar de los
controles del servidor.

| Defensa | Qué hace | Ejemplos |
|:--|:--|:--|
| **Detección de root / jailbreak** | Comprueba si el dispositivo está manipulado | Android: existencia del binario `su`, apps como Magisk, propiedades `ro.debuggable`/`test-keys`, rutas del sistema montadas con escritura. iOS: ficheros de Cydia o Sileo, poder escribir fuera del sandbox, esquemas de URL de herramientas de *jailbreak* |
| **Ofuscación** | Hace el código difícil de entender sin cambiar lo que hace | **ProGuard / R8** (Android): renombra clases y métodos, elimina código no usado; se activa en el `build.gradle` (`minifyEnabled true`) con reglas en `proguard-rules.pro`. **SwiftShield** (iOS): renombra símbolos de Swift y Objective-C antes de compilar |
| **Antidepuración** | Impide o detecta un depurador | Android: comprobar `isDebuggable`/`Debug.isDebuggerConnected()` y el hilo de **JDWP** (Java Debug Wire Protocol, el protocolo con el que se depura la máquina virtual). iOS: llamar a **`ptrace(PT_DENY_ATTACH)`**, que hace que el proceso termine si se le intenta conectar un depurador |
| **Detección de herramientas** | Busca rastros de instrumentación | **Frida**: herramienta de instrumentación dinámica que inyecta JavaScript en un proceso para leer y cambiar funciones en tiempo de ejecución. Se detecta buscando su servidor (`frida-server`), su puerto por defecto (27042), bibliotecas `frida-agent` cargadas en memoria o hilos con nombres característicos |
| **Integridad** | Comprueba que la app no se ha modificado | Verificar la propia firma; Play Integrity / App Attest desde el servidor |

Cada una de estas comprobaciones se puede saltar (con Frida, precisamente),
así que se combinan varias, se repiten en distintos puntos y, sobre todo, la
**respuesta** se decide en el servidor.

### OWASP MAS: MASVS y MASTG

El proyecto **OWASP Mobile Application Security** (MAS) es la referencia para
todo esto:

- **MASVS** (*Mobile Application Security Verification Standard*): **qué**
  hay que cumplir. En su versión 2 se organiza en grupos de control:
  **STORAGE**, **CRYPTO**, **AUTH**, **NETWORK**, **PLATFORM**, **CODE**,
  **RESILIENCE** y **PRIVACY**.
- **MASTG** (*Mobile Application Security Testing Guide*): **cómo** probarlo,
  con técnicas, herramientas y casos de prueba para Android e iOS.
- **MASWE**: catálogo de debilidades que enlaza ambos.

Es el equivalente móvil de lo que ASVS es para la web: los requisitos se
eligen según el riesgo de la app (las defensas de RESILIENCE, por ejemplo,
solo se exigen a las apps que lo justifican).
