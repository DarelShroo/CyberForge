## El móvil como objetivo y el aislamiento de las apps

**Julián** empieza un proyecto nuevo: una **app corporativa** para que los
empleados de un cliente registren sus gastos desde el móvil. Antes de escribir
una línea piensa en lo que exigirán las tiendas de aplicaciones: declarar
permisos, firmar la app, proteger los datos… Si la app no es segura, la tienda
puede rechazarla o retirarla.

El móvil concentra más datos personales que ningún otro equipo: contactos,
mensajes, ubicación, fotos, credenciales de la banca, el segundo factor de
autenticación. Por eso es un objetivo prioritario, ya sea con **apps
maliciosas** o con ataques dirigidos. Un ejemplo conocido es **Pegasus**
(NSO Group), un software espía capaz de infectar el teléfono sin que la
víctima pulse nada (*zero-click*) y de leer mensajes cifrados, activar el
micrófono o seguir la ubicación.

### El sandbox: cada app en su caja

Tanto **Android** como **iOS** ejecutan cada app en su propio **sandbox**
(entorno aislado y controlado): una app no puede leer los ficheros ni la
memoria de otra ni acceder libremente al sistema.

| | Android | iOS |
|:--|:--|:--|
| Identidad | Cada app recibe su **propio usuario de Linux** (UID) al instalarse | Todas las apps se ejecutan con el mismo usuario, **`mobile`** |
| Aislamiento | Permisos del sistema de ficheros por UID + **SELinux** | Perfil de sandbox del núcleo; cada app tiene un **directorio contenedor propio**, con un identificador aleatorio asignado al instalarla |
| Datos de la app | `/data/data/<paquete>/` (solo su UID) | `…/Containers/Data/Application/<UUID>/` |

Rootear un Android o hacer *jailbreak* a un iPhone consiste precisamente en
romper este modelo: el usuario (o el malware) obtiene privilegios de root y el
sandbox deja de ser una garantía. Por eso las apps sensibles intentan
detectarlo (lo verás en la sección de ingeniería inversa).

### Modelos de permisos

Cuando una app necesita algo que está fuera de su sandbox (cámara, contactos,
ubicación, micrófono, fotos), el acceso está **protegido por permisos**. Las
llamadas a esas funciones del sistema comprueban el permiso antes de
responder: son **llamadas al sistema protegidas**.

#### Android

La app **declara** en su `AndroidManifest.xml` todos los permisos que puede
necesitar, y la tienda los revisa. Según su **nivel de protección**:

| Nivel | Ejemplos | Cómo se concede |
|:--|:--|:--|
| **Normal** | `INTERNET`, `ACCESS_NETWORK_STATE`, `VIBRATE` | Automáticamente **al instalar** (riesgo bajo) |
| **Peligroso** (*dangerous*, *runtime*) | `CAMERA`, `READ_CONTACTS`, `READ_SMS`, `ACCESS_FINE_LOCATION`, `RECORD_AUDIO` | El usuario lo concede **en tiempo de ejecución**, cuando la app lo pide; puede retirarlo después en Ajustes |
| **De firma** (*signature*) | Permisos que define una app para otras del mismo desarrollador | Solo si la app que lo pide está firmada con el **mismo certificado** |
| **Especial** | Superponer ventanas, accesibilidad, administrar el dispositivo | El usuario lo activa en una pantalla de Ajustes |

> **Ojo con el material antiguo.** Hasta Android 5 todos los permisos se
> aceptaban de golpe **al instalar**. Desde **Android 6** (2015) los
> peligrosos se piden **al usarlos**, y versiones posteriores han añadido
> permisos de «solo esta vez», ubicación aproximada, el restablecimiento
> automático de permisos de apps que no se usan y el selector de fotos. Si
> te preguntan «¿cuándo se solicitan los permisos?», la respuesta completa
> es: los normales al instalar y los peligrosos durante la ejecución.

Además de los permisos, el manifiesto decide qué **componentes** de la app
(actividades, servicios, receptores, proveedores de contenido) son
**exportados**, es decir, accesibles para otras apps. Desde Android 12 hay que
declararlo explícitamente con `android:exported`. Una pantalla interna
exportada sin protección es una puerta trasera: cualquier app instalada puede
abrirla.

#### iOS

En iOS las apps solo pueden usar lo que el sistema habilita, y lo que necesitan
se expresa con **entitlements**: capacidades (iCloud, notificaciones, llavero
compartido, Apple Pay…) que van **dentro de la firma digital** de la app y que
Apple controla al firmarla y al revisarla. Para los datos del usuario (cámara,
fotos, ubicación, contactos, micrófono) la app debe incluir en su
`Info.plist` un **texto que explica para qué** lo quiere
(`NSCameraUsageDescription`, por ejemplo) y el sistema pide permiso al usuario
**la primera vez que la app intenta usarlo**, no al instalarla.

| | Android | iOS |
|:--|:--|:--|
| Declaración | `uses-permission` en el manifiesto | Entitlements firmados + textos de uso en `Info.plist` |
| Cuándo se pide | Normales: al instalar. Peligrosos: en ejecución | En ejecución, la primera vez que se usa |
| Retirar | Ajustes → Apps → Permisos | Ajustes → Privacidad |
| Componentes accesibles | `exported` en el manifiesto | Esquemas de URL, enlaces universales y extensiones declarados |

### Mínimo privilegio en el manifiesto

El principio es el mismo de siempre: **pedir solo lo que se necesita**. Cada
permiso de más es superficie de ataque (si la app se compromete, el atacante
hereda sus permisos), un motivo de rechazo en la tienda y una cuestión de
**privacidad** frente al RGPD. Revisar un manifiesto consiste en comprobar:

- que cada permiso se corresponde con una función de la app;
- que la app no es **depurable** en producción (`android:debuggable`);
- si permite **copias de seguridad** de sus datos (`android:allowBackup`, que
  por defecto vale `true`);
- si permite **tráfico sin cifrar** (`usesCleartextTraffic` y la
  configuración de seguridad de red);
- qué componentes están **exportados** y con qué protección.

### Instalar fuera de la tienda

Instalar apps de **tiendas no oficiales** o de webs (*sideloading*) elimina
la revisión de la tienda y es la vía principal de malware en Android. Aun
así, la app sigue sujeta al sistema de permisos (en Android el usuario tiene
que concederlos; en iOS, salvo las tiendas alternativas que permite la UE
desde 2024, no se puede instalar nada que Apple no haya firmado).
