## Segmentación de redes: routers, VLAN y subredes

> **Ampliación.** Los criterios a), b) y c) del RA4 (en el enunciado de la
> tarea) piden segmentar una red plana física y lógicamente y aplicar
> *subnetting*, pero los contenidos de la unidad no desarrollan estos temas.
> Este apartado los cubre para que puedas trabajar esos criterios.

### Por qué segmentar

En una **red plana** todos los equipos están en el mismo dominio de difusión:
un equipo comprometido llega a todos los demás (movimiento lateral), el
tráfico de difusión crece y no hay un punto donde filtrar. **Segmentar**
divide la red en zonas según su función y su nivel de confianza, y obliga a
que el tráfico entre zonas pase por un **router o cortafuegos** que aplica
reglas: es la base de la **defensa en profundidad** y de Zero Trust (BRS01).

Zonas típicas: usuarios, servidores internos, **DMZ** (servicios publicados
en Internet), administración/gestión, invitados, IoT/OT y VoIP.

### Segmentación física (criterio a)

Redes separadas con su propio cableado y *switches*, unidas por un
**router/cortafuegos** con una interfaz en cada segmento. Es la separación
más fuerte (útil para OT o la red de gestión), pero cara y poco flexible.

### Segmentación lógica: VLAN (criterio b)

Una **VLAN** (IEEE **802.1Q**) divide un *switch* físico en varios *switches*
lógicos: cada puerto pertenece a una VLAN y los equipos de VLAN distintas no
se ven en capa 2.

- **Puerto de acceso** (*untagged*): pertenece a una sola VLAN (un PC, una
  impresora).
- **Puerto troncal** (*trunk*, *tagged*): transporta varias VLAN marcando las
  tramas con su identificador (VLAN ID 1-4094); une *switches* o lleva las VLAN
  al router.
- El tráfico **entre** VLAN pasa por un router o un *switch* de capa 3
  (*router-on-a-stick* con subinterfaces), donde se filtra.

Buenas prácticas: no usar la **VLAN 1** para datos, cambiar la **VLAN nativa**
de los troncales y no asignarla a usuarios (evita el *VLAN hopping* por doble
etiqueta), desactivar la negociación automática de troncales (DTP) y apagar los
puertos sin uso.

### Subredes (criterio c)

Cada VLAN lleva su **subred IP**. Dividir una red con una máscara más larga
(*subnetting*) crea subredes más pequeñas **respetando el direccionamiento
existente**:

| Prefijo | Máscara | Direcciones | Equipos útiles |
|:--|:--|--:|--:|
| /24 | 255.255.255.0 | 256 | 254 |
| /25 | 255.255.255.128 | 128 | 126 |
| /26 | 255.255.255.192 | 64 | 62 |
| /27 | 255.255.255.224 | 32 | 30 |
| /28 | 255.255.255.240 | 16 | 14 |

Útiles = 2^(32 − prefijo) − 2 (red y difusión). Ejemplo: `192.168.10.0/24`
dividida en cuatro /26:

| Subred | Rango útil | Difusión | Uso |
|:--|:--|:--|:--|
| 192.168.10.0/26 | .1 – .62 | .63 | Usuarios (los equipos actuales, en .1-.62, no cambian) |
| 192.168.10.64/26 | .65 – .126 | .127 | Servidores |
| 192.168.10.128/26 | .129 – .190 | .191 | Invitados |
| 192.168.10.192/26 | .193 – .254 | .255 | Gestión |

En Linux puedes comprobarlo con `ipcalc` o con Python:
`python3 -c "import ipaddress; print(list(ipaddress.ip_network('192.168.10.0/24').subnets(new_prefix=26)))"`.
