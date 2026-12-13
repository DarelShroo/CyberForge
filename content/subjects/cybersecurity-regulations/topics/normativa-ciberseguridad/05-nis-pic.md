## Directiva NIS, NIS2 e infraestructuras críticas

### La Directiva NIS (2016) y su transposición española

La **Directiva (UE) 2016/1148** (*Network and Information Security*) fue la
primera norma europea de ciberseguridad horizontal. Buscaba:

- un nivel común **elevado** de seguridad de las redes y sistemas, en
  entidades **públicas y privadas**;
- **homogeneizar** las medidas entre Estados;
- crear un marco de **cooperación e intercambio de información** sobre
  incidentes.

Formar profesionales para las Administraciones europeas **no** era uno de sus
objetivos.

Tenía **27 artículos en 7 capítulos**:
1. disposiciones generales;
2. marcos nacionales;
3. cooperación;
4. operadores de servicios esenciales;
5. proveedores de servicios digitales;
6. normalización y notificación voluntaria;
7. disposiciones finales.

España la transpuso con el **Real Decreto-ley 12/2018** y la desarrolló con
el **Real Decreto 43/2021** (el «Reglamento NIS»).

**Sujetos obligados:**
- **Operadores de servicios esenciales (OSE)**. Son los **designados** por
  prestar un servicio esencial que depende de redes y sistemas, cuando su
  caída tendría un efecto perturbador significativo. Sectores: energía,
  transporte, banca, salud, agua, infraestructura digital… En el caso
  práctico, ACME ha sido designada operador esencial.
- **Proveedores de servicios digitales (PSD)**. Son **tres tipos**:
  - mercados en línea;
  - motores de búsqueda;
  - servicios de computación en la nube.

  Amazon, por ejemplo, entra por su marketplace y por su nube. **No** hay una
  lista de PSD: la directiva no exige identificarlos. Quien encaja en la
  definición está obligado. Las microempresas y pequeñas empresas quedaban
  excluidas como PSD.

**Autoridades competentes** según el RDL 12/2018. Vigilan y sancionan:

| Entidad | Autoridad competente |
|---|---|
| OSE que además es **operador crítico** | Secretaría de Estado de Seguridad, a través del **CNPIC** |
| OSE o PSD del **sector público** | Ministerio de Defensa, a través del **CCN** |
| OSE privado no crítico | **Autoridad sectorial** (energía, transporte, finanzas…) |
| PSD privado | La Secretaría de Estado competente en digitalización (en el material, «para el Avance Digital, del Ministerio de Energía, Turismo y Agenda Digital»; hoy se llama de otra forma tras las reorganizaciones ministeriales) |

**INCIBE no es autoridad competente**: es CSIRT de referencia.

**CSIRT de referencia:**
- **CCN-CERT**: sector público.
- **INCIBE-CERT**: entidades **privadas** y ciudadanía. Es el de ACME, que es
  una empresa privada aunque preste servicio a la Administración.
- **ESPDEF-CERT** (Mando Conjunto del Ciberespacio): apoya cuando hay
  incidencia en la Defensa Nacional.

El organismo del SEPE es público, así que su CSIRT de referencia es el
CCN-CERT.

> **CERT o CSIRT.** Ambos términos se usan como sinónimos.
> - **CSIRT** (*Computer Security Incident Response Team*) es el nombre
>   genérico del **equipo de respuesta a incidentes de seguridad**, y el que
>   usan las directivas.
> - **CERT** (*Computer Emergency Response Team*) es una marca histórica de
>   Carnegie Mellon que muchos equipos llevan con licencia.
>
> El **SOC** vigila y detecta; el **EDR** es una herramienta.

**Punto de contacto único:** el **Departamento de Seguridad Nacional**
(DSN). Enlaza con la Comisión, el Grupo de Cooperación y la red de CSIRT, y
comunica la lista de OSE.

**Obligaciones de los OSE y PSD:**
- designar un **responsable de la seguridad de la información**, que hace de
  punto de contacto y coordinación técnica;
- adoptar medidas técnicas y organizativas **proporcionadas** al riesgo, con
  políticas aprobadas;
- aportar información, someterse a **auditoría** y corregir las deficiencias;
- **notificar** al CSIRT de referencia los incidentes con efectos
  perturbadores significativos, por la **Plataforma Nacional de Notificación
  y Seguimiento de Ciberincidentes**.

  Para valorar la importancia del incidente se tienen en cuenta:
  - los usuarios afectados;
  - la duración;
  - el área geográfica;
  - el grado de perturbación;
  - el impacto en actividades económicas y sociales;
  - la criticidad del sistema;
  - el daño reputacional.

  Los niveles se detallan en la *Guía nacional de notificación y gestión de
  ciberincidentes*.

**Funciones del responsable de seguridad** según el RD 43/2021:
- elaborar y supervisar políticas, normativas y procedimientos;
- redactar la **declaración de aplicabilidad**;
- formar en buenas prácticas;
- **comunicar los incidentes** a la autoridad o al CSIRT.

### NIS2: la directiva vigente

La **Directiva (UE) 2022/2555 (NIS2)** **derogó la NIS** con efectos desde el
18 de octubre de 2024. Los Estados debían transponerla antes del 17 de
octubre de 2024.

**Cambios principales:**

- **Ámbito mucho mayor.** Hay **18 sectores**:
  - 11 de **alta criticidad** (anexo I): energía, transporte, banca,
    infraestructuras de los mercados financieros, salud, agua potable, aguas
    residuales, infraestructura digital, gestión de servicios TIC entre
    empresas, Administración pública y espacio;
  - 7 **otros sectores críticos** (anexo II): servicios postales, residuos,
    química, alimentación, fabricación, proveedores digitales e
    investigación.

  Por regla general entran las empresas **medianas y grandes** del sector,
  sin necesidad de designación. Los operadores de **comunicaciones
  electrónicas**, como ACME, están dentro con independencia del tamaño.
- **Dos categorías**, que sustituyen a OSE y PSD:
  - **entidades esenciales**, con supervisión ***ex ante***;
  - **entidades importantes**, con supervisión ***ex post***.
- **Medidas mínimas (art. 21):**
  - políticas de riesgo;
  - gestión de incidentes;
  - continuidad y copias;
  - **seguridad de la cadena de suministro**;
  - desarrollo seguro y gestión de vulnerabilidades;
  - evaluación de la eficacia;
  - higiene y **formación**;
  - criptografía;
  - seguridad del personal y control de acceso;
  - **MFA** y comunicaciones seguras.
- **Responsabilidad de la dirección (art. 20).** Los órganos de dirección
  aprueban y supervisan las medidas, deben **formarse** y pueden responder
  personalmente.
- **Notificación en tres tiempos (art. 23):**
  - **alerta temprana en 24 h**;
  - **notificación en 72 h**;
  - **informe final en un mes**.
- **Multas:**
  - entidades esenciales: hasta **10 M€ o el 2 %** de la facturación mundial;
  - entidades importantes: hasta **7 M€ o el 1,4 %**.
- **EU-CyCLONe**, la red europea de organizaciones de enlace para crisis de
  ciberseguridad, queda formalizada en la NIS2. El material la atribuye a la
  NIS de 2016.

> **Estado en España: compruébalo.** En enero de 2025 el Gobierno aprobó el
> anteproyecto de **Ley de Coordinación y Gobernanza de la Ciberseguridad**
> para transponer la NIS2. Crea un Centro Nacional de Ciberseguridad como
> autoridad. Hasta que la ley definitiva se publique en el **BOE**, siguen
> aplicándose el RDL 12/2018 y el RD 43/2021. Verificar este punto en el BOE
> es exactamente el tipo de vigilancia normativa de la sección siguiente.

### Otras normas europeas que conviene vigilar

| Norma | A quién afecta | Ideas clave |
|---|---|---|
| **DORA**, Reglamento (UE) 2022/2554 (aplicable desde enero de 2025) | Entidades financieras y sus **proveedores TIC críticos** | Gestión del riesgo TIC, notificación de incidentes, pruebas de resiliencia (TLPT), riesgo de terceros. El banco cliente de ACME le trasladará requisitos por contrato |
| **Cyber Resilience Act**, Reglamento (UE) 2024/2847 | Fabricantes de productos con elementos digitales | Seguridad desde el diseño, gestión de vulnerabilidades, notificación de vulnerabilidades explotadas (desde septiembre de 2026; la mayoría de obligaciones, desde diciembre de 2027) |
| **Directiva CER**, (UE) 2022/2557 | Entidades críticas de 11 sectores | Resiliencia física e integral. **Sustituye a la Directiva 2008/114/CE** en la que se basa la Ley PIC |
| **Reglamento de IA**, (UE) 2024/1689 | Proveedores y usuarios de sistemas de IA | Obligaciones por niveles de riesgo, incluidas la ciberseguridad y la robustez de los sistemas de alto riesgo |

### Ley de Protección de Infraestructuras Críticas

**Conceptos de la ley:**
- Una **infraestructura crítica** es una infraestructura **estratégica** cuyo
  funcionamiento es **indispensable** y **no permite soluciones
  alternativas**, de modo que su perturbación tendría un grave impacto en los
  servicios esenciales.
- Un **servicio esencial** es el necesario para las funciones sociales
  básicas, la salud, la seguridad, el bienestar social y económico o el
  funcionamiento de las instituciones.
- La **criticidad** se mide con **criterios horizontales**: víctimas,
  impacto económico, impacto medioambiental, e impacto público y social.

**Normas:**
- la **Ley 8/2011**, que transpone la Directiva 2008/114/CE. Tiene 18
  artículos en 3 títulos;
- su reglamento, el **RD 704/2011**.

**Objetivos de la ley:**
- **identificar** las infraestructuras que prestan servicios esenciales;
- **planificar** su protección frente a amenazas físicas y tecnológicas.

**Agentes del Sistema de Protección de Infraestructuras Críticas:**
- la **Secretaría de Estado de Seguridad**, responsable del sistema;
- el **CNPIC**, que impulsa y coordina, gestiona el Catálogo Nacional de
  Infraestructuras Estratégicas (secreto) y determina la criticidad;
- los ministerios y organismos de cada sector;
- las Delegaciones del Gobierno y las CC. AA.;
- la **Comisión Nacional PIC**, que aprueba los planes sectoriales y
  **designa a los operadores críticos**;
- el **Grupo de Trabajo Interdepartamental**, que elabora los planes
  sectoriales;
- los **operadores críticos**.

**Obligaciones del operador crítico:**
- designar un **Responsable de Seguridad y Enlace**, interlocutor con el
  CNPIC;
- designar un **Delegado de Seguridad** por cada infraestructura crítica;
- presentar sus planes.

| Plan | Quién lo elabora | Contenido |
|---|---|---|
| Plan Nacional de Protección (PNPIC) | Secretaría de Estado de Seguridad | Dirección y coordinación nacional, niveles de alerta antiterrorista |
| Planes Estratégicos Sectoriales (PES) | Grupo de Trabajo Interdepartamental | Criterios y medidas por sector |
| **Plan de Seguridad del Operador (PSO)** | Operador crítico | Política general y marco de gobierno de la seguridad, servicios esenciales, metodología de riesgos, criterios de medidas de seguridad **integral** |
| **Plan de Protección Específico (PPE)** | Operador crítico, uno **por infraestructura crítica** | Activos, interdependencias, amenazas físicas y lógicas, medidas y riesgos |
| Plan de Apoyo Operativo (PAO) | Cuerpo policial de la demarcación | Medidas tácticas de apoyo para cada infraestructura |

Hay **12 sectores estratégicos**:
- Administración;
- espacio;
- industria nuclear;
- industria química;
- instalaciones de investigación;
- agua;
- energía;
- salud;
- TIC;
- transporte;
- alimentación;
- sistema financiero y tributario.

Las infraestructuras designadas no se publican.

En el caso práctico, ACME, como operador de telecomunicaciones que da
servicio a cuerpos policiales, puede ser considerada en el análisis de
designación. Si se la designa, sería **operador crítico** y su autoridad NIS
pasaría a ser el CNPIC.
