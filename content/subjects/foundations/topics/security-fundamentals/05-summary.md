## Resumen, errores frecuentes y glosario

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
- Un mismo dato se protege **en los tres estados**: la protección total es la
  del estado peor protegido.
- Cada principio tiene sus amenazas y salvaguardas típicas; la tabla
  comparativa de CIA+ANT sirve de chuleta.
- Las capas OSI y TCP/IP, con los ataques y defensas de cada una, se estudian
  en el tema [modelos OSI y TCP/IP](#/asignaturas/foundations/temas/network-models).

### Errores frecuentes

| Error | Por qué es un error |
|:--|:--|
| «Tengo BitLocker, mis datos están protegidos» | Solo en reposo y con el equipo apagado; no protege la información en tránsito ni frente a quien tiene la sesión abierta |
| «HTTPS hace segura la web» | Cifra el tránsito; la base de datos del servidor y la propia aplicación siguen necesitando sus defensas |
| Usar un *hash* para «cifrar» una contraseña o un fichero | Un *hash* no se descifra: sirve para comprobar integridad, no para recuperar el dato |
| Pensar que la disponibilidad «es cosa de sistemas» | Un *ransomware* o un DDoS son ataques de seguridad contra la disponibilidad |
| Creer que un *firewall* tradicional frena una inyección SQL | Trabaja en capas 3-4: no ve el contenido de la petición HTTP |
| Confundir autenticación con autorización | Autenticar es comprobar quién eres; autorizar, decidir qué puedes hacer |
| Pensar que la firma digital oculta el documento | Firmar no cifra: el documento firmado se puede leer; la firma prueba integridad, autenticidad y no repudio |
| Compartir la cuenta «admin» «porque es más cómodo» | Rompe la trazabilidad y el no repudio: nadie puede demostrar quién hizo qué |

### Glosario

Las definiciones de los términos del tema están en la [biblioteca de conceptos](#/biblioteca), la fuente única de la terminología del curso. Cada ficha incluye la explicación práctica, los conceptos relacionados y los temas donde se estudia:

[AES](#/biblioteca/conceptos/aes) · [BitLocker](#/biblioteca/conceptos/bitlocker) · [LUKS](#/biblioteca/conceptos/luks) · [CIA](#/biblioteca/conceptos/cia) · [DAI](#/biblioteca/conceptos/dai) · [Hash](#/biblioteca/conceptos/hash) · [SHA-256](#/biblioteca/conceptos/sha-256) · [JWT](#/biblioteca/conceptos/jwt) · [No repudio](#/biblioteca/conceptos/no-repudio) · [TLS](#/biblioteca/conceptos/tls) · [Trazabilidad](#/biblioteca/conceptos/trazabilidad) · [WireGuard](#/biblioteca/conceptos/wireguard)

### Relación con otros temas

- Mínimo privilegio, defensa en profundidad, tipos de medidas y Zero Trust:
  [arquitectura de defensas](#/asignaturas/foundations/temas/defense-architecture).
- Riesgo, copias de seguridad y resiliencia:
  [riesgo y resiliencia](#/asignaturas/foundations/temas/risk-resilience),
  con un laboratorio práctico de *hash*, permisos y restauración.
