## Antes de encender una diana

### Lista de comprobación

Antes de encender **cada vez** una máquina vulnerable:

| # | Comprobación | Cómo | Resultado esperado |
|:--|:--|:--|:--|
| 1 | La diana tiene un único adaptador, en solo-anfitrión o red interna | `VBoxManage showvminfo DIANA --machinereadable \| grep '^nic'` | `nic1="hostonly"`, el resto `none` |
| 2 | El anfitrión no reenvía | `sysctl net.ipv4.ip_forward` (Linux) · `Get-Service SharedAccess` (Windows) | `0` · `Stopped` |
| 3 | Promiscuo solo en el adaptador 2 de Kali | `VBoxManage showvminfo Kali \| grep '^NIC'` | `allow-all` solo en el NIC 2 |
| 4 | Sin portapapeles, arrastrar y soltar ni carpetas en la diana | `VBoxManage showvminfo DIANA --machinereadable` | `disabled` y sin `SharedFolder…` |
| 5 | Existe la Golden Snapshot | `VBoxManage snapshot DIANA list` | `Base_Red_Aislada` |
| 6 | Kali tiene una sola ruta por defecto, por NAT | `ip route show` en Kali | `default via 10.0.2.2 dev eth0` |

### Automatizarla

Repetir a mano seis comprobaciones invita a saltárselas. Este script
**solo lee** la configuración (no cambia nada) y termina con código 0 si
todo está bien y 1 si algo falla. Está pensado para un anfitrión Linux:

```bash
#!/usr/bin/env bash
# Comprueba, sin modificar nada, que una VM diana está aislada antes de encenderla.
# Uso: ./comprobar-diana.sh NOMBRE_VM [INSTANTANEA]
set -euo pipefail
vm="${1:?uso: $0 NOMBRE_VM [INSTANTANEA]}"
snap="${2:-Base_Red_Aislada}"
info=$(VBoxManage showvminfo "$vm" --machinereadable 2>/dev/null) \
  || { echo "No se encuentra la VM «$vm»" >&2; exit 2; }
fallos=0
ok()    { printf '  [OK]    %s\n' "$1"; }
mal()   { printf '  [FALLO] %s\n' "$1"; fallos=$((fallos + 1)); }
valor() { printf '%s\n' "$info" | sed -n "s/^$1=\"\(.*\)\"\$/\1/p"; }

echo "Comprobaciones de «$vm»:"
activos=0
for n in 1 2 3 4 5 6 7 8; do
  modo=$(valor "nic$n")
  case "$modo" in
    none|"") ;;
    hostonly|intnet) activos=$((activos + 1)); ok "adaptador $n en modo $modo" ;;
    *) activos=$((activos + 1)); mal "adaptador $n en modo $modo: una diana solo admite hostonly o intnet" ;;
  esac
done
if [ "$activos" -eq 1 ]; then ok "un único adaptador activo"; else mal "$activos adaptadores activos (se espera 1)"; fi

if [ "$(valor clipboard)" = disabled ]; then ok "portapapeles desactivado"; else mal "portapapeles: $(valor clipboard)"; fi
if [ "$(valor draganddrop)" = disabled ]; then ok "arrastrar y soltar desactivado"; else mal "arrastrar y soltar: $(valor draganddrop)"; fi
if printf '%s\n' "$info" | grep -q '^SharedFolderName'; then mal "tiene carpetas compartidas"; else ok "sin carpetas compartidas"; fi
if [ "$(valor usb)$(valor ehci)$(valor xhci)" = offoffoff ]; then ok "controladores USB desactivados"; else mal "hay un controlador USB activo"; fi

if [ "$(cat /proc/sys/net/ipv4/ip_forward)" = 0 ]; then ok "reenvío IPv4 del anfitrión desactivado"; else mal "reenvío IPv4 del anfitrión ACTIVADO"; fi
if [ "$(cat /proc/sys/net/ipv6/conf/all/forwarding)" = 0 ]; then ok "reenvío IPv6 del anfitrión desactivado"; else mal "reenvío IPv6 del anfitrión ACTIVADO"; fi

if VBoxManage snapshot "$vm" list --machinereadable 2>/dev/null | grep -q "^SnapshotName[-0-9]*=\"$snap\"\$"; then
  ok "existe la instantánea «$snap»"
else
  mal "no existe la instantánea «$snap»"
fi

if [ "$fallos" -eq 0 ]; then echo "Resultado: se puede encender."; else echo "Resultado: $fallos comprobaciones fallidas. NO la enciendas."; fi
[ "$fallos" -eq 0 ]
```

```text
$ ./comprobar-diana.sh DC-1
Comprobaciones de «DC-1»:
  [OK]    adaptador 1 en modo hostonly
  [OK]    un único adaptador activo
  [OK]    portapapeles desactivado
  [OK]    arrastrar y soltar desactivado
  [OK]    sin carpetas compartidas
  [FALLO] hay un controlador USB activo
  [OK]    reenvío IPv4 del anfitrión desactivado
  [OK]    reenvío IPv6 del anfitrión desactivado
  [OK]    existe la instantánea «Base_Red_Aislada»
Resultado: 1 comprobaciones fallidas. NO la enciendas.
```

En este ejemplo, la diana tiene el controlador USB activo: se desactiva con
`VBoxManage modifyvm "DC-1" --usb-ohci=off --usb-ehci=off --usb-xhci=off` y
se vuelve a ejecutar el script.

### Comprobar el confinamiento desde dentro

La configuración de VirtualBox dice cómo **debería** estar la diana. La
prueba definitiva es mirar desde **dentro**, con la diana encendida y
desde su consola:

```bash
ip -brief address show        # una sola interfaz, en 192.168.56.0/24
ip route show                 # sin línea default
ping -c 2 -W 2 8.8.8.8        # debe FALLAR: Network is unreachable o 100 % de pérdida
```

Y desde Kali, que sí debe llegar a la diana y a Internet:

```bash
ping -c 3 diana.lab.local
curl -sI https://www.kernel.org | head -n 3
```

Afirmar que la diana está confinada solo porque así se configuró en
VirtualBox, sin haberlo comprobado desde la propia diana, es una
conclusión incompleta: en el informe hay que distinguir lo que se ha
**configurado** de lo que se ha **verificado**.
