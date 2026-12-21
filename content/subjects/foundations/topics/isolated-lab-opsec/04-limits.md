## Límites y aislamiento adicional

### NAT + solo-anfitrión no es una protección absoluta

La arquitectura de la práctica 5 es adecuada para dianas vulnerables
**pasivas**: máquinas que esperan a ser atacadas. No lo es para **malware
activo**, que se propaga y ataca por su cuenta:

- En la red solo-anfitrión está **el anfitrión** (`192.168.56.1`). Un gusano
  que escanee la red lo encontrará, y atacará cualquier servicio que escuche
  en esa interfaz.
- **Kali** tiene una pata en NAT con salida a Internet. Si el malware
  compromete Kali, tiene salida.
- Un fallo del hipervisor (escape de VM) atraviesa cualquier configuración
  de red.

### Qué se hace con malware activo

| Medida | Para qué |
|:--|:--|
| **Red interna** en lugar de solo-anfitrión | El anfitrión deja de estar en la red |
| Kali **sin** adaptador NAT durante el análisis (o con el cable desconectado) | Ninguna máquina del laboratorio tiene salida |
| Simular Internet dentro del laboratorio (DNS y HTTP falsos, por ejemplo con INetSim) | Observar qué intenta contactar el malware sin dejarle salir |
| Anfitrión **dedicado**, sin datos personales ni credenciales | Si hay un escape, no hay nada de valor que robar |
| Hipervisor **actualizado** | Cerrar los fallos de escape conocidos |
| Restaurar la Golden Snapshot **siempre** al terminar | No reutilizar nunca una máquina infectada |
| Capturar el tráfico desde fuera de la VM infectada | La VM comprometida no es fiable para observarse a sí misma |

### Errores de OPSEC del propio analista

OPSEC no solo es configuración: también son hábitos.

- No iniciar sesión en cuentas personales desde las máquinas del
  laboratorio.
- No copiar al anfitrión ficheros de la diana sin analizarlos ni
  comprimirlos con contraseña.
- No reutilizar en el laboratorio contraseñas reales.
- Documentar qué se ha cambiado y restaurar el estado al terminar.

:::avanzado Cuando el laboratorio se hace en la nube
En un proveedor de nube, la red equivalente a solo-anfitrión es una red
privada (VPC) **sin** puerta de enlace a Internet ni IP públicas, con grupos
de seguridad que solo permitan el tráfico entre atacante y diana. Las
reglas de uso aceptable del proveedor suelen exigir, además, autorización
previa para pruebas de intrusión.
:::
