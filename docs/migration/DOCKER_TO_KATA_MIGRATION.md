# De Docker a Kata Containers

Qué cambió, cómo desplegarlo y cómo volver atrás. La plataforma sigue en Docker; **solo cambia quién
ejecuta los laboratorios**. No hay migraciones de base de datos: cuentas, progreso, puntuaciones y
auditoría no se tocan.

## Qué cambió

| Antes | Ahora |
|:--|:--|
| `lab-manager` (contenedor con `docker.sock`) | `lab-runner` (servicio de systemd, en Go) |
| Contenedor `runc`, núcleo compartido | MicroVM con Kata y QEMU, núcleo propio |
| Una red de Docker por alumno, con la API dentro | Dos espacios de red por alumno, sin conexión con el equipo ni con la API |
| La API habla con el agente por la red | La API solo habla con `lab-runner`, por un socket Unix |
| Cuota de disco por sondeo cada 5 s | Disco de tamaño fijo |
| `docker compose down` destruía los laboratorios | Siguen abiertos: no dependen de la plataforma |
| `CYBERFORGE_LAB_RUNTIME`, `CYBERFORGE_LAB_DISK_MB` | Desaparecen: no se puede elegir otro motor |

## Requisitos del equipo

- Debian 13 x86_64, systemd, cgroup v2 y AppArmor.
- **`/dev/kvm`**. En una VM, virtualización anidada.
- Memoria: lo que use la plataforma más 400 MB por laboratorio a la vez; 12 GB para ocho con holgura.
- 5 GB de disco libres en `/var/lib` y `/opt`, más 1 GB por laboratorio a la vez.
- Paquetes: `erofs-utils nftables zstd curl iproute2 apparmor python3`.

`sudo scripts/kata/check-environment.sh` lo comprueba sin cambiar nada.

### En Proxmox

La VM pública ya cumple (12-12-2026): CPU `host`, `discard` en el disco y 6 GB de memoria, con
`CYBERFORGE_LAB_MAX_ACTIVE=3`. **No subas su memoria**: el nodo solo tiene 11,3 GB y otra VM usa 6.
En otro nodo, con la VM apagada y tras una copia:

```bash
cat /sys/module/kvm_{intel,amd}/parameters/nested 2>/dev/null    # debe decir Y o 1
qm set <id> --cpu host      # y la memoria que el nodo tenga libre de verdad
```

Si dice `N`: `options kvm-intel nested=1` (o `kvm-amd`) en `/etc/modprobe.d/kvm.conf` y reiniciar el nodo.
Con CPU `host` la VM deja de poder migrarse en caliente a un nodo con otro procesador. Comprueba antes
que el nodo tiene esa memoria libre y que `pve/data` tiene espacio.

## Desplegar

En el homelab basta con `scripts/deploy-homelab.sh`: si el motor falta o ha cambiado, lo instala, carga
la imagen y lo verifica antes de tocar la plataforma. Lo que sigue es lo mismo, paso a paso, para
otro equipo o si `sudo` pide contraseña.

El orden importa: el motor se instala y se verifica **antes** de tocar la plataforma, que mientras
tanto sigue funcionando con Docker.

**1. Copia** en la VM: `scripts/backup.sh`, y una instantánea desde Proxmox.

**2. Motor.** Desde tu equipo, sin construir nada en la VM:

```bash
docker build -o lab-runner/dist lab-runner
docker build -t cyberforge-lab:latest lab-env
rsync -a --delete --include /lab-runner/dist/ --exclude .git --exclude node_modules/ --exclude dist/ \
  --exclude .env --exclude '.env.*' --exclude /.cache/ --exclude /.backup/ ./ homelab-debian:CyberForge-motor/
```

En la VM:

```bash
cd ~/CyberForge-motor
sudo apt install --no-install-recommends erofs-utils nftables zstd
sudo scripts/kata/check-environment.sh
sudo scripts/kata/install-runtime.sh --env-file ~/CyberForge/.env --start
```

**3. Imagen de los laboratorios**, desde tu equipo, y verificación en la VM:

```bash
docker save cyberforge-lab:latest | ssh homelab-debian 'cat > /tmp/lab.tar'
ssh -t homelab-debian 'cd CyberForge-motor && sudo scripts/kata/load-image.sh - < /tmp/lab.tar; rm /tmp/lab.tar; sudo scripts/kata/verify-runtime.sh'
```

`verify-runtime.sh` arranca una microVM y la comprueba. **Si no termina en «Verificado», no sigas.**

**4. Plataforma**: `scripts/deploy-homelab.sh`. Se niega a continuar sin `/dev/kvm`,
hace otra copia, actualiza y retira el contenedor `lab-manager`. Los laboratorios
abiertos en ese momento se pierden; el progreso, no.

**5. Deja el motor apuntando al proyecto definitivo** y borra la carpeta provisional:

```bash
ssh -t homelab-debian 'cd CyberForge && sudo scripts/kata/install-runtime.sh --env-file .env --start && rm -rf ~/CyberForge-motor'
```

**6. Comprueba** en el navegador: inicia un laboratorio, ejecuta una orden y reinícialo.

Queda una red vacía de la versión anterior; puedes quitarla con `docker network rm cyberforge_ctl`.

Los siguientes despliegues son solo el paso 4.

## Volver atrás

La versión con Docker es el commit `0939eb9`. La base de datos sirve para las dos.

```bash
git worktree add ../CyberForge-docker 0939eb9
cd ../CyberForge-docker && scripts/deploy-homelab.sh
```

Recrea `lab-manager` y la API antigua. El `.env` sirve tal cual. El motor de Kata puede quedarse: no
interfiere. Para quitarlo: `sudo scripts/kata/uninstall-runtime.sh --yes`.

Volver atrás **devuelve los laboratorios al núcleo del equipo**, con los riesgos que eso tenía.
Si solo fallan los laboratorios, es preferible dejarlos parados
(`sudo systemctl stop cyberforge-lab-runner`): la plataforma sigue y lo indica.

## Instancia de desarrollo

Al reconstruir la pila en un equipo sin el motor, todo funciona salvo los laboratorios.
`scripts/kata/test-vm.sh up && scripts/kata/test-vm.sh test` los prueba en una VM desechable sin
instalar nada en tu equipo.
