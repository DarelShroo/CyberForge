## Shadow IT y políticas de seguridad en entornos SaaS

**Caso práctico.** Un grupo APT sabe que muchos usuarios de su próxima
víctima usan un **programa portable** de edición de fotos: no necesita
instalación y tiene más funciones que el que da la empresa. Inyectan
*malware* en él, lo publican como gratuito y los usuarios lo descargan. Hace
falta una política que **impida ejecutar software no controlado**,
reforzada con detección activa de ejecutables.

### Servicios en la nube: responsabilidades claras

- Las políticas de seguridad en la nube (SaaS, PaaS, IaaS) se apoyan en una
  **matriz de responsabilidades (RACI)** entre proveedor y cliente: qué hace
  cada uno, siempre conforme a la política de seguridad de la organización.
- En un **SaaS**, el proveedor hace las copias de la plataforma y el cliente
  debe recibir **información y evidencias** de que se hacen.
- Las copias del proveedor cumplen lo mismo que las internas: **tiempo de
  retención**, **cifrado**, **procedimiento de recuperación**, **simulacros**,
  **pruebas** de las copias y **etiquetado**.

> **Matiz.** Que el proveedor copie su plataforma no siempre significa que
> pueda restaurar **tus datos** a un momento concreto (por ejemplo, tras un
> borrado o un cifrado hecho con credenciales válidas). Muchos SaaS aplican
> un modelo de **responsabilidad compartida**: hay que leer el contrato y,
> si hace falta, copiar los datos por nuestra cuenta.

- Los sistemas externalizados cumplen las **mismas medidas** que los
  internos. Se **delimitan todas las responsabilidades** de seguridad para
  que ninguna quede sin dueño, y se incorporan a los procedimientos
  operativos: comunicación de incidentes y de **brechas de datos**, caídas
  del servicio, actualizaciones, requisitos regulatorios, gestión de
  excepciones, formación de los técnicos…

### Shadow IT

**Shadow IT** son los dispositivos, programas y servicios (en la nube o en
las propias instalaciones) que se usan **sin que TI lo sepa o lo gestione**,
o que se quedaron olvidados sin mantenimiento. Son puntos vulnerables: sin
parches, sin copias, sin control de acceso.

- Nacen a menudo de departamentos que sacan proyectos tecnológicos
  **sin contar con seguridad**. La política debe incluir a seguridad **desde
  el diseño** de cualquier proyecto.
- El **inventario de activos** es la base. Herramientas de apoyo:
  - **NAC** para detectar los equipos conectados a la red;
  - **agentes de inventario** y **HIDS** para el software instalado;
  - gestión centralizada de la configuración: **Configuration Manager
    (SCCM)** en Windows, **Ansible** (o Puppet, Salt) en Linux, útiles
    también en **DevSecOps**.

> **Precisión.** El material pone Jenkins junto a SCCM y Ansible. **Jenkins**
> es un servidor de **integración y despliegue continuos (CI/CD)**: automatiza
> la construcción y el despliegue de aplicaciones, no gestiona la
> configuración de los equipos (aunque pueda lanzar Ansible).

### Software no autorizado y portable

Un **programa portable** no necesita instalación: basta con permisos de
ejecución. Aunque la política impida instalar, el portable ofrece lo mismo y
**se salta la política**. Medidas técnicas, alineadas con la concienciación:

- No permitir la **descarga de ejecutables** ni la navegación a webs de
  descarga de software.
- Controlar los ejecutables que llegan por **correo** y por los demás canales
  de intercambio.
- **Desinstalar** y **buscar** ejecutables no controlados o maliciosos,
  actualizando los patrones con **IOC** (hashes, nombres de ficheros…).
- **Listas blancas** de aplicaciones (AppLocker/WDAC, AppArmor).

Las webs de descarga «gratuita» de software comercial suponen además un
delito contra la propiedad intelectual, y es habitual que lleven *malware*.

### Fin del ciclo de vida

Retirar un software también es seguridad:

- eliminar sus **protocolos, puertos y reglas** en la red;
- **desinstalarlo** y **eliminar sus usuarios**;
- darlo de baja de las **copias** y de la **recuperación ante desastres**;
- **destruir** de forma segura los soportes que guardaban su información;
- **desconectarlo** de los sistemas con los que se integraba.
