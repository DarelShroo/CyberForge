## Los cinco controles obligatorios

Cada control tiene un **qué**, un **porqué** y, sobre todo, una
**comprobación**: no basta con creer que está aplicado.

### 1. Nunca conectar una diana vulnerable en modo puente

- **Por qué:** en modo puente la diana es un equipo más de la red física.
- **Cómo:** la diana tiene **un único** adaptador, en **solo-anfitrión** (o
  red interna); el resto, desactivados.
- **Comprobación:**

```bash
VBoxManage showvminfo "DC-1" --machinereadable | grep -E '^nic[0-9]='
```

```text
nic1="hostonly"
nic2="none"
nic3="none"
nic4="none"
```

Ningún adaptador puede valer `bridged`, `nat` ni `natnetwork`.

### 2. Reenvío IP desactivado en el anfitrión

- **Por qué:** si el anfitrión **reenvía** paquetes entre interfaces, se
  convierte en un router entre la red del laboratorio y la red real, y la
  diana puede llegar a salir.
- **Cómo y comprobación en Linux:**

```bash
sysctl net.ipv4.ip_forward net.ipv6.conf.all.forwarding
```

```text
net.ipv4.ip_forward = 0
net.ipv6.conf.all.forwarding = 0
```

Si vale 1, se desactiva con `sudo sysctl -w net.ipv4.ip_forward=0` y se
busca **quién** lo activa en `/etc/sysctl.conf` y `/etc/sysctl.d/`.

- **En Windows:** la **Conexión compartida a Internet** (ICS) convierte el
  equipo en router. Se comprueba que el servicio está detenido y que ninguna
  interfaz reenvía:

```powershell
Get-Service SharedAccess
Get-NetIPInterface | Where-Object Forwarding -eq 'Enabled'
```

Lo esperado: el servicio `Stopped` (y deshabilitado) y la segunda orden sin
resultados.

:::precision Docker y otros programas activan el reenvío
Con su configuración por defecto, **Docker** activa
`net.ipv4.ip_forward = 1` al arrancar, porque los contenedores en red
*bridge* lo necesitan para salir; añade reglas de cortafuegos que limitan
el reenvío, pero el control del laboratorio deja de depender solo de ese
valor. Lo mismo pueden hacer libvirt o algunas VPN. Y al revés: si se
desactiva el reenvío en un anfitrión con Docker, sus contenedores en red
*bridge* se quedan sin salida. Por eso la comprobación se hace **cada vez**,
antes de encender la diana, y no solo al montar el laboratorio.
:::

### 3. Modo promiscuo solo en los adaptadores que lo necesiten

- **Por qué:** un adaptador en promiscuo ve el tráfico de las demás
  máquinas de su red. Kali lo necesita en la red del laboratorio para
  capturar; no en NAT, y la diana no lo necesita nunca.
- **Cómo:** en Kali, «Permitir todo» **solo en el adaptador 2**
  (solo-anfitrión); «Denegar» en el resto y en la diana.

```bash
VBoxManage modifyvm "Kali" --nic-promisc1=deny --nic-promisc2=allow-all
VBoxManage showvminfo "Kali" | grep -E '^NIC [12]:'
```

En la salida, cada adaptador muestra su `Promisc Policy`: `deny` en el 1 y
`allow-all` en el 2.

### 4. Arrastrar y soltar desactivado y carpetas compartidas restringidas

- **Por qué:** son canales directos entre la VM y el anfitrión.
- **Cómo:** portapapeles y arrastrar y soltar **desactivados**; en la diana,
  **ninguna** carpeta compartida; en Kali, solo las imprescindibles y **de
  solo lectura**.

```bash
VBoxManage modifyvm "DC-1" --clipboard-mode=disabled --drag-and-drop=disabled
VBoxManage sharedfolder add "Kali" --name=herramientas --hostpath="$HOME/lab/herramientas" --readonly
VBoxManage showvminfo "DC-1" --machinereadable | grep -E '^(clipboard|draganddrop)='
```

```text
clipboard="disabled"
draganddrop="disabled"
```

### 5. Golden Snapshots antes de las pruebas

- **Por qué:** después de una prueba, la máquina ya no es de confianza; la
  forma segura de volver a un estado conocido es restaurar.
- **Cómo:** con las máquinas **apagadas** y la red verificada, se toma la
  instantánea `Base_Red_Aislada` en **Kali y en la diana**.

```bash
VBoxManage snapshot "Kali" take "Base_Red_Aislada"
VBoxManage snapshot "DC-1" take "Base_Red_Aislada"
VBoxManage snapshot "DC-1" list
```

:::ampliacion Opciones de VirtualBox 7
Los nombres de las opciones de `VBoxManage` cambiaron en VirtualBox 7
(`--clipboard-mode` en lugar de `--clipboard`, `--nic-promisc2` en lugar de
`--nicpromisc2`…). Las órdenes de esta sección se han comprobado con la
ayuda de VirtualBox 7.2. Con otra versión, `VBoxManage modifyvm --help`
muestra los nombres válidos. Todo se puede hacer también desde la interfaz
gráfica: Configuración → Red, General → Avanzado y Carpetas compartidas.
:::
