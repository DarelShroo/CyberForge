## Los tres estados de la información

La misma información pasa por tres estados y en cada uno la amenazan riesgos
distintos. Por eso **una sola medida nunca basta**: el cifrado del disco no
protege un fichero mientras viaja por la red, y HTTPS no lo protege cuando ya
está guardado en el servidor.

| Estado | Definición | Ejemplos reales | Amenazas | Protección |
|:--|:--|:--|:--|:--|
| **En reposo** (*Data at Rest*) | Información almacenada | Disco de un portátil, base de datos, copia de seguridad, memoria USB | Robo o pérdida del equipo, acceso al disco desde otro sistema, copias sin proteger | **Cifrado de disco** (BitLocker en Windows, LUKS en Linux), **control de accesos** y permisos |
| **En tránsito** (*Data in Transit*) | Información que viaja por una red | Una página web, un correo, la conexión a un servidor, el acceso remoto a la oficina | Interceptación (escucha), manipulación por el camino, suplantación del servidor | **TLS/HTTPS**, **SSH**, **VPN** (p. ej. WireGuard) |
| **En uso** (*Data in Use*) | Información que un programa está procesando en memoria | Un documento abierto, los datos que maneja una aplicación | Otro proceso o usuario que lee la memoria o el programa comprometido | **Aislamiento de procesos**, **contenedores**, **control de accesos** (quién puede ejecutar qué) |

### Qué aporta cada tecnología

- **BitLocker** (Windows) y **LUKS** (Linux) cifran el **disco completo**:
  si roban el portátil apagado, los datos son ilegibles sin la clave. Con el
  equipo encendido y la sesión abierta, el sistema ve los datos en claro: el
  cifrado de disco protege **en reposo**, no frente a un usuario conectado.
- **TLS** es el protocolo que cifra y autentica una conexión; **HTTPS** es
  HTTP dentro de TLS. Protege la información **en tránsito** entre el
  navegador y el servidor.
- **SSH** cifra la administración remota y las transferencias de ficheros
  (sustituye a Telnet y FTP, que viajan en claro).
- Una **VPN** crea un túnel cifrado entre dos redes o entre un equipo y una
  red; **WireGuard** es una implementación de VPN.
- El **aislamiento de procesos** y los **contenedores** impiden que un
  programa vea la memoria o los ficheros de otro; el **control de accesos**
  limita quién puede usar los datos mientras se procesan.

### Un mismo dato, tres estados

La nómina de una empleada:

1. **En reposo** en la base de datos de RR. HH. → disco cifrado y permisos
   solo para RR. HH.
2. **En tránsito** cuando la gestora la consulta desde casa → VPN y HTTPS.
3. **En uso** mientras la aplicación calcula las retenciones → la aplicación
   se ejecuta aislada (contenedor) y solo con los permisos que necesita.

Si falta cualquiera de las tres protecciones, la nómina queda expuesta en ese
estado.

### Cifrado, hash y firma: lo justo para esta unidad

- **Cifrado**: transforma la información para que solo quien tiene la
  **clave** pueda leerla. **AES** es el algoritmo de cifrado estándar para
  datos (lo usan BitLocker, LUKS y las conexiones TLS). Protege la
  **confidencialidad**.
- **Hash**: resumen de longitud fija calculado a partir de los datos;
  cualquier cambio, por pequeño que sea, produce otro resumen. **SHA-256** es
  el más usado. No se puede «descifrar»: sirve para comprobar la
  **integridad**.
- **Firma digital**: usa un par de claves (criptografía **asimétrica**): el
  firmante usa su clave **privada** y cualquiera comprueba la firma con la
  **pública**. Garantiza la **integridad** y el **no repudio** (el firmante no
  puede negar haber firmado). Su papel se desarrolla en el apartado siguiente, la tríada CIA.
