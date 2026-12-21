## Resiliencia avanzada frente al ransomware

El *ransomware* actual no se conforma con cifrar los equipos: busca las
**copias de seguridad** accesibles desde la red y las cifra o las borra
primero. La regla 3-2-1 se queda corta si todas las copias se pueden
modificar con las credenciales que el atacante ya ha robado.

### Regla 3-2-1-1-0

Añade dos condiciones a la 3-2-1:

- **1** copia **inmutable** o **desconectada** (*air-gapped*): una que el
  atacante no pueda modificar aunque tenga privilegios de administrador.
- **0** errores en la **verificación de las restauraciones**: una copia solo
  cuenta si se ha comprobado que se restaura completa y correcta.

### Copias inmutables, air-gapped y WORM

- **Copia inmutable**: una vez escrita, no se puede modificar ni borrar
  hasta que termina su **ventana de retención** (por ejemplo, 30 días), ni
  siquiera por un administrador. Pasado ese plazo, se puede eliminar o
  sustituir.
- **WORM** (*Write Once, Read Many*): soportes o almacenamiento que se
  escriben una vez y solo se pueden leer después. Es la idea en la que se
  basa la inmutabilidad.
- **Air-gapped**: copia **físicamente desconectada** de la red (una cinta o
  un disco que se guarda desconectado): el *ransomware* no puede llegar a
  ella.

Ejemplos de cómo se consigue la inmutabilidad:

| Ejemplo | Cómo funciona |
|:--|:--|
| **S3 Object Lock** | El almacenamiento de objetos en la nube bloquea cada objeto hasta que vence su retención |
| **Hardened Repository** | Repositorio de copias en un servidor Linux bastionado donde los ficheros quedan marcados como inmutables durante la retención |
| **`chattr +i`** | Atributo de los sistemas de ficheros de Linux (como **ext4** o **XFS**) que impide modificar, renombrar o borrar un fichero, incluso a `root`, hasta que se quita el atributo |
| **ZFS / NAS** | Instantáneas (*snapshots*) de solo lectura del sistema de ficheros, que el NAS conserva durante su retención |

> **Límite de `chattr +i`.** El propio `root` puede quitar el atributo
> (`chattr -i`): protege frente a errores, *malware* sin privilegios y
> borrados accidentales, pero no frente a un atacante que ya es `root` en ese
> mismo servidor. Por eso un *Hardened Repository* no comparte credenciales
> con el resto de la red y se administra aparte. En el laboratorio de
> CyberForge no se puede usar: el contenedor no tiene el permiso del núcleo
> necesario para fijar ese atributo.

:::fundamental Instantáneas (snapshots) protegidas
Una **instantánea** es una imagen del estado de un sistema de ficheros o de
una máquina virtual en un momento dado. En ZFS, Btrfs o un NAS se crea en
segundos porque no copia los datos: congela los bloques existentes y solo
guarda aparte lo que cambia después (*copy-on-write*).

- Es **de solo lectura**: el *ransomware* que cifra la carpeta compartida no
  puede alterar la instantánea de las 03:00.
- Restaurar es inmediato (**RTO muy bajo**) y, con instantáneas cada hora,
  el **RPO** baja a una hora.
- Está **protegida** solo si quien ataca no puede **borrarla**: la consola de
  administración del NAS debe tener credenciales propias y MFA, no ser
  accesible desde la red de usuarios y, si el fabricante lo ofrece, bloquear
  el borrado de instantáneas durante la retención.

**Límite:** la instantánea vive en el **mismo equipo** que los datos. Si el
NAS se rompe, se roba o el atacante obtiene su administración, se pierden
las dos cosas. Es una gran primera línea de recuperación, pero no sustituye
a la copia en otro soporte y fuera de las instalaciones (3-2-1).
:::

```bash
# ZFS: crear, listar y volver a una instantánea (ampliación didáctica)
sudo zfs snapshot tank/compartido@2026-12-15_0300
zfs list -t snapshot -o name,creation,used tank/compartido
sudo zfs rollback tank/compartido@2026-12-15_0300     # vuelve a ese estado
sudo zfs hold retencion tank/compartido@2026-12-15_0300  # impide destruirla hasta 'zfs release'
```

### Sincronización no es copia de seguridad

**OneDrive**, **Google Drive** y **Dropbox** **sincronizan**: mantienen la
misma versión de los ficheros en todos los dispositivos. Es muy útil para
trabajar, pero **replica también los desastres**:

| | Sincronización | Copia de seguridad |
|:--|:--|:--|
| Si se borra un fichero | Se borra en todas partes | La copia lo conserva |
| Si el *ransomware* cifra la carpeta | Los ficheros cifrados se suben y sustituyen a los buenos | Las copias anteriores siguen intactas |
| Historial | Limitado (papelera o versiones durante un tiempo, según el servicio y el plan) | Las versiones que marque la retención |
| Objetivo | Tener los ficheros actualizados en todos los equipos | Volver a un **estado anterior** conocido y bueno |

Las versiones y la papelera de estos servicios pueden ayudar, pero no son una
estrategia de copia: no son independientes de la cuenta del usuario, que es
justo lo que el atacante controla.

### Verificación de las restauraciones

Una copia que nunca se ha restaurado es una **suposición**, no una copia. La
verificación consiste en restaurar periódicamente (en un lugar aparte) y
comprobar que:

1. el proceso termina sin errores;
2. los datos están completos (mismo número de ficheros) y **sin alterar**
   (los *hashes* SHA-256 coinciden con los del original);
3. el tiempo de restauración cumple el **RTO**.

Es el «0» de la regla, y lo practicarás en el laboratorio
[Integridad, permisos y copias](#/laboratorios/integrity-backup).

```bash
# Comprobar una restauración con SHA-256
(cd /srv/datos && find . -type f -exec sha256sum {} + | sort -k2) > ~/original.sha256
(cd /restauracion/datos && sha256sum -c ~/original.sha256 --quiet) && echo "Restauración íntegra"
```
