Has reducido la superficie de ataque de **srv-intranet-01** manteniendo su función:

| Problema inicial | Riesgo | Medida aplicada |
|:--|:--|:--|
| Servidor HTTP en `:8080` publicando copias de seguridad | Fuga de datos sin necesidad de credenciales | Servicio detenido |
| `PermitRootLogin yes` | Fuerza bruta directa contra la cuenta más valiosa | `PermitRootLogin no` |
| Contraseñas vacías permitidas, 10 intentos, X11 | Acceso sin credenciales y ataques de diccionario | Autenticación SSH endurecida |
| Cuenta `soporte` con UID 0 | Puerta trasera con privilegios de root | Cuenta eliminada |
| Cuenta `invitado` sin contraseña | Acceso al sistema sin credenciales | Cuenta bloqueada |
| `/etc/shadow` legible por todos | Robo de hashes y cracking sin conexión | Modo 640 |

Cada medida se ha **verificado** sobre el sistema real, y SSH ha seguido disponible en todo momento.

En un servidor de producción, el siguiente paso sería documentar los cambios, sustituir la autenticación por contraseña por claves públicas, añadir un cortafuegos de host y revisar periódicamente la configuración frente a una guía de referencia.
