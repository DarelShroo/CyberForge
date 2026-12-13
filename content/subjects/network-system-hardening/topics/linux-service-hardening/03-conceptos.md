## Servicios en escucha

Un servicio "en escucha" tiene un socket abierto esperando conexiones. La herramienta moderna para verlos es `ss`:

```
ss -tlnp
```

| Opción | Significado |
|:--|:--|
| `-t` | Sockets TCP |
| `-l` | Solo los que están en escucha (*listening*) |
| `-n` | Muestra puertos y direcciones numéricas, sin resolver nombres |
| `-p` | Muestra el proceso (y su PID) propietario de cada socket |

Fíjate en la **dirección local**: `127.0.0.1:puerto` solo acepta conexiones desde la propia máquina, mientras que `0.0.0.0:puerto` acepta conexiones desde **cualquier interfaz**, es decir, desde la red.

## Cuentas de usuario: `/etc/passwd`

Cada línea describe una cuenta con siete campos separados por `:`:

```
nombre:x:UID:GID:descripción:directorio_personal:shell
admin:x:1000:1000:Administrador:/home/admin:/bin/bash
```

Lo que define los privilegios **no es el nombre, sino el UID**. El kernel solo ve números: cualquier cuenta con **UID 0** tiene exactamente los mismos poderes que `root`, se llame como se llame. Una cuenta con UID 0 duplicado es una técnica clásica para esconder una puerta trasera.

```
awk -F: '$3 == 0 { print $1 }' /etc/passwd
```

## Contraseñas: `/etc/shadow`

Los hashes de las contraseñas no están en `/etc/passwd` (legible por todos), sino en `/etc/shadow`. El segundo campo de cada línea es el hash:

| Valor del campo | Significado |
|:--|:--|
| `$y$...`, `$6$...` | Hash de una contraseña (yescrypt, SHA-512…) |
| `!` o `*` al principio | Cuenta bloqueada para autenticarse con contraseña |
| *(vacío)* | **Sin contraseña**: puede permitir entrar sin escribir nada |

Para bloquear una cuenta se usa `passwd -l usuario` (o `usermod -L usuario`), que antepone `!` al hash.

Si cualquier usuario puede leer `/etc/shadow`, puede copiar los hashes y atacarlos sin conexión con herramientas de cracking. Por eso su modo debe ser `640` (propietario `root`, grupo `shadow`) o `600`, nunca legible por "otros".

## Permisos en notación octal

Cada dígito octal agrupa los permisos de propietario, grupo y otros: `r` = 4, `w` = 2, `x` = 1.

| Modo | Propietario | Grupo | Otros |
|:--|:--|:--|:--|
| `644` | rw- | r-- | r-- |
| `640` | rw- | r-- | --- |
| `600` | rw- | --- | --- |

```
stat -c '%a %U:%G %n' /etc/shadow
chmod 640 /etc/shadow
```

## El servidor SSH: `sshd_config`

`sshd` lee `/etc/ssh/sshd_config` y los ficheros de `/etc/ssh/sshd_config.d/`. Para cada directiva **se aplica el primer valor encontrado**, por eso en Debian los ficheros incluidos al principio tienen prioridad.

| Directiva | Valor recomendado | Por qué |
|:--|:--|:--|
| `PermitRootLogin` | `no` | Obliga a entrar con una cuenta nominal y elevar privilegios después: deja trazabilidad y elimina el objetivo número uno de los ataques de fuerza bruta. |
| `PermitEmptyPasswords` | `no` | Impide entrar en cuentas sin contraseña. |
| `MaxAuthTries` | `3`–`4` | Limita los intentos de autenticación por conexión. |
| `X11Forwarding` | `no` | Desactiva una funcionalidad gráfica que un servidor no necesita. |

Dos órdenes imprescindibles:

- `sshd -t` → **comprueba la sintaxis** del fichero. Si falla, no apliques el cambio.
- `sshd -T` → muestra la **configuración efectiva** resultante (en minúsculas).

Editar el fichero no cambia nada hasta que el servicio **recarga** su configuración (en un sistema con systemd: `systemctl reload ssh`; en el laboratorio, enviando la señal `HUP` al proceso).
