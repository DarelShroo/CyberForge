## Descubrir el objetivo sin presuponer su IP

DC-1 se importa en VirtualBox con una red **solo-anfitrión** (`192.168.56.0/24`). Esa red tiene un servidor DHCP que reparte direcciones de un rango (en este laboratorio, de `.101` a `.200`). Por eso **la IP de DC-1 puede cambiar** de un arranque a otro: si copias la de un compañero o la de un informe antiguo, puedes acabar escaneando otra máquina. La IP se **identifica**, no se presupone.

### Fuentes de evidencia para identificar la máquina

- **Concesiones DHCP**: el servidor DHCP de la red solo-anfitrión sabe qué MAC tiene cada IP.
- **La MAC de la VM**: VirtualBox muestra la dirección MAC de cada adaptador en la configuración de red de la máquina. Los tres primeros bytes (el OUI) de los adaptadores virtuales de VirtualBox son `08:00:27`; sirven para separar máquinas virtuales de otros equipos, pero **no distinguen una VM de otra**: para eso comparas la MAC completa.
- **Descubrimiento activo**: sondear el segmento para ver qué responde.

### Herramientas de descubrimiento

```bash
# Barrido de hosts: solo pregunta "¿estás ahí?", sin escanear puertos
nmap -sn 192.168.56.0/24

# Descubrimiento por ARP en el segmento local (muestra MAC y fabricante)
sudo arp-scan --interface=eth0 --localnet

# Alternativa interactiva
sudo netdiscover -r 192.168.56.0/24
```

`-sn` significa «sin escaneo de puertos» (*ping scan*). En una red local `nmap` usa ARP, que es fiable porque un equipo no puede ignorar una petición ARP sin desconectarse de la red. La salida típica es:

```text
Nmap scan report for 192.168.56.1
Host is up (0.00031s latency).
MAC Address: 0A:00:27:00:00:00 (Unknown)
Nmap scan report for 192.168.56.100
Host is up (0.00022s latency).
MAC Address: 08:00:27:11:22:33 (Oracle VirtualBox virtual NIC)
Nmap scan report for 192.168.56.103
Host is up (0.00040s latency).
MAC Address: 08:00:27:AA:BB:CC (Oracle VirtualBox virtual NIC)
Nmap scan report for 192.168.56.102
Host is up.
```

Hay cuatro equipos. ¿Cuál es DC-1? El razonamiento correcto no es «el que se parece a lo que leí», sino cruzar evidencias: la MAC que VirtualBox asigna al adaptador de DC-1 aparece en la salida con **una** IP; el equipo `.102` sin MAC es tu propio Kali (nmap no muestra la MAC de la máquina local); el `.1` es el anfitrión; el `.100` suele ser el servidor DHCP de VirtualBox.

:::precision Descubrir no es autorizar
Que `nmap -sn` devuelva cuatro equipos no convierte a los cuatro en objetivos. Una vez identificado DC-1 por su MAC, todo el tráfico posterior (puertos, web, fuzzing) se dirige **únicamente a esa IP**. Lanzar un escaneo contra el segmento entero o contra el anfitrión excede el alcance y, en una red real, sería un incidente.
:::

:::ampliacion Reconocimiento pasivo frente a activo
El [reconocimiento pasivo](#/biblioteca/conceptos/reconocimiento-pasivo) obtiene información sin enviar tráfico al objetivo (por ejemplo, leer las concesiones del DHCP o la tabla ARP que ya tienes). El [activo](#/biblioteca/conceptos/reconocimiento-activo) lo sondea y puede quedar en sus registros. Empieza por lo pasivo cuando exista: cuesta menos y no hace ruido.
:::

Practícalo en el laboratorio [Reconocimiento del segmento y del objetivo](#/laboratorios/boot2root-recon).
