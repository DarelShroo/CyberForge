## Guías, estándares y procedimientos

### Guías de buenas prácticas

Documentos **no obligatorios**, pero muy recomendables, publicados por
organismos sin intereses comerciales:

| Organismo | Ámbito | Ejemplos |
|:--|:--|:--|
| **INCIBE** | España, empresas y ciudadanos | Guías para pymes: wifi, borrado seguro, políticas |
| **CCN-CERT** (guías **CCN-STIC**) | España, sector público (ENS) | Configuraciones seguras de Windows, Linux, redes |
| **ENISA** | Unión Europea | Buenas prácticas sectoriales, IoT, nube |
| **ECSO** | Organización europea público-privada | Documentos de mercado y sectoriales |

### Estándares

La Ley 21/1992 de Industria (art. 8) define **norma** como «la especificación
técnica de aplicación repetitiva o continuada **cuya observancia no es
obligatoria**, establecida con participación de todas las partes interesadas,
que aprueba un organismo reconocido». Las publican organismos como **ISO, IEC,
NIST** o UNE.

Un estándar es voluntario, pero **obligatorio para quien quiere certificarse**:
una empresa puede tomar algunos controles de la ISO/IEC 27001 sin
certificarse; si quiere certificar su SGSI, debe cumplir todos los que le
apliquen. La certificación tiene costes (auditorías periódicas) que no todas
las organizaciones pueden asumir.

| Estándar | Contenido |
|:--|:--|
| ISO/IEC 27000 | Visión general y vocabulario de la familia SGSI |
| **ISO/IEC 27001** | Requisitos del SGSI (la norma **certificable**) |
| ISO/IEC 27002 | Guía de los controles |
| ISO/IEC 27032 | Ciberseguridad |
| ISO/IEC 27033 | Seguridad de redes |
| ISO/IEC 27034 | Seguridad de aplicaciones |
| ISO/IEC 27035 | Gestión de incidentes |
| ISO/IEC 27036 | Seguridad en las relaciones con proveedores |
| **NIST CSF** | Marco de buenas prácticas, no certificable |

> **Corrección del material.** El PDF atribuye a la ISO/IEC 27000 la «gestión
> de la seguridad de la información (SGSI)»: la 27000 es la introducción y el
> vocabulario; los **requisitos certificables** están en la **27001**. ISO es
> la *International Organization for Standardization*.

El **ENS** no es un estándar, sino un **marco normativo** obligatorio para la
Administración Pública española. Cada vez más licitaciones exigen a los
contratistas la certificación ENS: quien presta servicios a una
Administración debe tener, como mínimo, sus mismas medidas.

### Caracterización de procedimientos

Caracterizar un proceso es describir cómo transforma unas **entradas** en unas
**salidas** de valor. Elementos (ejemplo: gestión de incidentes de un SOC):

| Elemento | Ejemplo |
|:--|:--|
| Nombre | Gestión de incidentes |
| **Propietario** (responsable) | CISO |
| Cliente / destinatario | Usuarios, personal, clientes |
| Objetivo | Gestionar los incidentes recibidos y procesarlos en la herramienta de *tickets* (RTIR) |
| Entradas | Buzón de correo, teléfono, formulario web |
| Salidas | Informes, estadísticas, incidentes cerrados |
| Recursos humanos | Responsable, 3 técnicos de nivel 1, 1 de nivel 2 |
| Recursos tecnológicos | RTIR, máquinas de pruebas, *sandboxes*, cuadros de mando (Kibana) |
| Mecanismos de control | Informes de seguimiento, tiempos de respuesta |
| **Indicadores** | Incidentes resueltos por día, tiempo medio de resolución |

Sin indicadores no hay mejora: **lo que no se mide no se puede mejorar**.

### Niveles, escalado y atención a incidencias

| Término | Significado |
|:--|:--|
| **Evento** | Cambio de estado significativo en la infraestructura (también notificación o alerta) |
| **Evento de seguridad** | Evento que indica la **violación de una política** o directiva de seguridad |
| **Incidente de seguridad** | Uno o varios eventos de seguridad **no deseados** que pueden poner en riesgo los sistemas o la información |

Proceso: **clasificar** (taxonomía de INCIBE-CERT) → asignar **criticidad**
(sistemas afectados, información comprometida) → **escalar** según el
procedimiento → procesar, seguir y **cerrar** → obtener **indicadores**.

Ejemplo de escalado con el equipo anterior: criticidad baja, media y alta, la
resuelve el **nivel 1**; muy alta y crítica, el **nivel 2**.

**Cerrar no es resolver.** Un *ransomware* sin herramienta de descifrado en
una empresa sin copias se cierra sin solución; pagar el rescate no forma parte
de la solución.
