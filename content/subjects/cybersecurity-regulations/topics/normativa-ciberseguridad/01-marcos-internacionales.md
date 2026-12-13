## Normas y marcos internacionales de ciberseguridad

Una organización que presta servicios críticos, como el operador de
telecomunicaciones ACME (clientes en 32 países, un banco exigente, las
embajadas y un cuerpo policial), no puede inventarse su seguridad. Se apoya
en **normas y marcos** reconocidos, por cuatro motivos:

- dan un **lenguaje común** con clientes, auditores y reguladores;
- recogen **buenas prácticas** probadas;
- permiten **medir** la madurez y compararse;
- algunos son **certificables** o generan **informes** que los clientes exigen
  por contrato.

Conviene distinguir tres tipos de documento:

| Tipo | Qué es | Ejemplos |
|---|---|---|
| **Norma certificable** | Fija requisitos. Una entidad acreditada audita y certifica su cumplimiento. | ISO 27001, ISO 22301 |
| **Guía o código de buenas prácticas** | Orienta, pero no certifica. | ISO 27002, COBIT, NIST CSF, CIS Controls |
| **Ley o reglamento** | Es obligatorio para quien entra en su ámbito. | ENS, NIS2, Ley PIC, DORA |

### COSO

**COSO** son las siglas de *Committee of Sponsoring Organizations of the
Treadway Commission* (el material lo escribe «Tradeway»). Es una iniciativa
privada estadounidense que publica modelos de **control interno** y de
**gestión del riesgo empresarial**:

- **COSO Internal Control – Integrated Framework (2013)** tiene cinco
  componentes:
  - entorno de control;
  - evaluación de riesgos;
  - actividades de control;
  - información y comunicación;
  - actividades de supervisión.
- **COSO ERM (2017)** une la gestión del riesgo con la estrategia y el
  desempeño.

Es la referencia de auditores financieros y de cumplimiento. Detrás de muchas
auditorías de controles generales de TI hay un marco COSO.

### COBIT

**COBIT** (*Control Objectives for Information and related Technologies*), de
**ISACA**, es un marco de **gobierno y gestión de las TI** de la empresa. Su
versión vigente es **COBIT 2019**. Separa dos cosas:

- el **gobierno**, que evalúa, orienta y supervisa (dominio EDM);
- la **gestión**, que planifica, construye, ejecuta y monitoriza (dominios
  APO, BAI, DSS y MEA).

Tiene 40 objetivos de gobierno y gestión. Encaja con COSO en el control
interno y con ISO 27001 en la seguridad.

### SOC 2

Los informes **SOC** (*System and Organization Controls*) los emite un
auditor independiente según las normas de la **AICPA** (el Instituto
Americano de Contables Públicos Certificados).

- El **SOC 1** trata los controles que afectan a la información financiera
  del cliente.
- El **SOC 2** se basa en los *Trust Services Criteria*: seguridad
  (obligatoria), disponibilidad, integridad del procesamiento,
  confidencialidad y privacidad.
  - El **tipo 1** evalúa el **diseño** de los controles en una fecha concreta.
  - El **tipo 2** evalúa además su **eficacia operativa** durante un periodo,
    normalmente de 6 a 12 meses. Es el que piden los clientes exigentes.

Un SOC 2 no es una certificación: es un **informe de aseguramiento** que el
proveedor entrega a sus clientes.

### CIS Controls

Los **CIS Critical Security Controls** son **18 controles** priorizados del
*Center for Internet Security*. Nacieron como los «SANS Top 20» y su versión
actual es la 8 (8.1 en 2024). Se agrupan en tres **grupos de implantación**:

- **IG1**: la higiene básica que toda organización debería tener;
- **IG2**;
- **IG3**.

Ejemplos de controles: inventario de activos y de software, gestión continua
de vulnerabilidades, copias de seguridad y concienciación.

### SCF

El **Secure Controls Framework** es un catálogo **abierto y gratuito** de
controles de ciberseguridad y privacidad. Lo mantienen voluntarios
especialistas en GRC (gobierno, riesgo y cumplimiento). Su valor está en que
es un **metamarco**: cada control está mapeado a cientos de leyes, normas y
marcos. Así, un solo control interno puede demostrar el cumplimiento de
varias obligaciones a la vez.

### NIST Cybersecurity Framework

El **NIST CSF** organiza la ciberseguridad en **funciones**. Es voluntario,
gratuito y aplicable a cualquier organización.

- La versión 1.1 (2018), traducida al español en el material complementario,
  tenía **cinco** funciones: **Identificar, Proteger, Detectar, Responder y
  Recuperar**.
- La versión **2.0** (febrero de 2024) añade una sexta, **Gobernar (GV)**.
  Gobernar recoge el contexto, la estrategia de riesgo, los roles, la
  política, la supervisión y la gestión del riesgo de la **cadena de
  suministro**. Gobernar rodea a las otras cinco: es lo que decide cómo se
  ejecutan.

| Función | Pregunta | Ejemplos de controles |
|---|---|---|
| Gobernar (GV) | ¿Quién decide y con qué estrategia? | Política de ciberseguridad aprobada por la dirección, roles y responsabilidades, riesgo de proveedores |
| Identificar (ID) | ¿Qué tengo y qué riesgos corre? | Inventario de activos, análisis de riesgos, gestión de vulnerabilidades |
| Proteger (PR) | ¿Cómo lo protejo? | Gestión de identidades y MFA, **formación y concienciación**, cifrado, bastionado, copias |
| Detectar (DE) | ¿Me enteraré si pasa algo? | Monitorización continua (SIEM), detección de anomalías, EDR |
| Responder (RS) | ¿Qué hago cuando pasa? | Plan de respuesta, análisis forense, comunicación y notificación |
| Recuperar (RC) | ¿Cómo vuelvo a la normalidad? | Plan de recuperación, restauración probada, lecciones aprendidas |

Cada función se divide en **categorías** y **subcategorías**. En la 2.0 son
22 categorías y 106 subcategorías, enlazadas con referencias informativas a
ISO 27001, CIS, COBIT, etc.

**Perfiles:**
- el **perfil actual** describe dónde está la organización;
- el **perfil objetivo** describe dónde quiere estar.

La diferencia entre ambos es el plan de acción.

**Niveles de implementación (*tiers*):** indican el rigor con que la
organización gestiona el riesgo de ciberseguridad. No son una nota de cada
control.

1. **Parcial**: sin formalizar; se actúa de forma puntual y reactiva.
2. **Informado por el riesgo**: hay prácticas aprobadas por la dirección, pero
   no son políticas de toda la organización.
3. **Repetible**: prácticas aprobadas y expresadas como **políticas**, que se
   actualizan con regularidad según el perfil de riesgo.
4. **Adaptativo**: la organización se mide y mejora, incorpora lecciones
   aprendidas y se adapta a las amenazas cambiantes.

### Tipos de control

Cualquier marco clasifica los controles por su **momento de actuación**:

- **Preventivos**: evitan el incidente. Por ejemplo, MFA o un cortafuegos.
- **Detectivos**: lo descubren. Por ejemplo, un SIEM o una auditoría de
  registros.
- **Correctivos**: limitan el daño y restauran. Por ejemplo, restaurar una
  copia o aplicar un parche tras el incidente.

Algunos autores añaden los **disuasorios**, los **compensatorios** y los de
**recuperación**. La ISO 27002:2022 usa exactamente estos tres atributos:
preventivo, detectivo y correctivo. «Responsivo» no es un tipo de control
reconocido.
