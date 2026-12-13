## La nube desde el punto de vista forense

La nube permite alojar aplicaciones y datos en infraestructura ajena,
pagando por uso y sin administrar hardware. Ese ahorro tiene un precio
forense: **la evidencia no está en tu edificio, puede no ser tuya y puede
estar en otro país**.

En el caso práctico, María investiga un ransomware que ha parado la
producción de una gran empresa. Todo apunta a que el atacante entró por una
**máquina en la nube** de un proveedor. Antes de pedir nada, necesita saber:
- dónde está esa empresa;
- dónde está la máquina;
- qué servicio presta exactamente.

Sin eso, la evidencia podría obtenerse de forma ilegal o no valer en un
juicio.

### Modelos de despliegue

| Modelo | Qué es | Acceso forense |
|---|---|---|
| **Pública** | Infraestructura del proveedor, compartida con otros clientes | Limitado a lo que el proveedor ofrece o entrega. Depende del contrato y de la legislación del lugar donde está el dato |
| **Privada** | La organización monta su propia nube, normalmente en sus instalaciones | Acceso completo a datos e infraestructura. Es la opción más cara y la mejor para cumplir normas estrictas |
| **Híbrida** | Lo sensible en privada; el resto, en pública | Término medio: control de lo sensible y ahorro en lo demás, pero la parte pública sigue en manos del proveedor |
| Comunitaria | Compartida por organizaciones con requisitos comunes, como las Administraciones | Según los acuerdos de la comunidad |

### Modelos de servicio y responsabilidad compartida

| Capa | IaaS | PaaS | SaaS |
|---|---|---|---|
| Datos y accesos | Cliente | Cliente | Cliente |
| Aplicación | Cliente | Cliente | Proveedor |
| Sistema operativo y *middleware* | Cliente | Proveedor | Proveedor |
| Virtualización, red, almacenamiento, centro de datos | Proveedor | Proveedor | Proveedor |
| **Evidencias a tu alcance** | Discos (instantáneas), memoria de la VM, registros del sistema y de la plataforma | Registros de la aplicación y de la plataforma | Registros de auditoría que ofrezca el servicio (Microsoft 365, Google Workspace) |

- Cuanto más arriba se contrata (de IaaS a SaaS), **menos control** y menos
  evidencias propias hay.
- En SaaS, todo depende de los **registros de auditoría** del proveedor y de
  su retención.

### Características de la nube que afectan al forense

| Característica | Consecuencia forense |
|---|---|
| **Elasticidad** | Las instancias se crean y destruyen solas (autoescalado). La máquina comprometida puede no existir cuando llega el analista |
| **Ubicuidad** | Se accede desde cualquier lugar y dispositivo: hay más orígenes que revisar y las credenciales robadas valen desde cualquier sitio |
| **Abstracción** | No se ve el hardware. No se puede incautar un disco: se trabaja con instantáneas y registros |
| **Volatilidad** | Discos efímeros, contenedores y funciones sin servidor desaparecen con su contenido. Los registros tienen una retención limitada |
| **Compartición de recursos** (*multi-tenant*) | El mismo hardware sirve a otros clientes: no se puede intervenir sin afectar a terceros ni acceder a sus datos |
