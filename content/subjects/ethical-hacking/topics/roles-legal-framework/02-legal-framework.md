## Marco legal español y reglas de compromiso

La diferencia entre una prueba de seguridad y un delito es la
**autorización**. Las mismas acciones técnicas que hace un *pentester* son
delito si se hacen sin permiso del titular del sistema.

### Código Penal

| Artículo | Qué castiga | Ejemplo |
|:--|:--|:--|
| **197 bis** | El **acceso no autorizado**: acceder o facilitar el acceso a un sistema de información (o mantenerse en él) sin autorización y vulnerando sus medidas de seguridad | Entrar en el correo de otra persona adivinando su contraseña; «probar» el formulario de acceso de una web ajena |
| **264** | Los **daños informáticos**: borrar, dañar, alterar o hacer inaccesibles datos o programas ajenos sin autorización | Borrar los ficheros de un servidor; cifrar datos ajenos |

La **interrupción u obstaculización** grave del funcionamiento de un sistema
(por ejemplo, una denegación de servicio) se castiga en ese mismo capítulo,
en el **artículo 264 bis**.

Consecuencia práctica: **no se escanea, no se prueba y no se «comprueba»
nada que no sea propio o para lo que no se tenga autorización expresa y por
escrito**, aunque la intención sea buena. Por eso los laboratorios de
CyberForge se hacen en un entorno local y aislado.

### Autorización expresa y por escrito: las Rules of Engagement (RoE)

Las **RoE** (*Rules of Engagement*, reglas de compromiso) son el documento
firmado por quien tiene autoridad sobre los sistemas que fija las condiciones
de la prueba. Debe recoger, como mínimo:

| Elemento | Qué fija | Ejemplo |
|:--|:--|:--|
| **1. Alcance exacto** | Qué sistemas, direcciones y aplicaciones entran y cuáles **no** | `tienda.empresa.es` y `203.0.113.10-20`; **excluido** el ERP y la web corporativa (alojada por un tercero) |
| **2. Ventana temporal** | Fechas y horas en que se puede actuar | Del 3 al 7 de marzo, de 22:00 a 06:00 |
| **3. Técnicas permitidas y prohibidas** | Qué se puede hacer | Permitido: escaneo de puertos, pruebas web. **Prohibido**: denegación de servicio, ingeniería social al personal, borrar o modificar datos reales |
| **4. Contacto de emergencia** | A quién avisar y cómo si algo sale mal o se encuentra algo grave | Responsable de sistemas, teléfono 24 h, y palabra clave para detener la prueba |

Una prueba fuera del alcance o de la ventana deja de estar autorizada. Si el
sistema es de un tercero (un proveedor de alojamiento), también hace falta su
permiso.

### Ecosistema institucional

| Organismo / norma | Papel |
|:--|:--|
| **INCIBE-CERT** | Equipo de respuesta a incidentes de referencia para **ciudadanos y empresas** (entidades privadas) en España |
| **CCN-CERT** | Equipo de respuesta a incidentes del **sector público**; publica las guías CCN-STIC |
| **AEPD** | Agencia Española de Protección de Datos: autoridad de control del **RGPD** en España |
| **RGPD** | Reglamento General de Protección de Datos (UE): obligaciones de quien trata **datos personales** |
| **ENS** | Esquema Nacional de Seguridad: medidas de seguridad obligatorias para el **sector público** y sus proveedores |

### Notificación de brechas de datos personales: 72 horas

Si un incidente afecta a **datos personales** (una **brecha**: pérdida, robo,
acceso no autorizado o destrucción), el responsable del tratamiento debe
notificarlo a la **AEPD** sin dilación y, como máximo, en **72 horas** desde
que tiene constancia, **salvo** que sea improbable que suponga un riesgo para
los derechos y libertades de las personas afectadas. Por eso la notificación
**corresponde** en la mayoría de los casos, pero no en todos: hay que
valorarlo y documentarlo.

> **Ejemplo.** Un portátil cifrado con BitLocker y con la clave a salvo se
> pierde: los datos son ilegibles y probablemente no haya riesgo. Si el
> portátil no estaba cifrado y contenía historiales de clientes, hay riesgo
> y hay que notificar en 72 horas.
