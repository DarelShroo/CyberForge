La dirección ha aprobado una **política de acceso remoto** para
`srv-intranet-01` tras detectar intentos de fuerza bruta contra SSH. Hoy el
servidor acepta contraseñas de cualquier cuenta, no exige segundo factor y
cualquiera con una clave autorizada puede entrar.

Tu misión es implantar la política **sin dejarte fuera**:

1. El personal de sistemas (grupo `operadores`) se autentica con **clave pública**.
2. **Nadie** entra con contraseña.
3. Los operadores usan además un **segundo factor TOTP** (la semilla del alta está en `/root/totp-operador.txt`).
4. **Solo** el grupo `operadores` puede usar SSH. Al becario le copiaron una clave «para revisar algo» (`/root/claves/becario`): debe dejar de funcionar.

Trabajas como `root` de este servidor, que hace de tu equipo de administración:
tu clave va en `/root/.ssh/` y pruebas el acceso contra el propio servidor con
`ssh operador@127.0.0.1`. En la pestaña **Terminal** la prueba es interactiva,
como en un equipo real: ssh te pedirá el código TOTP. En la pestaña **Consola**
cada orden es no interactiva: usa `-o BatchMode=yes` para que ssh falle en lugar
de preguntar, y para el segundo factor el método de `SSH_ASKPASS` explicado en
la teoría. Los ficheros de configuración se editan en la Terminal con `nano` o
`vim`, o con `sed`/`tee` desde la Consola.

Tras cada cambio de configuración: **valida** (`sshd -t`) y **recarga**
(`kill -HUP $(cat /run/sshd.pid)`). Las comprobaciones hacen intentos de
acceso reales con tu clave, con la del becario y con códigos TOTP válidos e
inválidos.
