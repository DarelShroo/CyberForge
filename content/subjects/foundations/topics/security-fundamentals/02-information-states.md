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

### Cada estado en detalle

**Data at Rest (en reposo).** Información almacenada en discos de servidores
y portátiles, bases de datos, **servidores de ficheros** (las carpetas
compartidas de la oficina), memorias USB y **copias de seguridad**. Se
protege con:

- **cifrado** del soporte: **BitLocker** en Windows y **LUKS** en Linux para el
  disco completo; cifrado de la base de datos o del fichero cuando hace falta
  más granularidad;
- **permisos** que limitan quién lee y quién modifica (mínimo privilegio);
- **copias aisladas**: una copia desconectada o inmutable no la alcanza un
  *ransomware* que cifra lo que ve en la red (se desarrolla en el tema
  [riesgo y resiliencia](#/asignaturas/foundations/temas/risk-resilience)).

**Data in Transit (en tránsito).** Información que circula por la **LAN** de
la oficina, por la **Wi-Fi** o por **Internet**. Se protege con:

- **TLS/HTTPS** para la web y las API;
- **SSH** para administrar servidores y copiar ficheros (`scp`, `sftp`);
- **VPN** (por ejemplo **WireGuard**) para unir una sede o un teletrabajador
  con la red interna;
- **segmentación de redes**: separar en VLAN o subredes a los usuarios, los
  servidores y los invitados, de forma que un equipo comprometido no vea todo
  el tráfico. Lo amplía el bloque 4.

**Data in Use (en uso).** Información que un programa procesa en la
**memoria RAM**: el documento abierto, la consulta que hace la **aplicación
activa**, la clave que el servidor tiene cargada para descifrar TLS. Es el
estado más difícil de proteger, porque el dato tiene que estar en claro para
poder trabajar con él. Se protege con:

- **aislamiento de procesos**: el sistema operativo impide que un proceso lea
  la memoria de otro;
- **contenedores** o máquinas virtuales que separan aplicaciones;
- **control de accesos**: quién puede ejecutar el programa, quién puede
  adjuntar un depurador;
- **depuración segura**: no depurar ni volcar memoria (*core dumps*) de
  producción con datos reales, no dejar depuradores activos y desactivar las
  trazas que imprimen datos sensibles.

:::avanzado Computación confidencial
Para proteger los datos en uso frente al propio administrador o al proveedor
de la nube existen los **entornos de ejecución de confianza** (TEE): Intel
SGX/TDX, AMD SEV-SNP o Arm CCA. Cifran la memoria de una máquina virtual o de
un enclave con claves que el hipervisor no conoce. Es lo que se llama
**computación confidencial** (*confidential computing*).
:::

### Un mismo dato, tres estados

Ejemplo completo: la **nómina de una empleada** en una gestoría.

| Momento | Estado | Amenaza concreta | Protección |
|:--|:--|:--|:--|
| Está guardada en la base de datos de RR. HH. y en la copia nocturna | En reposo | Robo del disco o del portátil; un compañero de otro departamento que abre la carpeta; un *ransomware* que cifra la copia | Disco cifrado (BitLocker/LUKS), permisos solo para RR. HH., copia cifrada y desconectada |
| La gestora la consulta desde casa | En tránsito | Interceptación en la Wi-Fi de casa o de una cafetería; un servidor falso que se hace pasar por el de la empresa | VPN (WireGuard) + HTTPS con certificado válido |
| La aplicación calcula las retenciones | En uso | Otro proceso del servidor que lee la memoria; un volcado de memoria enviado al proveedor «para depurar» | Aplicación aislada en un contenedor con los permisos justos; sin volcados de producción |
| Se imprime y se envía por correo electrónico | En reposo (papel, buzón) y en tránsito (correo) | Correo al destinatario equivocado; documento olvidado en la impresora | Envío desde el portal del empleado, no por correo; impresión con liberación por tarjeta |

Si falta cualquiera de las protecciones, la nómina queda expuesta en ese
estado, **aunque las demás sean excelentes**. La protección es tan fuerte como
el estado peor protegido.

### Cifrado, hash y firma: lo justo para empezar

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
  **pública**. Garantiza la **integridad**, la **autenticidad** y el **no
  repudio** (el firmante no puede negar haber firmado).

Estas tres herramientas se estudian a fondo en el bloque 3:
[funciones hash](#/asignaturas/foundations/temas/hash-functions),
[criptografía aplicada](#/asignaturas/foundations/temas/applied-cryptography)
y [PKI y TLS](#/asignaturas/foundations/temas/pki-tls).
