## Resumen, errores habituales y glosario

### Resumen

- **Seguridad informática** protege los sistemas y sus datos;
  **ciberseguridad**, todo lo que depende del ciberespacio, incluidas las
  personas; **ciberdefensa**, la seguridad nacional en el ciberespacio.
- La información está **en reposo**, **en tránsito** o **en uso**, y cada
  estado necesita su protección: cifrado de disco, TLS/SSH/VPN, aislamiento y
  control de accesos.
- **CIA**: confidencialidad (cifrado, permisos), integridad (*hash*, firma,
  control de cambios), disponibilidad (copias, alta disponibilidad,
  balanceo). **A·N·T**: autenticación, no repudio y trazabilidad. Son
  interdependientes.
- **OSI** (7 capas) se corresponde con **TCP/IP** (4 capas); cada defensa
  protege su capa: WAF en aplicación, *firewall stateful* en transporte, ACL
  y VPN en red, VLAN/802.1X/DAI en enlace.

### Errores habituales

| Error | Por qué es un error |
|:--|:--|
| «Tengo BitLocker, mis datos están protegidos» | Solo en reposo y con el equipo apagado; no protege la información en tránsito ni frente a quien tiene la sesión abierta |
| «HTTPS hace segura la web» | Cifra el tránsito; la base de datos del servidor y la propia aplicación siguen necesitando sus defensas |
| Usar un *hash* para «cifrar» una contraseña o un fichero | Un *hash* no se descifra: sirve para comprobar integridad, no para recuperar el dato |
| Pensar que la disponibilidad «es cosa de sistemas» | Un *ransomware* o un DDoS son ataques de seguridad contra la disponibilidad |
| Creer que un *firewall* tradicional frena una inyección SQL | Trabaja en capas 3-4: no ve el contenido de la petición HTTP |

### Glosario

Las definiciones de los términos del tema están en la [biblioteca de conceptos](#/biblioteca), la fuente única de la terminología del curso. Cada ficha incluye la explicación práctica, los conceptos relacionados y los temas donde se estudia:

[AES](#/biblioteca/conceptos/aes) · [BitLocker](#/biblioteca/conceptos/bitlocker) · [LUKS](#/biblioteca/conceptos/luks) · [CIA](#/biblioteca/conceptos/cia) · [DAI](#/biblioteca/conceptos/dai) · [Hash](#/biblioteca/conceptos/hash) · [SHA-256](#/biblioteca/conceptos/sha-256) · [JWT](#/biblioteca/conceptos/jwt) · [No repudio](#/biblioteca/conceptos/no-repudio) · [TLS](#/biblioteca/conceptos/tls) · [Trazabilidad](#/biblioteca/conceptos/trazabilidad) · [WireGuard](#/biblioteca/conceptos/wireguard)

### Relación con otros temas

- Mínimo privilegio, defensa en profundidad, tipos de medidas y Zero Trust:
  [arquitectura de defensas](#/asignaturas/network-system-hardening/temas/defense-architecture).
- Riesgo, copias de seguridad y resiliencia:
  [riesgo y resiliencia](#/asignaturas/network-system-hardening/temas/risk-resilience),
  con un laboratorio práctico de *hash*, permisos y restauración.
