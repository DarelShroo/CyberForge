## Firma y verificación de aplicaciones

Uno de los mayores riesgos de una app es su **origen**. Durante años las
tiendas no oficiales y las webs de descarga han sido el principal foco de
malware, e incluso las tiendas oficiales han publicado apps poco
recomendables. Para controlarlo, todas las plataformas exigen que las apps
estén **firmadas digitalmente** por su desarrollador: sin firma, la tienda la
rechaza y el instalador del dispositivo no la instala.

### Qué garantiza la firma

La firma digital (recuerda: se calcula con la **clave privada** del
desarrollador y se verifica con su **clave pública**, que va en un
certificado) aporta:

- **Integridad**: si alguien cambia un solo byte de la app, la firma deja de
  ser válida.
- **Autenticidad del origen**: la app procede de quien tiene esa clave
  privada.
- **Continuidad**: una actualización solo se instala encima de la app si
  está firmada con el **mismo certificado**. Por eso perder la clave de firma
  es grave, y que la roben, mucho más.

La firma **no** dice que la app sea buena. Un atacante puede descargar un APK,
modificarlo (añadirle código malicioso, cambiar la dirección del servidor) y
**volver a firmarlo con su propia clave**: el resultado es un APK
perfectamente firmado… por otro. Lo que hay que comprobar es **quién** lo
firma: la huella del certificado debe coincidir con la que publica el
desarrollador.

### Android: el APK y sus esquemas de firma

Un **APK** es un fichero ZIP con, entre otros:

| Entrada | Contenido |
|:--|:--|
| `AndroidManifest.xml` | Manifiesto (en formato XML binario; `apktool` o `aapt` lo decodifican) |
| `classes.dex` | Código compilado para la máquina virtual de Android (ART) |
| `res/`, `resources.arsc` | Recursos: textos, imágenes, configuraciones XML |
| `assets/` | Ficheros que la app lee tal cual |
| `lib/` | Bibliotecas nativas por arquitectura |
| `META-INF/` | Firma **v1** (si la tiene) |

Android ha tenido varios **esquemas de firma**:

- **v1 (JAR)**: `META-INF/MANIFEST.MF` lleva el resumen (*hash*) de cada
  fichero; `CERT.SF`, el resumen del manifiesto, y `CERT.RSA` (o `.EC`), la
  firma y el certificado. Solo protege los ficheros uno a uno, no el ZIP
  entero.
- **v2** (Android 7) y **v3** (Android 9, permite rotar la clave): un bloque
  de firma que cubre **todo el APK**, más rápido de verificar y más robusto.
- **v4** (Android 11): firma aparte para instalar por partes.

Hoy Google Play exige el formato **AAB** (*Android App Bundle*): el
desarrollador sube el paquete y Google genera y firma los APK de cada
dispositivo (**Play App Signing**), mientras el desarrollador conserva una
clave de subida. Las herramientas para verificar una firma son `apksigner
verify --print-certs` (del SDK de Android) o, en un APK v1, `openssl` sobre
el contenido de `META-INF`.

### iOS: firma de código y perfiles

En iOS **todo** el código que se ejecuta debe estar firmado, y el núcleo lo
comprueba en cada carga. La app se firma con un certificado que emite Apple
al desarrollador, junto con un **perfil de aprovisionamiento** que indica en
qué dispositivos puede ejecutarse y con qué *entitlements*. Lo que se publica
en la App Store lo vuelve a firmar Apple. Fuera de la tienda solo hay
distribución empresarial (con certificados específicos y su propio historial
de abusos), TestFlight y, en la UE, las tiendas alternativas autorizadas, que
también pasan una verificación de Apple (*notarización*).

### Los controles de las tiendas

Además de la firma, las tiendas oficiales revisan, de forma automática y
manual:

- qué **datos del usuario** recoge la app y para qué (fichas de privacidad
  de Apple y sección de seguridad de los datos de Google Play);
- que los **permisos** que pide se correspondan con su función (algunos,
  como leer SMS o el registro de llamadas, requieren justificación);
- que esté **actualizada** a un nivel de API reciente;
- que cumpla sus **políticas** de contenido, pagos y publicidad;
- y analizan el binario en busca de malware.

Ninguna revisión es perfecta: han aparecido apps maliciosas en ambas tiendas.
Por eso el sistema añade otras capas: **Google Play Protect** analiza las apps
instaladas, y servicios como **Play Integrity** (Android) y **App Attest**
(iOS) permiten al servidor de una app comprobar que la petición viene de la
app original, sin modificar, en un dispositivo no manipulado.
