## Resumen, errores frecuentes y glosario

### Resumen

- IPv4: **32 bits** en cuatro octetos. La **máscara** separa red y host; el
  prefijo **CIDR** cuenta los bits de red.
- Privadas (RFC 1918): `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`.
  Especiales: `127.0.0.0/8` (*loopback*), `169.254.0.0/16` (APIPA: sin
  DHCP), `100.64.0.0/10` (CGNAT), `224.0.0.0/4` (multidifusión).
- IPv6: **128 bits** en ocho grupos hexadecimales; se quitan ceros a la
  izquierda y se usa `::` **una vez**. `::1` (*loopback*), `fe80::/10`
  (enlace local), `fc00::/7` (ULA). Sin difusión.
- Red = host a 0; difusión = host a 1; útiles = **2^h − 2**. `/24` → 254;
  `/30` → 2; `/32` → un equipo.
- **VLSM**: de mayor a menor, la menor potencia de dos que quepa, empezar en
  un múltiplo del bloque y sin solapes.

### Errores frecuentes

| Error | Corrección |
|:--|:--|
| Asignar la dirección de red o la de difusión a un equipo | Son las dos que no se asignan |
| Calcular 2^h en lugar de 2^h − 2 | Se restan red y difusión |
| Escribir `::` dos veces en una IPv6 | Solo una vez por dirección |
| Pensar que `169.254.x.x` es una IP válida de la red | Es APIPA: el equipo no obtuvo DHCP |
| Asignar en VLSM primero las redes pequeñas | Se ordena de mayor a menor |
| Empezar una subred en una dirección no alineada (p. ej. un `/26` en `.40`) | Debe empezar en un múltiplo de 64 |
| Usar `172.32.x.x` como privada | El bloque privado es `172.16.0.0` – `172.31.255.255` |

### Glosario

Las definiciones están en la [biblioteca de conceptos](#/biblioteca):

[APIPA](#/biblioteca/conceptos/apipa) · [CGNAT](#/biblioteca/conceptos/cgnat) · [CIDR](#/biblioteca/conceptos/cidr) · [Dirección de difusión](#/biblioteca/conceptos/direccion-difusion) · [Direcciones privadas](#/biblioteca/conceptos/direcciones-privadas) · [Internet Protocol](#/biblioteca/conceptos/ip) · [Loopback](#/biblioteca/conceptos/loopback) · [Máscara de red](#/biblioteca/conceptos/mascara-red) · [Subnetting](#/biblioteca/conceptos/subnetting) · [ULA y enlace local IPv6](#/biblioteca/conceptos/direcciones-ipv6) · [VLSM](#/biblioteca/conceptos/vlsm)

### Relación con otros temas

- [Redes informáticas](#/asignaturas/foundations/temas/computer-networks):
  las subredes de VirtualBox.
- [Diagnóstico de red](#/asignaturas/foundations/temas/network-diagnostics):
  `ip -brief address show` muestra cada dirección con su prefijo.
- [Arquitectura de defensa](#/asignaturas/foundations/temas/defense-architecture):
  la segmentación se diseña con estas subredes.
