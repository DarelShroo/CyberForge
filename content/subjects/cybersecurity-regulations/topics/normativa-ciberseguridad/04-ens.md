## Administración electrónica y Esquema Nacional de Seguridad

### Las leyes 39/2015 y 40/2015

La **Ley 11/2007**, de acceso electrónico de los ciudadanos a los servicios
públicos, reconoció el **derecho a relacionarse electrónicamente** con las
Administraciones. Fue **derogada** en 2015 y la sustituyeron dos leyes:

| Ley | Ámbito | Ideas clave |
|---|---|---|
| **Ley 39/2015**, del Procedimiento Administrativo Común | Relaciones **externas**: Administración con ciudadanos y empresas | Administración **sin papel** e interconectada; tramitación electrónica (aunque se mantiene la presentación presencial para quien no está obligado). Están **obligados** a relacionarse electrónicamente las personas jurídicas, las entidades sin personalidad jurídica, los profesionales colegiados, los empleados públicos y los representantes de los obligados (art. 14). |
| **Ley 40/2015**, de Régimen Jurídico del Sector Público | Relaciones **internas** y entre Administraciones | Funcionamiento electrónico del sector público. Su **art. 156** da base legal al **Esquema Nacional de Interoperabilidad** y al **Esquema Nacional de Seguridad** |

El objetivo de la Ley 39/2015 es la **eficiencia**, la **seguridad jurídica**
y la **calidad normativa**, no la seguridad de la información. La seguridad
llega a través del ENS, al que remite la Ley 40/2015.

### El Esquema Nacional de Seguridad

El **ENS** fija la política de seguridad para proteger la información y los
servicios del **sector público**. También obliga a los **proveedores
privados** que prestan servicios o soluciones a ese sector.

- La versión vigente es el **Real Decreto 311/2022, de 3 de mayo**, que
  sustituyó al RD 3/2010.
- Lo deben cumplir los ministerios, las CC. AA., los ayuntamientos, las
  universidades públicas, el Banco de España y el resto de entidades del
  sector público.
- También ACME, por prestar servicios de comunicaciones a un cuerpo policial
  del Estado.
- Un banco privado como el Santander no está sujeto, salvo en lo que preste a
  una Administración.

**Objetivos:**
- crear condiciones de confianza en el uso de medios electrónicos;
- promover la gestión continuada de la seguridad;
- promover la prevención, detección y corrección;
- tratar la seguridad de forma homogénea;
- servir de modelo de buenas prácticas.

**Estructura:** 41 artículos en 7 capítulos, disposiciones adicionales,
transitoria, derogatoria y finales, y **cuatro anexos**.

| Capítulo | Contenido |
|---|---|
| I. Disposiciones generales | Objeto, ámbito (incluye el sector privado que presta servicios al público), 5G y datos personales |
| II. Principios básicos (art. 5) | Seguridad integral; **gestión basada en los riesgos**; prevención, detección, respuesta y conservación; líneas de defensa; vigilancia continua; reevaluación periódica; **diferenciación de responsabilidades** |
| III. Política y **requisitos mínimos** (art. 12 y ss.) | Organización; **análisis y gestión de riesgos**; gestión de personal; profesionalidad; control de accesos; instalaciones; productos certificados; **mínimo privilegio**; integridad y actualización; información en reposo y en tránsito; sistemas interconectados; registro de actividad y código dañino; incidentes; continuidad; mejora continua. El **art. 28** dice que estos requisitos se cumplen con las medidas del **anexo II**, que pueden sustituirse por **medidas compensatorias** justificadas. El art. 30 regula los **perfiles de cumplimiento específicos** |
| IV. Auditoría, informe e incidentes | **Auditoría al menos cada dos años** (y extraordinaria ante cambios sustanciales); informe del estado de la seguridad (art. 32, herramienta INES); respuesta a incidentes coordinada por el **CCN-CERT** (arts. 33-34) |
| V. Normas de conformidad | Administración digital, ciclo de vida, mecanismos de control, determinación de la conformidad |
| VI. Actualización | El ENS se mantiene al día con la ley, la tecnología y las amenazas |
| VII. Categorización (art. 40) | Categoría según el impacto en las cinco dimensiones (anexo I) |

**Diferenciación de responsabilidades:** el ENS separa los **cuatro**
responsables siguientes. Quien decide qué se protege no debe ser quien opera
el sistema.

| Responsable | Función |
|---|---|
| De la información | Valora los requisitos de la información |
| Del servicio | Valora los requisitos del servicio |
| De la seguridad | Determina las decisiones de seguridad |
| Del sistema | Opera el sistema |

### Categorización (anexo I)

Se valoran las **cinco dimensiones** de seguridad:
- **[C] Confidencialidad**;
- **[I] Integridad**;
- **[T] Trazabilidad**;
- **[A] Autenticidad**;
- **[D] Disponibilidad**.

Cada dimensión toma un nivel **BAJO, MEDIO o ALTO** según el perjuicio que
causaría un incidente:
- **BAJO**: perjuicio limitado;
- **MEDIO**: perjuicio grave;
- **ALTO**: perjuicio muy grave.

La **categoría del sistema** es la del **nivel más alto** de cualquiera de sus
dimensiones:
- si alguna dimensión es ALTA, la categoría es **ALTA**;
- si no, pero alguna es MEDIA, la categoría es **MEDIA**;
- en otro caso, **BÁSICA**.

> Ejemplo: el registro de entrada de un ayuntamiento pequeño.
> - C: MEDIO (contiene datos personales).
> - I: MEDIO.
> - T: MEDIO.
> - A: MEDIO.
> - D: BAJO (puede esperar un día).
>
> Categoría: **MEDIA**.

**Conformidad:**
- un sistema de categoría **BÁSICA** puede acreditarse con una
  **autoevaluación** y una declaración de conformidad;
- uno **MEDIA** o **ALTA** necesita una **certificación de conformidad**
  emitida por una entidad acreditada.

### Medidas de seguridad (anexo II)

Son 73 medidas en **tres grupos**:

1. **Marco organizativo** (`org`): política, normativa, procedimientos y
   proceso de autorización.
2. **Marco operacional** (`op`): planificación, control de acceso,
   explotación, recursos externos, servicios en la nube, continuidad y
   monitorización.
3. **Medidas de protección** (`mp`): instalaciones, personal, equipos,
   comunicaciones, soportes, aplicaciones, información y servicios.

Cada medida indica a qué dimensiones y a qué categorías se aplica, con
**refuerzos** (R1, R2…) para los niveles superiores. Ejemplo:
`op.acc.6 Mecanismo de autenticación (usuarios de la organización)`. En
categoría ALTA exige doble factor con certificado cualificado o equivalente.

Los anexos III y IV recogen la auditoría y el glosario.

### Cómo se implanta el ENS

1. Preparar y aprobar la **política de seguridad**: misión, marco legal,
   roles, comité y estructura documental.
2. **Categorizar** los sistemas según la información y los servicios.
3. Realizar el **análisis de riesgos**. Es **obligatorio** por el principio
   de gestión basada en los riesgos. Se valoran las medidas existentes.
4. Preparar y aprobar la **declaración de aplicabilidad** de las medidas del
   anexo II.
5. Elaborar el **plan de adecuación**: las insuficiencias detectadas y los
   plazos para resolverlas.
6. Implantar, operar y monitorizar las medidas.
7. **Auditar** el cumplimiento.
8. Obtener y **publicitar la conformidad** (distintivo en la sede
   electrónica).
9. Informar del estado de la seguridad (INES).

Desplegar un SOC propio **no** es una actividad exigida para la adecuación.
La monitorización puede cubrirse de otras formas según la categoría.

### Herramientas del CCN para el ENS

| Herramienta | Para qué sirve |
|---|---|
| **PILAR** | Análisis y gestión de riesgos con MAGERIT |
| **INES** | Informe Nacional del Estado de Seguridad |
| **AMPARO** | Implantación y seguimiento del cumplimiento |
| **CLARA** | Análisis del cumplimiento de la configuración de los equipos con las guías CCN-STIC |
| **LUCÍA** | Gestión de ciberincidentes |

Las guías **CCN-STIC** (por ejemplo la 808, de verificación del cumplimiento,
y la serie 800) desarrollan cada medida. **VANESA** no es una herramienta de
cumplimiento del ENS, sino la plataforma de formación y sesiones en línea del
CCN-CERT.
