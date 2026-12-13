## El cortafuegos de la sonda: iptables

En la tarea, la máquina IDS tiene **dos interfaces**: una hacia la red
externa (en puente) y otra como **puerta de enlace de la DMZ**. Para que la
DMZ llegue al exterior hacen falta **reenvío** y **NAT**, con iptables
(proyecto Netfilter) o con su sucesor, **nftables**.

### Elementos

| Elemento | Valores |
|---|---|
| **Tablas** | `filter` (filtrar), `nat` (traducir direcciones), `mangle` (marcar y modificar), `raw`, `security` |
| **Cadenas** | `INPUT` (al propio equipo), `OUTPUT` (del equipo), `FORWARD` (lo que lo **atraviesa**), `PREROUTING` y `POSTROUTING` (antes y después de enrutar) |
| **Objetivos** | `ACCEPT`, `DROP`, `REJECT`; en NAT `SNAT`, `MASQUERADE`, `DNAT`, `REDIRECT` |

Sintaxis: `iptables [-t tabla] -A|-I|-D CADENA [condiciones] -j OBJETIVO`.

### La sonda como puerta de enlace

```
# 1. Reenvío entre interfaces (permanente en /etc/sysctl.conf)
net.ipv4.ip_forward=1                       # y aplicar: sysctl -p
# 2. Política restrictiva y lo imprescindible
iptables -P FORWARD DROP
iptables -A FORWARD -m state --state ESTABLISHED,RELATED -j ACCEPT
iptables -A FORWARD -i eth1 -o eth0 -j ACCEPT                         # DMZ → exterior
iptables -A FORWARD -i eth0 -o eth1 -d 172.16.10.10 -p tcp -m multiport --dports 22,80 -j ACCEPT
# 3. Salida de la DMZ con la IP de la sonda
iptables -t nat -A POSTROUTING -o eth0 -s 172.16.10.0/24 -j MASQUERADE
# 4. Publicar un servicio interno (DNAT)
iptables -t nat -A PREROUTING -i eth0 -p tcp --dport 80 -j DNAT --to-destination 172.16.10.10:80
```

### Que sobreviva al reinicio

Las reglas de iptables viven en memoria. Para conservarlas:
- **guardar**: `iptables-save > /etc/iptables/rules.v4`, con la
  redirección `>`;
- **restaurar**: `iptables-restore < /etc/iptables/rules.v4`;
- **automatizarlo**: el paquete `iptables-persistent`
  (`netfilter-persistent`) restaura al arrancar. Alternativas: un servicio
  propio o un script en cron.

En Debian 12 la orden `iptables` es una capa de compatibilidad sobre
**nftables** (`iptables-nft`): `nft list ruleset` muestra lo mismo.

### Cortafuegos e IDS se complementan

| | Cortafuegos | IDS | IPS |
|---|---|---|---|
| Decide por | Direcciones, puertos, estado | Contenido y patrones de ataque | Contenido y patrones |
| Acción | Permite o bloquea | Avisa | Bloquea |

Un cortafuegos deja pasar el HTTP al servidor web aunque lleve un ataque.
El IDS mira **qué** lleva ese HTTP.
