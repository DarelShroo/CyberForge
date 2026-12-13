El responsable de seguridad de **ACME SL** ha comprobado que los administradores usan SSH a diario para gestionar `srv-intranet-01`. Al ser un servicio crítico, ha ordenado bastionarlo con **diez medidas** (están en `/root/LEEME.txt`).

La configuración actual es la heredada: **root entra por SSH**, se aceptan **contraseñas**, cualquier cuenta con clave puede entrar, sigue activa la **confianza tipo `.rhosts`** de los tiempos de `rsh`, se permiten **túneles**, se negocian **MAC antiguos** (hmac-sha1, umac-64), no hay **banner** y el servicio **no registra nada**. Algunas **claves privadas** de los usuarios las puede leer cualquiera.

Cuentas del escenario:

| Cuenta | Papel | ¿Debe usar SSH? |
|:--|:--|:--|
| `adminacme` | Administrador de sistemas | Sí, solo desde el puesto de salto |
| `contable` | Contabilidad (tiene tu clave autorizada) | No |
| `soporte` | Soporte externo (contraseña y `.rhosts`) | No |
| `root` | Superusuario | No por SSH |

Trabajas como `root` en el propio servidor, que hace también de **puesto de salto**: tu clave es `/root/.ssh/id_ed25519` y las pruebas se hacen contra `127.0.0.1`. Para simular una conexión desde **otro equipo**, conéctate a la dirección de la red del contenedor (`hostname -I`) usándola también como origen (`ssh -b`).

Después de cada cambio, valida con `sshd -t` y recarga con `kill -HUP $(cat /run/sshd.pid)`: si dejas a `adminacme` fuera del servidor, la medida no cuenta. Cada comprobación prueba conexiones reales, no solo el fichero de configuración.
