## Resumen, errores frecuentes y glosario

### Resumen

- Diagnóstico **de abajo arriba**: interfaz (`ip -br a`) → vecinos
  (`ip neigh`, `arp-scan`) → rutas (`ip route`) → IP externa
  (`ping 8.8.8.8`) → nombres (`ping google.com`, `getent`) → servicio
  (`nc -zv`, `curl -I`).
- `tcpdump -i IFAZ -n` muestra el tráfico real; para ver el ajeno hace falta
  **modo promiscuo**.
- `ping` puede fallar por un cortafuegos aunque el equipo esté vivo: se
  confirma con ARP o con un puerto.
- `ss -tulpn` muestra lo que **escucha** el propio equipo; `nc -zv`, si un
  puerto **remoto** está abierto (`succeeded`), cerrado (`refused`) o
  filtrado (*timeout*).
- `getent`, `ping` y `curl` usan la resolución del sistema y **leen
  `/etc/hosts`**; `dig`, `host` y `nslookup` preguntan **solo** al DNS.
- El orden lo fija `/etc/nsswitch.conf` (`files` antes que `dns`).

### Errores frecuentes

| Error | Corrección |
|:--|:--|
| «No responde a ping, está apagado» | Comprobar con `ip neigh`, `arp-scan` o `nc -zv` |
| Comprobar una entrada de `/etc/hosts` con `dig` | Con `getent hosts` |
| Usar `ifconfig` y `netstat` | `ip` y `ss` |
| Lanzar `tcpdump` sin `-n` | Genera consultas DNS y va más lento |
| Ejecutar `ss -tulpn` sin `sudo` | No muestra los procesos |
| Resolver un error de certificado con `curl -k` | `-k` solo diagnostica; hay que arreglar el certificado |
| Escanear la red NAT buscando la diana | La diana está en `192.168.56.0/24` |
| Olvidar actualizar `127.0.1.1` al cambiar el hostname | `sudo` avisa y tarda en resolver |

### Glosario

Las definiciones están en la [biblioteca de conceptos](#/biblioteca):

[ARP](#/biblioteca/conceptos/arp) · [DNS](#/biblioteca/conceptos/dns) · [/etc/hosts](#/biblioteca/conceptos/etc-hosts) · [ICMP](#/biblioteca/conceptos/icmp) · [Modo promiscuo](#/biblioteca/conceptos/modo-promiscuo) · [Name Service Switch](#/biblioteca/conceptos/nsswitch) · [Nmap](#/biblioteca/conceptos/nmap) · [Sniffing](#/biblioteca/conceptos/sniffing) · [TTL de IP](#/biblioteca/conceptos/ttl-ip)

### Relación con otros temas

- [Modelos de red](#/asignaturas/foundations/temas/network-models): la capa
  en la que trabaja cada herramienta.
- [Laboratorio aislado y OPSEC](#/asignaturas/foundations/temas/isolated-lab-opsec):
  las comprobaciones de aislamiento antes de encender la diana.
- [Respuesta a incidentes](#/asignaturas/foundations/temas/attack-lifecycle-incident-response):
  `ss`, `ip neigh` e `ip route` forman parte del triaje.
