## Retos legales, organizativos y técnicos

Técnicamente, analizar un disco de la nube no es tan distinto de analizar
uno local. Lo que cambia es **quién tiene el dato, dónde está y qué ley se
aplica**.

### Legales

- **Jurisdicción.** El dato puede estar en un país, el proveedor tener sede
  en otro y la víctima en un tercero. Por ejemplo: un servicio de una empresa
  china que corre en la nube de Microsoft en Alemania. Una evidencia obtenida
  sin respetar la ley del lugar puede ser **inadmisible**.
- **RGPD.** Aprobado en 2016 y aplicable desde mayo de **2018**. Se centra en
  el **dato personal y su protección**, no en la tecnología.
  - En la UE importa mucho la **ubicación** del dato: las transferencias
    fuera del Espacio Económico Europeo necesitan garantías.
  - El proveedor de nube es **encargado del tratamiento** y debe firmar un
    contrato del art. 28.
  - Las brechas se notifican a la autoridad en **72 horas**.
- **CLOUD Act** (EE. UU., marzo de 2018). Permite a las autoridades
  estadounidenses exigir a sus proveedores datos que estén en servidores de
  otros países.
  - Choca con el RGPD.
  - Es una razón para valorar proveedores y regiones europeos para lo más
    sensible.
  - La **Patriot Act** (2001) ya daba amplios poderes de acceso.
- **NIS2 y DORA.** Los proveedores de nube son infraestructura digital en la
  NIS2. Las entidades financieras deben gestionar el riesgo de sus
  proveedores TIC (DORA), incluido el acceso a registros y la auditoría.
- **Validez en juicio.** Las fases siguen siendo las mismas, pero hay que
  probar la cadena de custodia de algo que entregó un tercero: fecha de
  entrega, vía, hash y quién lo extrajo.

### Organizativos

- **Responsabilidad compartida.** Hay que saber qué registra el proveedor y
  qué debía activar el cliente. En AWS, por ejemplo, los eventos de datos de
  S3 no se registran por defecto.
- **El contrato manda.** El contrato determina:
  - si el proveedor colabora en una investigación;
  - en qué plazo;
  - qué entrega y en qué formato;
  - durante cuánto tiempo conserva los registros;
  - si permite auditorías.
- **Servicio transparente u opaco.**
  - Un servicio **transparente** informa de dónde están los datos, qué
    subencargados usa, qué controles tiene (certificaciones, informes SOC 2)
    y cómo se accede a los registros.
  - Uno **opaco** no lo dice. En un incidente, el cliente no sabrá qué pasó
    ni podrá demostrarlo, y no podrá cumplir sus propias obligaciones (RGPD,
    NIS2).
- **Varios actores.** Proveedor, subcontratas, otros clientes y autoridades
  de varios países. Hay que coordinar permisos y tiempos.

### Técnicos

- No hay acceso físico: **instantáneas** (*snapshots*) de discos, volcados
  de memoria desde dentro de la máquina y **registros** de la plataforma.
- **Volatilidad**: instancias que desaparecen y registros con retención
  corta. Hay que actuar rápido o haberse preparado.
- **Multi-tenancy**: no se puede volcar la memoria del hipervisor ni tocar
  los recursos de otros.
- **Integridad** de los registros. Si el atacante obtuvo permisos de
  administrador, pudo **borrarlos o modificarlos**. Por eso hay que activar:
  - la **validación de integridad** (por ejemplo, el *digest* firmado de
    CloudTrail);
  - el almacenamiento **inmutable** en otra cuenta.
- **Cifrado** gestionado por el proveedor o por el cliente: con claves de
  cliente (KMS), hacen falta esas claves para analizar.
