## Gestión de credenciales

Una **credencial** es lo que presentas para obtener acceso: usuario y
contraseña, un certificado, una clave SSH, una tarjeta inteligente o un *token*.
Se usan en dos escenarios: **local** (en el propio equipo o dispositivo) y
**remoto** (consola, escritorio remoto, VPN, web). Cuantas más personas
conocen una credencial y peor protegido está el canal, mayor es la exposición.

### Problemas habituales

| Problema | Por qué es grave | Medida |
|:--|:--|:--|
| Contraseñas **embebidas** (*hardcoded*) | No se pueden cambiar y suelen publicarse en manuales o foros. Frecuentes aún en OT e IoT | Exigirlo en la compra; aislar el equipo en su segmento |
| Contraseñas **por defecto** | Cualquiera las encuentra en Internet; el olvido o la «comodidad» las deja activas | Cambiarlas antes de la puesta en marcha; inventario |
| **Más credenciales** y autenticación por la red | Si el canal no va cifrado, quien intercepta el tráfico obtiene muchas a la vez | Protocolos cifrados (TLS, SSH); SSO |
| **Compartir** contraseñas | Se pierde la **trazabilidad**: no se sabe quién hizo qué | Cuentas personales; delegación con permisos |
| Uso diario de **cuentas privilegiadas** | Un fallo o un robo tiene impacto máximo y tampoco hay trazabilidad | Cuentas separadas para administrar; `sudo`; PAM (apartado 5) |

### Características de una buena gestión

- **Descubrimiento**: inventario de qué activos necesitan credenciales y de
  cuáles existen (incluidas las de servicios y dispositivos).
- **Renovación**: cambiar las credenciales cuando hay indicios de compromiso,
  cuando alguien deja la organización o el puesto, y de forma periódica las
  que comparten sistemas o servicios.
- **Segmentación por roles**: cada credencial la conocen solo quienes operan
  ese activo.
- **Auditoría de accesos**: registros que permitan atribuir cada acción a una
  persona.
- **Acceso único (SSO)**: el usuario se autentica una vez y solo ve aquello
  para lo que tiene permiso.

> **Nota de actualización.** El material (pág. 4) presenta la **rotación
> periódica** de las contraseñas de usuario como necesaria. La guía actual del
> NIST (SP 800-63B) recomienda lo contrario para las contraseñas de personas:
> **no obligar a cambiarlas periódicamente**, sino **cuando haya indicios de
> compromiso**, y en su lugar exigir longitud, comprobarlas contra listas de
> contraseñas filtradas y usar MFA. Los cambios forzados frecuentes llevan a
> patrones previsibles (`Verano2024!` → `Otoño2024!`). La rotación sigue siendo
> buena práctica para credenciales compartidas, de servicio o privilegiadas,
> idealmente automatizada por una herramienta.

### Cómo se guardan las contraseñas

El sistema que verifica una contraseña **no necesita conocerla**: guarda un
***hash* lento con sal** (yescrypt, bcrypt, Argon2, SHA-512 *crypt*). Nunca
en claro ni con «cifrado reversible». En Linux están en `/etc/shadow`
(`$y$` = yescrypt, `$6$` = SHA-512); en el laboratorio harás lo mismo con las
cuentas de FreeRADIUS (`Crypt-Password`).

### Gestores de contraseñas

Guardan las credenciales en una base de datos **cifrada** con una
**contraseña maestra**: solo hay que recordar una. Características comunes:
multidispositivo, uso *online* (nube) u *offline* (KeePassXC, con el fichero
`.kdbx`), **generador** de contraseñas, aviso de contraseñas **débiles o
filtradas**, segundo factor para abrir la bóveda e integración con el navegador.
Hay opciones libres (KeePassXC, Bitwarden/Vaultwarden) y comerciales.

En empresa se usan además soluciones de **gestión de accesos privilegiados**
(PAM/PAS: bóveda de credenciales compartidas, rotación automática, grabación de
sesiones), como las que cita el material.
