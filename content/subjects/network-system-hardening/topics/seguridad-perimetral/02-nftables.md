## Cortafuegos de host con nftables

> **Ampliación.** Los contenidos no explican cómo se configura un cortafuegos
> concreto. Este apartado presenta **nftables**, el cortafuegos del núcleo
> Linux (sustituto de iptables), que usarás en el laboratorio para aplicar a
> un servidor de la DMZ lo que la unidad describe: reglas por origen,
> destino, protocolo y puerto, inspección con estado, filtrado de salida,
> IOC y denegación por defecto.

### Tablas, cadenas y reglas

- Una **tabla** agrupa cadenas y conjuntos de una **familia**: `ip` (IPv4),
  `ip6`, **`inet`** (IPv4 e IPv6 a la vez), `arp`, `bridge`, `netdev`.
- Una **cadena base** se engancha a un punto del recorrido del paquete
  (***hook***): `input` (dirigido al propio equipo), `output` (generado por
  él), `forward` (lo atraviesa, si hace de router), `prerouting`,
  `postrouting`. Tiene un **tipo** (`filter`, `nat`, `route`), una
  **prioridad** (menor = antes) y una **política** (`accept` o `drop`) que se
  aplica cuando ninguna regla decide.
- Las **reglas** se evalúan **en orden**; la primera con veredicto final
  (`accept`, `drop`, `reject`) termina. `jump`/`goto` saltan a otra cadena;
  `counter` y `log` no deciden nada.

```
nft add table inet filtro
nft add chain inet filtro entrada '{ type filter hook input priority filter; policy accept; }'
nft add rule inet filtro entrada tcp dport 22 ip saddr 10.20.99.0/24 accept
nft -a list ruleset          # todo, con el número (handle) de cada regla
```

`nft add rule` añade **al final**; `nft insert rule` al **principio** (o
antes de `position <handle>`); `nft delete rule inet filtro entrada handle 7`
borra una.

### Estado de la conexión

```
ct state invalid drop
ct state established,related accept
```

**established**: paquetes de una conexión ya aceptada (las respuestas);
**related**: conexiones o errores ICMP asociados a otra; **invalid**: no
encajan en ninguna conexión conocida. Con estas dos reglas al principio solo
hay que permitir el **inicio** de los flujos autorizados.

### Conjuntos

Un **conjunto** con nombre agrupa direcciones o puertos y se actualiza sin
tocar las reglas; con `flags interval` admite redes y rangos:

```
nft add set inet filtro iocs '{ type ipv4_addr; flags interval; }'
nft add element inet filtro iocs '{ 198.51.100.7, 192.0.2.64/28 }'
nft insert rule inet filtro entrada ip saddr @iocs drop
```

Los conjuntos **anónimos** van entre llaves en la propia regla:
`tcp dport { 80, 443 } accept`. Para un mismo destino con TCP y UDP:
`ip daddr 10.20.0.53 meta l4proto { tcp, udp } th dport 53 accept`.

### Denegación por defecto sin quedarse fuera

1. Primero las reglas que mantienen tu acceso (estado, `lo`, administración).
2. Después los servicios.
3. Al final la política: `nft add chain inet filtro entrada '{ policy drop; }'`.

Los equipos de red ofrecen ***commit confirmed***: si el cambio no se confirma
en unos minutos, se deshace solo. En el laboratorio, la plataforma hace lo
mismo: si una regla le corta el acceso, el cortafuegos vuelve al estado
anterior en unos 20 segundos.

### Persistencia

El ruleset vive en memoria y se pierde al reiniciar. En Debian, el servicio
`nftables` carga **`/etc/nftables.conf`** al arrancar
(`systemctl enable nftables`). Para generarlo a partir del ruleset activo:

```
{ echo '#!/usr/sbin/nft -f'
  echo 'table inet filtro'          # crea la tabla si no existe…
  echo 'delete table inet filtro'   # …y la borra: se puede aplicar dos veces
  nft list table inet filtro; } > /etc/nftables.conf
nft -c -f /etc/nftables.conf        # valida sin aplicar
```

iptables sigue existiendo como capa de compatibilidad (`iptables-nft`), pero
mezclar las dos herramientas sobre las mismas cadenas es fuente de errores:
elige una.
