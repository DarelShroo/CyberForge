## Control de acceso a la red (NAC)

Hasta ahora las credenciales daban acceso a **servicios**. Un **NAC**
(*Network Access Control*) decide qué **dispositivos** y personas pueden
conectarse a una red o a un segmento, y en qué condiciones, aplicando
políticas a equipos corporativos, móviles, invitados y dispositivos propios
de los empleados (**BYOD**).

### Cómo funciona

1. **Detección**: el *switch* o el punto de acceso ve un dispositivo nuevo.
2. **Autenticación**: normalmente con **IEEE 802.1X**: el dispositivo
   (*suplicante*) presenta credenciales o un certificado por **EAP**; el
   *switch*/AP (*autenticador*) las reenvía a un servidor **RADIUS**.
   Los equipos que no saben hacer 802.1X (impresoras, cámaras) se identifican
   por su MAC (*MAB*), que es fácil de suplantar.
3. **Evaluación de postura** (*posture*): antivirus activo, parches,
   cifrado del disco…
4. **Autorización**: según el resultado, el dispositivo va a una **VLAN**
   concreta, recibe una ACL, queda en cuarentena o se rechaza.

NAC va más allá de configurar VLAN a mano: la asignación es **dinámica** y
depende de quién es, qué dispositivo usa y en qué estado está.

### Casos de uso

| Caso | Política típica |
|:--|:--|
| **IoT** | Segmento propio, solo los destinos que necesita; muchos fabricantes no integran seguridad desde el diseño |
| **BYOD** | Acceso limitado (Internet y algunas aplicaciones) hasta que cumpla la postura |
| **Visitas y terceros** | Red de invitados segregada, portal cautivo, acceso temporal |
| **OT** (redes industriales) | Separación estricta de la red corporativa y de cada zona |

En el caso de Juan (comerciales que solo deben llegar al servidor de
ficheros), NAC asignaría a los portátiles de los comerciales un segmento con
acceso **solo** a ese servidor.

Interesa a organizaciones de tamaño medio o grande con un parque que cambia
continuamente (equipos nuevos, sistemas operativos, aplicaciones).

### Soluciones

Comerciales: Cisco ISE, Aruba ClearPass, Fortinet FortiNAC, entre otras.
Libres: **PacketFence** (mantenido activamente) y **FreeNAC** (el que cita
el material; sin desarrollo activo desde hace años, solo de interés
histórico). Todas se apoyan en RADIUS y 802.1X, que verás en el apartado 6.
