## Práctica en Linux: autenticación fuerte en SSH

El laboratorio de esta unidad aplica estos conceptos a un servidor real.
Estas son las piezas.

### Autenticación por clave pública

```bash
# 1. Generar el par de claves (en el equipo del administrador)
ssh-keygen -t ed25519 -N '' -f ~/.ssh/id_ed25519 -C "root@admin"
#    ~/.ssh/id_ed25519      clave PRIVADA (no sale nunca del equipo; modo 600)
#    ~/.ssh/id_ed25519.pub  clave PÚBLICA  (se copia al servidor)

# 2. Autorizarla para la cuenta 'operador' del servidor
install -d -m 700 -o operador -g operador /home/operador/.ssh
cat ~/.ssh/id_ed25519.pub >> /home/operador/.ssh/authorized_keys
chown operador:operador /home/operador/.ssh/authorized_keys
chmod 600 /home/operador/.ssh/authorized_keys

# 3. Probar sin interacción (falla en vez de pedir contraseña)
ssh -o BatchMode=yes -i ~/.ssh/id_ed25519 operador@127.0.0.1 id
```

sshd **ignora** `authorized_keys` si el directorio o el fichero son
escribibles por otros (opción `StrictModes yes`, por defecto): los permisos
forman parte de la seguridad. En el primer acceso el cliente pregunta si
confía en la clave del servidor; en un script se añade
`-o StrictHostKeyChecking=accept-new`.

### Desactivar las contraseñas

```
# /etc/ssh/sshd_config
PasswordAuthentication no
KbdInteractiveAuthentication no      # salvo que se use para el 2.º factor
PubkeyAuthentication yes
```

`sshd -t` valida y `sshd -T` muestra la configuración efectiva. Si el
servidor solo acepta clave pública, un intento con contraseña termina con
`Permission denied (publickey)`: entre paréntesis aparecen los **métodos
que ofrece** el servidor.

### Segundo factor TOTP con PAM

`AuthenticationMethods` exige **varios métodos encadenados**:

```
# Solo para el grupo de operadores: clave pública Y código TOTP
Match Group operadores
    AuthenticationMethods publickey,keyboard-interactive
    KbdInteractiveAuthentication yes
```

El método `keyboard-interactive` delega en **PAM** (`/etc/pam.d/sshd`). El
módulo `pam_oath` comprueba el código TOTP contra el secreto de cada usuario
guardado en `/etc/users.oath` (solo legible por root):

```
# /etc/users.oath   tipo  usuario   PIN  secreto(hex)
HOTP/T30/6          operador  -    3132333435363738393031323334353637383930

# /etc/pam.d/sshd  (al principio; solo para este método)
auth required pam_oath.so usersfile=/etc/users.oath window=5 digits=6
```

En la app del móvil se registraría el mismo secreto; en el laboratorio, el
código del momento se calcula con `oathtool --totp <secreto>`. En la pestaña
Terminal del laboratorio ssh lo pide de forma interactiva, como en un equipo
real; en la pestaña Consola, que no es interactiva, el cliente puede tomar el
código de un programa mediante `SSH_ASKPASS` y `SSH_ASKPASS_REQUIRE=force`.

> Al tocar `/etc/pam.d/sshd` hay que ordenar bien las líneas: en Debian el
> fichero incluye `@include common-auth`, que pide la **contraseña**. Para que
> el segundo paso pida **solo** el código, esa línea se comenta o se coloca el
> módulo con `[success=done default=die]` antes de ella.

**Regla de oro del bastionado de accesos:** mantén abierta una sesión de
administración mientras cambias la autenticación y prueba el acceso nuevo en
otra; si te equivocas, aún puedes corregirlo.
