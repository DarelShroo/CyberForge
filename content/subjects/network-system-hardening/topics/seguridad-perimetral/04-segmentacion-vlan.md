## Segmentación, subnetting y VLAN

### Por qué segmentar

Desde el punto de vista de la seguridad, segmentar permite:

- proteger los activos según su importancia y decidir quién llega a qué;
- aplicar **defensa en profundidad**;
- separar los flujos y dar la máxima protección a los críticos;
- **contener** la propagación de una infección;
- **ver** lo que ocurre, gracias a los registros de los dispositivos que
  separan los segmentos.

El beneficio principal es el **control de flujos**: preventivo (reglas) y
reactivo (monitorización). Separar por departamentos o contar equipos puede
ser útil, pero no es el objetivo de seguridad.

Se segmenta en **capa 2** con **VLAN** (*switches*) y en **capa 3** con
**redes y subredes** (*routers* y cortafuegos).

**Redes industriales (OT).** Al unir la red de fábrica con la corporativa
(IT), no debe haber accesos directos a la OT: se entra primero en la IT y
cada salto pasa por un dispositivo de protección perimetral, solo para los
usuarios autorizados. El modelo de referencia es **IEC 62443**, con zonas y
conductos basados en el modelo **Purdue** (niveles desde la planta hasta la
red corporativa, con una DMZ industrial entre IT y OT).

### Subnetting y seguridad

Una dirección IPv4 tiene cuatro octetos (0-255) y se divide en **red** y
**equipo**. Dos equipos de una misma red no pueden tener la misma IP: la IP
identifica y permite controlar a cada dispositivo. Dividir en subredes
(cálculo en BRS05) permite:

- separar usuarios y servicios;
- poner controles en el paso de una red a otra;
- controlar las conexiones de los usuarios administradores;
- gestionar la configuración de forma más eficiente.

Un enlace entre solo dos equipos (p. ej. una interconexión con otro
organismo) se hace con una subred de dos direcciones útiles (**/30**, o
**/31** en enlaces punto a punto) para que nadie más pueda unirse y hacer de
intermediario (*man in the middle*).

**Protocolos que hay que conocer y sus ataques:**

| Protocolo | Ataque típico | Contramedida |
|:--|:--|:--|
| ARP | *ARP spoofing / poisoning*: suplantar la MAC del router para interceptar | *Dynamic ARP Inspection* (DAI), entradas estáticas en equipos críticos |
| ICMP | Reconocimiento (*ping sweep*), *redirect*, *smurf* | Filtrar *echo* desde fuera, ignorar *redirects* |
| TCP | *SYN flood*, escaneo de puertos, secuestro de sesión | *SYN cookies*, límites, cortafuegos con estado |
| DHCP | Servidor DHCP falso, agotamiento del ámbito (*starvation*) | *DHCP snooping*, *port security* |

> **Corrección del modelo de examen.** «ARP *snooping*» no es un ataque: el
> ataque es el ***ARP spoofing*** (envenenamiento ARP); *DHCP snooping* y la
> inspección ARP dinámica son precisamente las defensas del *switch*.

**Segmentación activa**: defensa que aplica automáticamente las primeras
medidas ante un incidente (aislar una zona, reducir la superficie de ataque).

**Dispositivos que segmentan** (y que hay que bastionar):

- ***Switch***: une equipos de una red y envía cada trama solo al puerto de
  destino, dentro de un **dominio de difusión**.
- ***Router***: conecta redes y encamina el tráfico entre ellas.
- **Cortafuegos**: decide qué comunicaciones pasan de una capa a otra; puede
  también encaminar y segmentar.

### VLAN

Una **VLAN** divide virtualmente una red física: los equipos de VLAN
distintas no se ven en capa 2, pero comparten los servicios de la red
(Internet, monitorización…) a través de las reglas del equipo que las une.
Separar el tráfico de **administración** en su propia VLAN es una buena
práctica básica. Crear VLAN **no** evita instalar cortafuegos ni administrar
partes de la red: el número de VLAN depende de las necesidades, no de una cifra.

**Bastionado del *switch***. Un *switch* sí necesita configuración segura,
aunque trabaje en capa 2:

- Desactivar los protocolos que no se usen y que, por defecto, envían
  mensajes por la **VLAN 1**: **STP** (protegerlo con *BPDU guard* donde no
  se use), **GVRP**, **LLDP**/CDP y **DTP** (negociación de troncales).
- **Apagar los puertos sin uso** o llevarlos a una VLAN de «puertos sin uso».
- **Seguridad de puerto** asociada a la MAC (*port security*).
- **Reglas de control de acceso** entre VLAN.
- *Firmware* actualizado y contraseñas almacenadas con cifrado o *hash*
  robusto. Referencia: guía CCN-STIC de bastionado de *switches* HPE.

**VLAN *hopping*** (salto de VLAN): acceder a una VLAN distinta de la del
propio puerto. Dos variantes:

- ***Switch spoofing***: el atacante negocia con **DTP** un troncal con el
  *switch* y recibe todas las VLAN. Defensa: puertos de acceso fijos
  (`switchport mode access`) y DTP desactivado.
- **Doble etiqueta**: si el puerto del atacante está en la **VLAN nativa**
  del troncal (por defecto la VLAN 1), una trama con dos etiquetas 802.1Q
  llega a otra VLAN. Defensa: no usar la VLAN 1, cambiar la VLAN nativa a una
  sin usuarios y etiquetarla.

> **Errata del material (pág. 34).** Aparece como «VLAN *hoping*»; el término
> es ***VLAN hopping***.
