## Bastionado de SSH paso a paso (la tarea de ACME)

El responsable de seguridad de ACME ordena diez medidas para el servicio SSH.
Esta sección traduce cada una a la configuración de **OpenSSH** (Debian 12,
OpenSSH 9.2) y explica cómo **demostrar** que funciona: la rúbrica de la
tarea exige una prueba **antes y después** de cada medida. El laboratorio
*Bastionado del servicio SSH de ACME* las aplica sobre un servidor real.

### Método de trabajo

- Toda la configuración está en `/etc/ssh/sshd_config` (y en los
  `sshd_config.d/*.conf` que incluye). La **primera** aparición de cada
  directiva es la que manda.
- `sshd -t` valida la sintaxis; `sshd -T` muestra la configuración
  **efectiva**. Con `sshd -T -C user=…,addr=…,host=…` se ve lo que se aplica
  a una conexión concreta (bloques `Match` incluidos).
- Recarga sin cortar sesiones: `systemctl reload ssh` o, sin systemd,
  `kill -HUP $(cat /run/sshd.pid)`.
- Mantén **una sesión abierta** mientras pruebas desde otra: un error puede
  dejarte fuera del servidor.

### Las diez medidas

| # | Medida | Directivas | Prueba |
|:-:|:--|:--|:--|
| 1 | Sin acceso remoto de root | `PermitRootLogin no` | `ssh root@servidor` → *Permission denied* |
| 2 | Cierre tras 5 min de inactividad | `ChannelTimeout session=5m` (OpenSSH ≥ 9.2) o `TMOUT=300` de solo lectura | `sshd -T \| grep channeltimeout` |
| 3 | Solo clave pública; claves privadas protegidas | `PasswordAuthentication no`, `KbdInteractiveAuthentication no`, `PubkeyAuthentication yes`; `chmod 600` claves y `700` `.ssh` | El servidor solo ofrece `publickey` |
| 4 | Solo ciertos usuarios | `AllowUsers` / `AllowGroups` (lista blanca) | Otra cuenta con clave válida → rechazada |
| 5 | Solo ciertas IP; sin `.rhosts` | `AllowUsers usuario@red`, `Match Address`, cortafuegos; `IgnoreRhosts yes`, `HostbasedAuthentication no` | Conexión desde otra IP → rechazada |
| 6 | Versión segura del protocolo | SSH-2 (la única en OpenSSH actual) | Saludo `SSH-2.0-…` |
| 7 | Sin *port forwarding* ni X11 | `DisableForwarding yes` (o `AllowTcpForwarding no`, `X11Forwarding no`, `AllowStreamLocalForwarding no`) | `ssh -W host:puerto` → *administratively prohibited* |
| 8 | Mensaje legal antes de entrar | `Banner /etc/issue.net` | El texto aparece al conectar |
| 9 | MAC SHA2-512 y SHA2-256 | `MACs hmac-sha2-512-etm@openssh.com,hmac-sha2-256-etm@openssh.com,hmac-sha2-512,hmac-sha2-256` | `ssh -m hmac-sha1 …` → *no matching MAC* |
| 10 | Registros para el SOC | `SyslogFacility AUTH`, `LogLevel VERBOSE` | `Accepted publickey for … SHA256:…` en `auth.log` |

### Detalles que marcan la diferencia

- **`prohibit-password` no basta** para la medida 1: impide la contraseña de
  root, pero root sigue entrando con clave. El valor que lo impide del todo
  es `no`. Se administra entrando con una cuenta personal y elevando con
  `sudo`: así queda registrado **quién** hizo cada cosa.
- **Inactividad.** `ClientAliveInterval` y `ClientAliveCountMax` **no**
  cierran una sesión inactiva: solo detectan clientes que han dejado de
  responder, y un cliente conectado responde aunque nadie teclee. Para cerrar
  sesiones sin actividad sirve `ChannelTimeout session=5m` (OpenSSH 9.2 y
  posteriores) o, en la *shell*, `TMOUT=300` declarado `readonly` y exportado
  en `/etc/profile.d/`.
- **Lista blanca, no negra.** `DenyUsers` deja entrar a cualquier cuenta que
  se cree mañana; `AllowUsers` o `AllowGroups` solo a las previstas.
- **Origen.** `AllowUsers admin@10.0.0.0/24` combina usuario y red; un bloque
  `Match Address` permite reglas distintas por origen. El cortafuegos local
  añade una segunda capa. La confianza entre equipos se basa en estos
  filtros y en claves, no en `.rhosts` ni `hosts.equiv` (herencia de `rsh`):
  hay que **borrar** esos ficheros además de ignorarlos.
- **Claves privadas.** Una clave privada legible por otros equivale a una
  contraseña publicada. Revisa todas las cuentas: `find / -name 'id_*'
  -not -name '*.pub' -exec ls -l {} +`.
- **Protocolo.** La directiva `Protocol 2` ya no tiene efecto: OpenSSH solo
  implementa SSH-2 desde la 7.6. El servidor se anuncia como `SSH-2.0-…`.
- **MAC y cifrados AEAD.** Con `chacha20-poly1305` o AES-GCM la integridad la
  da el propio cifrado y no se negocia un MAC aparte; la lista `MACs` se
  aplica a los cifrados clásicos (AES-CTR). Las variantes `-etm` (*encrypt
  then MAC*) son las preferibles.
- **Registro.** `LogLevel VERBOSE` añade la **huella de la clave** usada en
  cada acceso, imprescindible para saber qué clave entró si una se filtra.
  Los registros se envían después al SIEM del SOC.
- **Revisión.** `ssh-audit` analiza los algoritmos que ofrece un servidor y
  marca los débiles.

### Ejemplo de bloque final

```text
PermitRootLogin no
PasswordAuthentication no
KbdInteractiveAuthentication no
PubkeyAuthentication yes
AllowUsers adminacme@10.0.0.10
IgnoreRhosts yes
HostbasedAuthentication no
DisableForwarding yes
ChannelTimeout session=5m
Banner /etc/issue.net
MACs hmac-sha2-512-etm@openssh.com,hmac-sha2-256-etm@openssh.com,hmac-sha2-512,hmac-sha2-256
SyslogFacility AUTH
LogLevel VERBOSE
```

Y un banner sin pistas para el atacante (ni sistema operativo, ni versiones,
ni direcciones):

```text
Sistema de información de ACME SL. Acceso restringido a personal autorizado.
Su uso obliga a cumplir la normativa interna de seguridad. La actividad queda registrada.
```
