# Problemas con el motor de laboratorios

Empieza por `sudo scripts/kata/check-environment.sh` y `sudo scripts/kata/verify-runtime.sh`: dicen qué falla.

| Síntoma | Causa y solución |
|:--|:--|
| La página dice que los laboratorios no están disponibles | `systemctl status cyberforge-lab-runner`. Si está activo, el token no coincide: repite `install-runtime.sh` |
| Igual, tras instalar el motor con la plataforma ya en marcha | `docker compose up -d --force-recreate api`: el contenedor se creó cuando el directorio del socket no existía |
| `falta /dev/kvm` | La CPU de la VM no ofrece virtualización. En Proxmox: tipo de CPU `host` y virtualización anidada |
| `rootless VMM requires group permissions 060 on /dev/kvm` | `/dev/kvm` debe ser `root:kvm 660`. Revisa las reglas de udev |
| `no caben más laboratorios` | `CYBERFORGE_LAB_MAX_ACTIVE` alcanzado |
| `quedan N MB de memoria y hacen falta M` | El equipo no tiene memoria para otra máquina. Es intencionado: añade RAM |
| `aislamiento no conforme: …` | El texto dice qué control falta. Si es AppArmor: `sudo apparmor_parser -r /etc/apparmor.d/cyberforge-qemu` |
| `imagen …: not found` | `sudo scripts/kata/load-image.sh` |
| `falta Kata Containers` | Instalación a medias: repite `install-runtime.sh` |
| `la configuración de Kata tiene 0 «…»` al instalar | La versión nueva renombró una opción de seguridad. No la quites de la lista: busca la equivalente |
| Un laboratorio falla con `Unknown device type` | El núcleo de Kata no trae ese tipo de interfaz (`dummy`, por ejemplo). Usa `bridge` o `veth` |
| Iniciar tarda más de 10 s | Virtualización anidada con poca CPU, o disco lento. Lo normal son 3 o 4 s |
| Una máquina desaparece sola | `journalctl -k | grep -i oom` y el motivo en `journalctl -u cyberforge-lab-runner` |

Ver el error completo de un arranque:

```bash
journalctl -u cyberforge-containerd --since '-5 min' | grep -iE 'error|kata'
```

**No** «arregles» nada cambiando el runtime a `runc`, quitando el perfil de AppArmor o añadiendo
anotaciones: el gestor lo rechaza, y cada una de esas cosas retira una barrera.
