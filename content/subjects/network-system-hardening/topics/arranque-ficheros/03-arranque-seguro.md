## Seguridad en el arranque del sistema

Para detectar anomalías en el arranque hay que conocer primero cómo es un
**arranque normal**. La amenaza principal son los ***rootkits*** y
***bootkits***: se instalan en el arranque (sector de arranque, gestor de
arranque, controladores, incluso *firmware*), se cargan **antes** que las
herramientas de seguridad y las engañan, por lo que son muy difíciles de
detectar.

### Cadena de arranque y cómo se protege

| Fase | Protección |
|:--|:--|
| *Firmware* (UEFI) | Contraseña, actualización firmada, protección contra escritura, verificación por hardware |
| Gestor de arranque (GRUB, Windows Boot Manager) | **UEFI Secure Boot**: solo ejecuta cargadores **firmados** con claves de la base `db` (y rechaza los de `dbx`) |
| Núcleo y controladores | Firmados (en Linux, `shim` → GRUB → núcleo firmado; módulos firmados en modo *lockdown*) |
| Medida del arranque | **Measured boot**: el **TPM** guarda en sus registros PCR el *hash* de cada fase; la atestación permite comprobar después que nada cambió |
| Sistema operativo | Integridad del sistema (AIDE, BRS09), registros del arranque enviados al **SOC** |

Medidas de la unidad en el arranque: **comprobación de la integridad del
sistema** y **envío de los registros de arranque al SOC**.

> **Arranque seguro ≠ modo seguro.** *Secure Boot* (arranque seguro de UEFI)
> verifica firmas. El **modo seguro** o arranque en **modo diagnóstico**
> (*Safe Mode* de Windows, `recovery`/`single` en Linux) carga lo mínimo para
> **diagnosticar** un problema. El material y su examen llaman «arranque
> seguro» a este segundo: atención al contexto.

### Jerarquía de procesos (Windows)

Analizar qué procesos se lanzan al arrancar, y **quién es su padre**, ayuda a
ver si el atacante está en la fase de **persistencia** de su *kill chain*.
Jerarquía normal resumida:

```
System (PID 4) → smss.exe
wininit.exe → services.exe → svchost.exe (varios, con -k)
            → lsass.exe          (uno solo; hijo de wininit)
winlogon.exe → userinit.exe → explorer.exe → programas del usuario
```

Anomalías: un `lsass.exe` duplicado o fuera de `System32`, un `svchost.exe`
cuyo padre no es `services.exe`, `cmd`/`powershell` colgando de procesos que
no deberían lanzarlos, nombres parecidos (`scvhost.exe`). Herramientas:
Process Explorer, Autoruns (qué se ejecuta al inicio), Sysmon (evento 1,
creación de procesos, con el padre).

En Linux: `systemctl list-unit-files --state=enabled`, `systemd-analyze
blame`, `ps -eo pid,ppid,user,cmd --forest`, `/etc/rc.local`, `cron @reboot`.

> **Matiz al material.** El material propone **AppArmor** y **SELinux** para
> «controlar el arranque». En realidad son sistemas de **control de acceso
> obligatorio** (MAC): limitan lo que puede hacer cada proceso una vez
> arrancado, lo que contiene un compromiso, pero no verifican el arranque.
> Eso lo hacen Secure Boot, el *measured boot* y la integridad (AIDE).

### Arranque desde un medio externo para analizar

Un ***live CD/DVD/USB*** con un sistema **certificado y configurado de forma
segura** permite analizar el equipo desde un estado **conocido** (el sistema
sospechoso no se ejecuta). Debe limitarse a casos de **análisis** o a equipos
que deban permanecer **inmutables**; para el resto, el arranque externo
queda bloqueado.

### PXE: arranque e instalación por red

**Caso de la UCLM.** Instalan imágenes de Windows por red con **PXE** y un
servidor **WDS**. Intervienen **DHCP** (que indica al cliente el servidor y
el fichero de arranque) y **TFTP** (que lo sirve, **sin autenticación ni
cifrado**). Riesgos y medidas:

- Un **servidor DHCP/PXE falso** puede redirigir el arranque a una imagen
  maliciosa: *DHCP snooping* en los switches, red de despliegue separada.
- Si se pueden **modificar los ficheros del TFTP**, se sirve una imagen con
  malware o un *script* que conecta con un servidor de control: TFTP solo
  lectura, permisos estrictos, contraseña/control de quién sube imágenes.
- Los ficheros de **instalación desatendida** (`unattend.xml`, *preseed*,
  *kickstart*) suelen llevar **contraseñas en claro**: eliminarlas o
  protegerlas.
- PXE deshabilitado en la BIOS de los equipos que no lo usan.

### Contraseña del gestor de arranque (GRUB)

Los gestores de arranque también tienen vulnerabilidades (se actualizan) y
deben tener **contraseña** para que nadie edite la línea del núcleo (por
ejemplo, añadiendo `init=/bin/bash` para obtener una shell de root sin
contraseña):

```
grub-mkpasswd-pbkdf2                       # genera el hash
# /etc/grub.d/40_custom
set superusers="admin"
password_pbkdf2 admin grub.pbkdf2.sha512.10000.…
update-grub                                # regenera /boot/grub/grub.cfg
```

### Errores frecuentes

- Confundir Secure Boot con el modo seguro de diagnóstico.
- Dejar PXE activo en toda la red y TFTP con escritura.
- No vigilar el arranque: los *rootkits* actúan antes que el antivirus.

> **Resumen.** Secure Boot y *measured boot* protegen la cadena de arranque;
> la jerarquía de procesos y los registros enviados al SOC revelan la
> persistencia; PXE, TFTP y los ficheros desatendidos se protegen, y GRUB
> lleva contraseña.
