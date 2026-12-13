## Arquitectura segura

Tres ideas sostienen el diseño de cualquier sistema seguro.

### Mínimo privilegio

Cada usuario, proceso o servicio tiene **solo los permisos imprescindibles**
para su función, y solo **durante el tiempo** que los necesita. Si se
compromete, el daño queda limitado a lo poco que podía hacer.

- La gestora de nóminas lee la carpeta de nóminas; el comercial, no.
- El servidor web se ejecuta con un usuario sin privilegios, no como `root`.
- Un técnico externo recibe acceso solo al equipo que repara y solo esa semana.

### Defensa en profundidad

Varias **capas** de protección independientes, de modo que si una falla la
siguiente detiene o detecta el ataque: perímetro (cortafuegos), red
(segmentación), equipo (bastionado, antimalware), aplicación (WAF,
validación), datos (cifrado, copias) y personas (formación). Ninguna capa es
perfecta; la combinación sí reduce mucho el riesgo.

### Superficie de ataque

Es el conjunto de **puntos por los que se puede atacar** un sistema:
servicios y puertos abiertos, cuentas, aplicaciones instaladas, interfaces
expuestas, personas con acceso. **Reducirla** es la base del bastionado:
desinstalar lo que no se usa, cerrar puertos, eliminar cuentas sobrantes y no
publicar en Internet lo que no tiene que estar allí.

> Los tres conceptos se refuerzan: menos superficie significa menos puntos
> que defender; el mínimo privilegio limita lo que se consigue en cada punto;
> y la defensa en profundidad pone varias barreras en el camino.

### Gestión de identidades (IAM) y ciclo de vida de los accesos

**IAM** (*Identity and Access Management*) es el conjunto de procesos y
herramientas que deciden **quién es quién** y **a qué puede acceder**. Los
fallos más graves aparecen en los cambios de la vida laboral:

| Momento | Qué se hace |
|:--|:--|
| **Onboarding** (alta) | Se crea una **cuenta nominal** (una persona, una cuenta) con los permisos de su puesto, ni uno más |
| Cambio de puesto | Se **retiran** los permisos del puesto anterior antes de dar los nuevos (si no, se acumulan) |
| **Offboarding** (baja) | El mismo día: se bloquea la cuenta y se **revocan credenciales, *tokens* y accesos remotos** (VPN, claves SSH, sesiones abiertas, aplicaciones en la nube) |

Reglas que lo sostienen:

- **Cuentas nominales** y **prohibición de cuentas genéricas compartidas**
  («recepcion», «oficina», «admin» usadas por varias personas): con ellas se
  pierde la **trazabilidad** (no se sabe quién hizo qué) y no se puede
  revocar el acceso a una sola persona.
- **Segregación de funciones**: una misma persona no controla un proceso
  completo de principio a fin (quien da de alta un proveedor no aprueba sus
  pagos; quien administra los registros no es quien se audita). Así un error
  o un fraude necesita a más de una persona.
- **Revocación** de todo lo que da acceso, no solo la contraseña: un *token*
  de una API o una clave SSH olvidada en `authorized_keys` siguen funcionando
  aunque la cuenta tenga la contraseña bloqueada.

> **Ejemplo.** Un empleado despedido entra por la VPN tres semanas después y
> borra una carpeta de proyectos. Su cuenta del dominio estaba desactivada,
> pero nadie revocó su certificado de VPN. El fallo no es técnico: es un
> **offboarding** incompleto.
