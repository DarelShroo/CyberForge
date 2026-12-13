Los siguientes ejemplos siguen el orden de trabajo habitual: **observar → decidir → cambiar → verificar**.

## 1. Inventario de servicios

Ejemplo de un servidor Debian con systemd (no es el del laboratorio):

```
# ss -tlnp
State  Recv-Q Send-Q Local Address:Port Peer Address:Port Process
LISTEN 0      128          0.0.0.0:22        0.0.0.0:*     users:(("sshd",pid=612,fd=3))
LISTEN 0      4096       127.0.0.1:631       0.0.0.0:*     users:(("cupsd",pid=587,fd=7))
LISTEN 0      5            0.0.0.0:8000      0.0.0.0:*     users:(("python3",pid=1043,fd=3))
```

- `sshd` en `0.0.0.0:22`: es el servicio del servidor; se mantiene.
- `cupsd` en `127.0.0.1:631`: solo accesible desde la propia máquina. Si no hay impresoras, sobra igualmente.
- `python3` en `0.0.0.0:8000`: alguien dejó un servidor de pruebas expuesto a toda la red.

En un sistema con systemd, un servicio que no se usa se detiene y se desactiva para que no vuelva a arrancar:

```
systemctl disable --now cups
```

Un proceso suelto, como el `python3` anterior, o cualquier proceso en un sistema sin systemd (como el contenedor del laboratorio), se detiene con `kill` y el PID que muestra `ss`:

```
kill 1043
```

## 2. Cambiar una directiva de SSH de forma segura

```
# Copia de seguridad antes de tocar nada
cp /etc/ssh/sshd_config /etc/ssh/sshd_config.bak

# Cambiar la directiva
sed -i 's/^PermitRootLogin .*/PermitRootLogin no/' /etc/ssh/sshd_config

# Verificar sintaxis y valor efectivo
sshd -t && sshd -T | grep -i permitrootlogin

# Aplicar el cambio (con systemd)
systemctl reload ssh

# Aplicar el cambio sin systemd, como en el laboratorio: señal HUP al proceso
kill -HUP $(cat /run/sshd.pid)
```

Hasta que el servicio recarga, el cambio **solo está en el fichero**: el `sshd` en marcha sigue aplicando la configuración anterior. Y sshd aplica el **primer** valor que encuentra de cada directiva, así que añadir `PermitRootLogin no` al final del fichero no anula un `PermitRootLogin yes` anterior; hay que sustituir la línea existente.

Si `sshd -t` muestra un error, **no recargues**: corrige el fichero o restaura la copia. Recargar un `sshd` con una configuración rota puede dejarte sin acceso remoto.

## 3. Buscar cuentas peligrosas

```
# Cuentas con UID 0
awk -F: '$3 == 0 { print $1 }' /etc/passwd

# Cuentas sin contraseña
awk -F: '$2 == "" { print $1 }' /etc/shadow
```

Para una cuenta sin contraseña que no debe usarse, lo más prudente suele ser **bloquearla** (es reversible y conserva sus ficheros):

```
passwd -l invitado
```

Para eliminar una cuenta con UID 0 duplicado, `userdel` se queja porque "el usuario está siendo usado por un proceso": el kernel no distingue entre esa cuenta y `root`, que siempre tiene procesos en marcha. En ese caso hay que forzarlo:

```
userdel -f soporte
```

Aun con `-f`, `userdel` vuelve a mostrar el aviso `user soporte is currently used by process 1`, pero la cuenta se elimina. Compruébalo siempre: `awk -F: '$3 == 0 { print $1 }' /etc/passwd` debe devolver solo `root`.

## 4. Corregir permisos

```
stat -c '%a %U:%G %n' /etc/shadow   # 644 root:shadow → legible por todos
chmod 640 /etc/shadow
stat -c '%a %U:%G %n' /etc/shadow   # 640 root:shadow
```

## 5. Comprobar que nada se ha roto

Después de cada cambio, vuelve a mirar:

```
ss -tlnp            # ¿sigue SSH en escucha?
sshd -t             # ¿la configuración es válida?
```
