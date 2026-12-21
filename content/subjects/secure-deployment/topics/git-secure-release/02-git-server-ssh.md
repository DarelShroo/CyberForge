## Servidor Git propio por SSH

Para un equipo pequeño o un entorno aislado basta con un servidor Linux
(Ubuntu Server, Debian) con OpenSSH y Git: no hace falta ninguna plataforma.
Git habla por SSH ejecutando en el servidor `git-receive-pack` (al recibir
un *push*) o `git-upload-pack` (al clonar o hacer *fetch*).

### Montaje mínimo

```bash
# 1. Cuenta de servicio, sin contraseña utilizable
sudo adduser --system --group --home /srv/git --shell /usr/bin/git-shell git

# 2. Repositorio bare, creado COMO la cuenta git
sudo -u git git init --bare /srv/git/aceleracoin.git

# 3. Claves de los desarrolladores, limitadas
sudo -u git mkdir -m 700 /srv/git/.ssh
echo 'restrict ssh-ed25519 AAAA… laura@aceleracoin.example' | sudo -u git tee -a /srv/git/.ssh/authorized_keys
sudo chmod 600 /srv/git/.ssh/authorized_keys

# 4. Desde el equipo de Laura
git remote add origin git@servidor:/srv/git/aceleracoin.git
git push -u origin main
```

Cada pieza cierra una puerta:

| Medida | Qué impide |
|:--|:--|
| **`git-shell`** como shell de la cuenta | Abrir una terminal o ejecutar órdenes arbitrarias: solo admite `git-receive-pack`, `git-upload-pack` y `git-upload-archive` |
| Opción **`restrict`** en `authorized_keys` (OpenSSH ≥ 7.2) | Reenvío de puertos, del agente y de X11, y asignación de terminal, aunque cambie la shell |
| Solo clave pública (`PasswordAuthentication no`, global o en un `Match User git`) | Ataques de fuerza bruta contra la cuenta compartida |
| Repositorio **propiedad de `git`** | Que un *push* falle porque root creó objetos que `git` no puede escribir |
| `hooks/` y `config` propiedad de root | Que alguien con acceso de escritura al repositorio desactive los controles |

:::precision Una cuenta compartida no es lo mismo que una cuenta por persona
Con una sola cuenta `git`, el servidor sabe **qué clave** se usó pero los
hooks se ejecutan como `git` para todos. Para distinguir personas en los
hooks se añade a cada clave una opción `environment="GIT_USER=laura"` (requiere
`PermitUserEnvironment` en sshd) o `command=` con un envoltorio, o se usa una
herramienta que lo gestione (Gitolite, Gitea, GitLab). En el
[laboratorio de PPS05](#/laboratorios/pipeline-despliegue) los roles se
resolvían con cuentas y grupos Unix: es la otra opción.
:::

### Auditar las conexiones

Saber quién publicó qué empieza en SSH:

```bash
# sshd registra la huella de la clave en cada acceso («Accepted publickey … SHA256:…»);
# con LogLevel VERBOSE añade qué línea de authorized_keys coincidió
grep 'Accepted publickey for git' /var/log/auth.log     # Debian/Ubuntu con rsyslog
journalctl -u ssh --since today                          # con systemd-journald
ssh-keygen -lf /srv/git/.ssh/authorized_keys            # huella de cada clave autorizada
```

Cruzando la huella del registro con la de `authorized_keys` se sabe qué
clave entró, y con el reflog del servidor (`core.logAllRefUpdates`), qué
referencia movió y cuándo. El bastionado general de SSH (algoritmos, banner,
`AllowUsers`, cierre de sesiones inactivas) está en
[configuración de los sistemas informáticos](#/asignaturas/network-system-hardening/temas/configuracion-sistemas)
y su laboratorio.

:::laboratorio
Actividad 1 del [laboratorio](#/laboratorios/aceleracoin-secure-release): la
cuenta `git` llega con contraseña «git» y `bash`; la dejas con `git-shell`,
solo clave y `restrict`, y Laura publica su proyecto por SSH.
:::
