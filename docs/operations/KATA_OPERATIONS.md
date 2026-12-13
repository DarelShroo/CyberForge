# Operación del motor de laboratorios

Los laboratorios **no** aparecen en `docker ps`. Los gestionan dos servicios de systemd.

## Estado

```bash
systemctl status cyberforge-lab-runner cyberforge-containerd cyberforge-lab-sweep.timer
sudo scripts/kata/verify-runtime.sh        # arranca una microVM de prueba y la comprueba
pgrep -af '^/opt/kata/bin/qemu'            # una línea por laboratorio abierto
```

Listar e inspeccionar (como root; el token está en `/etc/cyberforge/runner.env`):

```bash
sudo bash -c '. /etc/cyberforge/runner.env
curl -s --unix-socket /run/cyberforge/api/runner.sock -H "Authorization: Bearer $LAB_MANAGER_TOKEN" http://r/v1/labs' | jq
```

## Registros

```bash
journalctl -u cyberforge-lab-runner -f     # altas, bajas y motivo, rechazos, huérfanos
journalctl -u cyberforge-containerd        # arranque de las microVM
```

`owner` es una clave, no una persona. Para saber de quién es:

```sql
SELECT at, actor_id, ip FROM audit_events WHERE action = 'lab.start' AND metadata->>'machine' = '<clave>';
```

## Supervisión

Conviene avisar ante:

| Señal | Significa |
|:--|:--|
| `cyberforge-lab-runner` o `cyberforge-containerd` inactivos | No hay laboratorios |
| `sin plazas` repetido | Sube `CYBERFORGE_LAB_MAX_ACTIVE` y la memoria |
| `aislamiento no conforme` | **Grave**: una máquina no cumplía lo exigido y se destruyó |
| `huérfan` en el registro | Algo murió sin limpiarse; si se repite, investiga |
| `petición sin autorización` | Alguien con acceso al socket no tiene el token |
| `apparmor="DENIED" … cyberforge-qemu` en `journalctl -k` | QEMU ha intentado algo fuera de lo previsto |

Memoria: reserva 400 MB por laboratorio abierto (medido: unos 285 MB recién arrancado; el máximo
es 640).

## Tareas habituales

| Qué | Cómo |
|:--|:--|
| Cerrar todos los laboratorios | `sudo systemctl stop cyberforge-lab-runner && sudo /opt/cyberforge/bin/lab-runner destroy-all && sudo systemctl start cyberforge-lab-runner` |
| Cambiar límites | Edita `.env` (`CYBERFORGE_LAB_*`) y repite `sudo scripts/kata/install-runtime.sh --env-file .env --start` |
| Renovar el token | Borra su línea de `.env`, `scripts/init-env.sh`, la orden anterior y `docker compose up -d` |
| Cambiar la imagen de los laboratorios | `docker compose build lab && sudo scripts/kata/load-image.sh` |
| Cambiar guiones de `content/labs` | Nada: las máquinas nuevas usan los nuevos |

Reiniciar cualquiera de los dos servicios no cierra los laboratorios abiertos.

## Actualizaciones

Las versiones y sus huellas están en `scripts/kata/versions.sh`. Para actualizar Kata, containerd o CNI:

1. Lee los avisos de seguridad de la versión nueva.
2. Cambia versión y huella, y pruébalo en la VM desechable: `scripts/kata/test-vm.sh up && scripts/kata/test-vm.sh test`.
3. En el servidor, cierra los laboratorios (ver arriba) y ejecuta
   `sudo scripts/kata/install-runtime.sh --env-file .env --start` y `sudo scripts/kata/verify-runtime.sh`.

El instalador se detiene si una opción de seguridad ha cambiado de nombre en la versión nueva.
Suscríbete a los avisos de [Kata](https://github.com/kata-containers/kata-containers/security/advisories)
y [containerd](https://github.com/containerd/containerd/security/advisories): **apt no actualiza
estos programas**. El núcleo y `erofs-utils` sí llegan con `apt upgrade`.

## Copias y recuperación

No hay nada que copiar de `/var/lib/cyberforge` ni de `/etc/cyberforge`: los laboratorios son
desechables y lo demás se regenera desde el proyecto y `.env`. Copia PostgreSQL y `.env`, como siempre.

Para reconstruir el motor desde cero: `sudo scripts/kata/uninstall-runtime.sh --yes`, y después la
instalación de [DOCKER_TO_KATA_MIGRATION](../migration/DOCKER_TO_KATA_MIGRATION.md).

## Si sospechas de un escape

1. **Corta**: `sudo systemctl stop cyberforge-lab-runner cyberforge-lab-sweep.timer`. Nadie puede
   usar ni crear máquinas, y las pruebas siguen en marcha.
2. **Conserva**, antes de destruir: `journalctl -k`, los registros de los dos servicios, la lista de
   procesos y, si puedes, una instantánea de la VM desde Proxmox con memoria.
3. Identifica al alumno con la consulta de arriba.
4. Si QEMU estaba confinado, el atacante tiene un usuario sin privilegios ni red. Aun así, da la VM
   por comprometida: reconstrúyela y renueva **todos** los secretos de `.env`.
5. Vuelve a abrir solo con una versión corregida o con los laboratorios apagados
   (la plataforma funciona sin ellos).
