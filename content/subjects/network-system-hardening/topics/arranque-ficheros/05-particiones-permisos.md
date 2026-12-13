## Particiones, opciones de montaje y permisos

### Particionado

Separar el disco **según la funcionalidad** permite aplicar a cada partición
el **mínimo privilegio** con opciones de montaje propias, además de los
permisos de sus ficheros. Proteger aparte las particiones con datos de
usuarios y configuración facilita además una **recuperación** rápida. El
particionado **protege la información más sensible**; no evita actualizar ni
es solo «orden».

Esquema típico de un servidor Linux (guía de bastionado de Linux del CCN):

| Partición | Opciones recomendadas | Por qué |
|:--|:--|:--|
| `/` | `defaults` (o `errors=remount-ro`) | Contiene los programas: no puede llevar `noexec` |
| `/boot` | `nodev,nosuid,noexec` (incluso `ro`) | Solo núcleo e initramfs |
| `/home` | `nodev,nosuid` | Los usuarios no deben crear dispositivos ni SUID |
| `/tmp`, `/var/tmp`, `/dev/shm` | `nodev,nosuid,noexec` | Escribibles por todos: lugar favorito para dejar herramientas |
| `/var`, `/var/log` | `nodev,nosuid` (+ `noexec` en `/var/log`) | Que los registros no llenen `/` |
| Datos (`/srv`) | `nodev,nosuid,noexec` | Solo datos |
| Extraíbles | `noauto,nodev,nosuid,noexec` | Sin montaje automático ni ejecución |

### Opciones de `/etc/fstab`

| Opción | Significado |
|:--|:--|
| `noauto` | **No** se monta automáticamente al arrancar (`auto`: sí) |
| `noexec` | No se pueden **ejecutar** programas desde la partición |
| `nosuid` | Se **ignoran** los bits SUID/SGID |
| `nodev` | No se interpretan los **ficheros de dispositivo** (bloque o carácter) |
| `ro` / `rw` | Solo lectura / lectura y escritura |
| `user` | Un usuario normal puede montarla (implica `noexec,nosuid,nodev`) |
| `defaults` | `rw,suid,dev,exec,auto,nouser,async` |

```
UUID=…  /srv/idi  ext4   defaults,nodev,nosuid,noexec  0 2
tmpfs   /tmp      tmpfs  defaults,size=2G,nodev,nosuid,noexec 0 0

findmnt -o TARGET,OPTIONS /tmp          # opciones activas
mount -o remount /tmp                   # aplicar sin reiniciar
findmnt --verify                        # validar el fstab
```

> **Correcciones al material.** El material define `noauto` como «montaje
> automático»: es justo lo contrario, **no** se monta automáticamente.
> «`nodev`: no admitirá la instalación de dispositivos» se entiende mejor
> como «no interpreta ficheros de dispositivo». Y falta **`nosuid`**, tan
> importante como `noexec`.

### Permisos y bits especiales

```
-rwsr-xr-x  root root  /usr/bin/passwd     ← s en el propietario: SUID
-rwxr-sr-x  root shadow /usr/bin/chage     ← s en el grupo: SGID
drwxrwxrwt  root root  /tmp                ← t: sticky
```

| Bit | Octal | En un fichero | En un directorio |
|:--|:--|:--|:--|
| **SUID** | 4000 | Se ejecuta con la identidad del **propietario** (si es root, como root) | — |
| **SGID** | 2000 | Se ejecuta con el **grupo** del fichero | Los ficheros nuevos heredan el grupo del directorio |
| ***Sticky*** | 1000 | — | Solo el dueño de un fichero puede borrarlo o renombrarlo (`/tmp`) |

Para `x` en un directorio: permiso de **atravesarlo** (entrar y acceder a lo
que contiene); `w`: crear, borrar y renombrar dentro.

### Escalada de privilegios: lo que hay que auditar

La tarea de la unidad pide buscar los caminos clásicos (ver GTFOBins y las
guías de escalada en Linux):

```
find / -xdev -perm /6000 -type f 2>/dev/null                 # SUID o SGID
find / -xdev -type d -perm -0002 ! -perm -1000 2>/dev/null   # o+w sin sticky
find / -xdev -type f -perm -0002 2>/dev/null                 # ficheros o+w
find / -xdev -type d -perm -0001 -perm -0002 2>/dev/null     # ejecución y escritura para todos
echo "$PATH" | tr : '\n' | xargs -r ls -ld                   # directorios del PATH
getfacl -R -s -p /srv 2>/dev/null                            # ficheros con ACL
```

- **SUID de GTFOBins.** Programas que, con SUID root, dan una shell o leen
  ficheros: `find`, `env`, `vim`, `python`, `less`, `bash`, `cp`… Ejemplo:
  `find . -exec /bin/sh -p \; -quit` (`-p` conserva el euid 0). Los SUID
  legítimos del sistema (`passwd`, `su`, `sudo`, `mount`…) se mantienen; los
  que no tienen justificación se quitan (`chmod u-s`).
- **Escritura para todos** en un directorio o *script* que ejecuta root
  (cron, servicios): cualquiera añade una orden y root la ejecuta.
- **PATH**: si contiene `.` o un directorio que otro usuario puede
  modificar, basta dejar ahí un `ls` o un `sudo` falso. Los directorios
  añadidos van al **final** y solo los modifica root.
- **Carpetas compartidas**: ACL o permisos que dan acceso a «otros» (en
  Samba, `guest ok`, `writable` para todos; en NFS, `no_root_squash` o
  `*` como cliente). Ojo con la ACL **por defecto**, que heredan los ficheros
  nuevos.
- **Particiones** sin `nosuid`/`noexec` donde los usuarios escriben.

En **Windows/NTFS** los equivalentes son las ACL de NTFS (permisos
efectivos, herencia, «Todos/Everyone» con control total), los recursos
compartidos con permisos de compartición y NTFS (se aplica el **más
restrictivo** de los dos) y las rutas de servicios sin comillas.

### Errores frecuentes

- Poner `noexec` en `/` o en `/usr`.
- Quitar el SUID a todo «por seguridad» y romper `passwd` o `su`.
- Revisar los permisos clásicos y no ver el `+` de una ACL.

> **Resumen.** Particiones por función con `nodev`, `nosuid` y `noexec`
> donde se escribe; inventario periódico de SUID/SGID, escritura para todos,
> PATH y compartidos, y corrección con mínimo privilegio.
