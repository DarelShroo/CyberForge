## El túnel SSH inverso

Un [túnel SSH](#/biblioteca/conceptos/tunel-ssh-inverso) mete el tráfico de
otro puerto dentro de una conexión [SSH](#/biblioteca/conceptos/ssh) ya
cifrada y autenticada. Es un [reenvío de puertos](#/biblioteca/conceptos/reenvio-puertos).
Hay dos sentidos y conviene no confundirlos.

### `-L` frente a `-R`

| | `-L` (local) | `-R` (remoto o inverso) |
|:--|:--|:--|
| Dónde escucha el puerto nuevo | En la máquina que ejecuta `ssh` | En la máquina **remota** (el servidor SSH) |
| A dónde va el tráfico | Hacia un destino que alcanza el servidor | Hacia un destino que alcanza el cliente |
| Ejemplo | Ver desde tu PC un servicio interno de Kali | Que Kali use un servicio de tu PC |
| Forma | `-L puerto_local:destino:puerto` | `-R puerto_remoto:destino:puerto` |

Aquí el modelo está en el anfitrión y quien lo necesita es Kali, así que el
puerto debe **aparecer en Kali** y llevar el tráfico de vuelta al anfitrión:
es `-R`. Con `-L` el puerto aparecería en el anfitrión, que ya tiene el
modelo, y Kali seguiría sin verlo.

### La orden

Se ejecuta **en el anfitrión**: el cliente `ssh` abre la conexión hacia Kali.
Sirve igual en PowerShell de Windows 11 y en un terminal Linux.

```text
ssh -N -o ExitOnForwardFailure=yes -o ServerAliveInterval=30 -R 11434:127.0.0.1:11434 kali@192.168.56.102
```

| Parte | Significado |
|:--|:--|
| `ssh` | Cliente OpenSSH |
| `-N` | No ejecuta ninguna orden remota: la sesión solo sirve de túnel |
| `-o ExitOnForwardFailure=yes` | Si no puede crear el reenvío, termina con error en lugar de quedarse abierta y inútil |
| `-o ServerAliveInterval=30` | Cada 30 s envía un mensaje de «sigo aquí»; detecta una conexión caída |
| `-R 11434:127.0.0.1:11434` | Puerto en Kali : destino visto desde el anfitrión : puerto del destino |
| `kali@192.168.56.102` | Usuario de Kali y su IP en la red solo-anfitrión |

En `-R`, el primer `11434` es el puerto que se abre **en Kali**. Lo que sigue,
`127.0.0.1:11434`, se interpreta **en el anfitrión** y es donde escucha el
motor. Para LM Studio sería `-R 1234:127.0.0.1:1234`. Para cerrar el túnel,
`Ctrl+C` en esa ventana.

### Dónde escucha el extremo remoto

Si no se indica otra cosa, el extremo remoto escucha solo en `127.0.0.1`. Lo
decide `sshd` en Kali, en `/etc/ssh/sshd_config`:

| Opción | Efecto | Valor adecuado |
|:--|:--|:--|
| `AllowTcpForwarding` | `yes` permite todo reenvío; `local` y `no` impiden `-R` | `yes`, o `remote` si quieres afinar |
| `GatewayPorts` | `no` fuerza loopback; `yes` publica el puerto en todas las interfaces; `clientspecified` deja elegir al cliente | `no` |
| `PermitListen` | Lista los puertos, o `equipo:puerto`, que se pueden abrir | `localhost:11434` |

:::avanzado Un fallo silencioso: GatewayPorts yes
Con `GatewayPorts yes` el túnel funciona igual y `curl` desde Kali responde,
pero el puerto 11434 queda abierto en `192.168.56.102` y en cualquier otra
interfaz. Cualquier equipo de la red puede usar tu modelo. Nada falla, así
que solo se descubre mirando `ss`. `PermitListen` no lo arregla: limita qué se
puede pedir, no en qué interfaz se publica.
:::

:::precision `PermitListen`: `localhost` no es lo mismo que `127.0.0.1`
Cuando `-R 11434:…` no indica dirección de escucha, el cliente pide
`localhost`, y `sshd` compara ese **nombre** con la lista. Por eso
`PermitListen 127.0.0.1:11434` **rechaza** la orden de esta guía («remote port
forwarding failed for listen port 11434»). Sirven dos parejas:

- `PermitListen localhost:11434` (o solo `11434`) con `-R 11434:127.0.0.1:11434`.
- `PermitListen 127.0.0.1:11434` con `-R 127.0.0.1:11434:127.0.0.1:11434`.

Lo dice `sshd_config(5)` y se comprobó con OpenSSH 10.2p1 en loopback y otros
puertos, no en Kali. La opción `permitlisten` de `authorized_keys` funciona
igual.
:::

Tras editar `sshd_config`, comprueba la sintaxis y recarga:

```text
sudo sshd -t
sudo systemctl reload ssh
```

`sshd -t` no imprime nada si el fichero es correcto.

### Claves SSH

Con contraseña funciona, pero cada túnel exige escribirla. Una clave evita
eso y es más difícil de adivinar. En el anfitrión (PowerShell o Linux):

```text
ssh-keygen -t ed25519 -f ~/.ssh/id_kali_tunel
ssh-copy-id -i ~/.ssh/id_kali_tunel.pub kali@192.168.56.102
```

En PowerShell escribe la ruta como `$HOME\.ssh\id_kali_tunel`: `ssh-keygen` no
interpreta `~`. `ssh-copy-id` no existe en Windows; allí añade el contenido del fichero
`.pub` a `~/.ssh/authorized_keys` de Kali. Para usarla:
`ssh -i ~/.ssh/id_kali_tunel ...`. La clave **privada** (sin `.pub`) no sale
nunca del anfitrión y no se pega en informes ni capturas. Protege la clave
con una frase de paso si el equipo lo permite.

Una restricción útil en Kali, dentro de `authorized_keys`, es limitar lo que
la clave puede hacer:

```text
restrict,port-forwarding,permitlisten="localhost:11434" ssh-ed25519 AAAA...
```

(`AAAA...` es el contenido real de la clave pública.)

### Por qué no hace falta abrir puertos

- Ningún puerto entrante se abre en el anfitrión: él **inicia** la conexión.
- El firewall del anfitrión puede seguir bloqueando todo lo entrante.
- El motor sigue en loopback, así que no hay que usar `OLLAMA_HOST=0.0.0.0`.
  Ponerlo equivale a quitar la puerta: el modelo queda disponible para toda
  la red sin contraseña.

### Límites del loopback

`127.0.0.1` protege **de la red**, no de otros usuarios de la misma máquina.
En Kali, cualquier usuario o proceso local puede conectarse a
`127.0.0.1:11434` y usar tu modelo mientras el túnel esté abierto. En un
laboratorio personal es aceptable; en una máquina compartida habría que
separar usuarios o usar un socket Unix con permisos. Y recuerda que quien
controla Kali (o un proceso comprometido) obtiene acceso al motor, pero no al
resto del anfitrión: el túnel solo reenvía ese puerto.
