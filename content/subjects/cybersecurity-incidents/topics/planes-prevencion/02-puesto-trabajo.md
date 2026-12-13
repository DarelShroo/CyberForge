## Normativa de protección del puesto de trabajo

### La información, desde el puesto

El principal activo de una empresa es su **información**: los datos de
producción y también los estructurales y administrativos (topología, plan
de direcciones, contabilidad, nómina, estrategia, **inventario de
activos**…). Toda ella se gestiona desde el **puesto de trabajo** de cada
empleado.

Ese puesto se ha **extendido** en dos sentidos:

- **Tecnológico.** Sobremesa, portátil, móvil, tableta, almacenamiento
  extraíble, impresoras y escáneres de red, y dispositivos personales
  (**BYOD**, *Bring Your Own Device*).
- **Físico y geográfico.** El **teletrabajo** lleva el puesto a casa y a
  cualquier sitio.

En ese escenario aparecen **fugas de datos**, pérdida de información
confidencial e infecciones por malware. Por eso hacen falta medidas
**organizativas** y **técnicas** adaptadas a cada tipo de puesto, junto con
un plan de formación y concienciación.

### Qué recoge una normativa del puesto

El INCIBE publica un dossier sobre protección del puesto de trabajo en su
colección «Protege tu empresa». Una normativa basada en él incluye:

| Tipo | Medidas |
|---|---|
| **Organizativas** | Normativa de uso de los equipos, de Internet y del correo; **mesas limpias** (ni documentos a la vista ni contraseñas apuntadas, recoger al momento lo impreso); control de acceso físico; reglas para portátiles, móviles y dispositivos personales; compromiso de confidencialidad |
| **Técnicas** | Contraseñas robustas con caducidad y **bloqueo tras varios intentos**; **bloqueo automático de la sesión** con contraseña; USB restringido a quien lo necesite; antimalware y cortafuegos; **actualizaciones**; **cifrado** de portátiles y soportes; copias de seguridad; solo el software autorizado |
| **Formación** | Que cada empleado conozca las normas, los riesgos y a quién avisar |

Las medidas técnicas son **verificables**: una auditoría puede comprobar si
el cortafuegos filtra, si las cuentas caducan o si los permisos son
mínimos. En el laboratorio de esta unidad se audita así un puesto de
administración.

### El inventario de activos, un objetivo valioso

El **inventario de activos** contiene prácticamente toda la información del
**entorno informático y productivo**: hosts, equipos de comunicaciones,
dispositivos IoT, sistemas operativos, funciones e IP. Quien accede a él
«se lleva la empresa completa».

- Suele estar en una **base de datos** que se rellena a mano o con
  herramientas de descubrimiento.
- La herramienta habitual para atacar bases de datos por fuerza bruta o con
  diccionarios es **Medusa**. Hydra es su equivalente para servicios de red
  en general.
- Debe protegerse **desde el primer momento**:
  - credenciales robustas;
  - acceso solo desde la red de gestión;
  - mínimo privilegio;
  - registro de los accesos.
