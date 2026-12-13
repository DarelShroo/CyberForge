## Obligaciones del RGPD

### Ámbito de aplicación

El RGPD se aplica a todo **tratamiento** de datos personales, automatizado o
en papel organizado en ficheros. Tratar es cualquier operación: recoger,
registrar, consultar, usar, comunicar, conservar, suprimir…

En el territorio, se aplica:
- a los responsables y encargados **establecidos en la UE**, aunque traten
  los datos fuera, por ejemplo en servidores de EE. UU.;
- a los de fuera de la UE que **ofrezcan bienes o servicios** a personas en
  la UE o **controlen su comportamiento**.

No se aplica a las actividades exclusivamente personales o domésticas.

### Los actores

| Figura | Definición | Ejemplo |
|:--|:--|:--|
| **Interesado** | Persona física cuyos datos se tratan | El cliente de ACME que ejerce su derecho de acceso |
| **Responsable** | Decide los **fines y medios** del tratamiento | ACME respecto a sus clientes |
| **Encargado** | Trata los datos **por cuenta del responsable**, con un contrato del art. 28 | El *call center* de Valladolid que atiende a los clientes de ACME |
| **Corresponsables** | Deciden fines y medios conjuntamente | Dos empresas con una promoción común |
| **Subencargado** | Contratado por el encargado, con autorización del responsable | El proveedor de nube del *call center* |
| **Destinatario** | A quien se comunican los datos | Una entidad bancaria que cobra los recibos |

### Derechos del interesado

| Derecho | Qué permite | Ejemplo |
|:--|:--|:--|
| **Información** (arts. 13-14) | Saber, al recoger los datos, quién los trata, para qué, con qué base, cuánto tiempo y cómo ejercer los derechos | La cláusula informativa del contrato |
| **Acceso** (15) | Obtener confirmación y copia de los datos tratados | «¿Qué datos tenéis de mí?» |
| **Rectificación** (16) | Corregir datos inexactos | Comunicar a todos los proveedores la **nueva dirección** tras una mudanza |
| **Supresión** (17) | Borrar los datos cuando ya no son necesarios, se retira el consentimiento… («derecho al olvido») | Al darse de baja, que se borre todo salvo lo que la ley obliga a conservar |
| **Limitación** (18) | Congelar el tratamiento mientras se resuelve una reclamación | Datos impugnados por inexactos |
| **Portabilidad** (20) | Recibir los datos en formato estructurado o transmitirlos a otro responsable | Cambiar de operador llevándose el historial |
| **Oposición** (21) | Que dejen de tratar sus datos; frente a la **mercadotecnia directa** es absoluto | «No me llaméis más para ofertas» |
| **No ser objeto de decisiones automatizadas** (22) | Intervención humana en decisiones solo algorítmicas con efectos jurídicos | Denegación automática de un crédito |

Hay que responder en **un mes**, ampliable dos meses más en casos complejos.
La respuesta es **gratuita**: cobrar por atender los derechos es una
infracción.

Con la **oposición**, ACME deja de tratar los datos para ese fin, pero puede
conservarlos. Con la **supresión** solo puede guardar lo que la ley le obliga
(bloqueados).

### Registro de actividades de tratamiento (art. 30)

Es el inventario de los tratamientos. Contiene:
- responsable, corresponsable, representante y DPD;
- **finalidades**;
- **categorías de interesados y de datos**;
- destinatarios, incluidos los de terceros países;
- transferencias internacionales;
- plazos de supresión, cuando sea posible;
- descripción general de las **medidas de seguridad**.

Es obligatorio:
- para las organizaciones de **250 o más trabajadores**;
- y para cualquiera cuyo tratamiento entrañe riesgo, no sea ocasional o
  incluya categorías especiales, que en la práctica son casi todas.

Si se muestra a terceros, no se deben revelar detalles que comprometan la
seguridad.

Tres actividades de tratamiento de ACME:
- **gestión de clientes y facturación** (contrato y obligación legal);
- **atención al cliente** a través del *call center* (contrato, con el
  encargado como intermediario);
- **mercadotecnia** (interés legítimo para productos propios y
  consentimiento para los de terceros).

Otras posibles: recursos humanos, videovigilancia de la sede, conservación
de datos de tráfico.

### Medidas de seguridad (art. 32)

El RGPD **no impone una lista cerrada** de medidas, a diferencia del antiguo
reglamento de la LOPD de 1999. El responsable **evalúa el riesgo** para los
derechos y libertades y aplica las medidas **apropiadas**, según el estado de
la técnica, el coste y la naturaleza del tratamiento. El artículo cita la
**seudonimización y el cifrado**, la capacidad de garantizar la
confidencialidad, la integridad, la disponibilidad y la resiliencia, la
**restauración** tras un incidente y la **verificación periódica**.

Las Administraciones públicas aplican el **ENS**; las empresas pueden
apoyarse en la **ISO/IEC 27001/27002** o en la **27701** (privacidad).

| Técnicas | Organizativas |
|:--|:--|
| Antivirus, EDR, DLP, gestión de derechos (DRM) | Política de seguridad y cuerpo normativo |
| Cortafuegos y segmentación | Control de documentos y de la información confidencial |
| Protección del correo contra el *phishing* | Cláusulas de confidencialidad y seguridad con proveedores |
| Parches y actualizaciones | Política de control de accesos y mínimo privilegio |
| Cifrado de discos, ficheros y USB | Responsable de seguridad y DPD |
| Copias de seguridad probadas | Formación y concienciación |
| Seudonimización y anonimización | Auditorías periódicas |
| Borrado seguro | Procedimiento de gestión de brechas |
| Gestión centralizada de identidades y contraseñas, MFA | |

### Brechas de datos personales (arts. 33-34)

Una **brecha** es un incidente de seguridad, accidental o intencionado, en
formato digital o en papel, que causa la **destrucción, pérdida, alteración,
comunicación o acceso no autorizado** a datos personales.

- **Notificación a la autoridad**: en **72 horas** desde que se tiene
  constancia, salvo que sea **improbable que suponga un riesgo** para los
  derechos y libertades. Por ejemplo, si los datos estaban cifrados con una
  clave no comprometida, o anonimizados.
- **Comunicación a los afectados**: **sin dilación indebida** si el riesgo es
  **alto**, en lenguaje claro y con recomendaciones.
- **El encargado** no notifica a la autoridad: avisa **al responsable sin
  dilación** (art. 33.2), y es el responsable quien notifica.
- **Todas** las brechas se documentan internamente, incluso las que no se
  notifican.

En España se notifica a la **AEPD**:
- si el único establecimiento o el principal están en España;
- si la empresa tiene un representante en España;
- o si no tiene establecimiento en la UE y hay afectados en España.

Notificar a tiempo es una prueba de diligencia; no notificar es una
infracción.

### Transferencias internacionales (capítulo V)

Hay transferencia cuando los datos salen del **Espacio Económico Europeo**
(UE, Islandia, Liechtenstein y Noruega). Solo cabe:

1. Con una **decisión de adecuación** de la Comisión: Andorra, Argentina,
   Canadá (sector privado), Corea del Sur, Islas Feroe, Guernsey, Isla de
   Man, Israel, Japón, Jersey, Nueva Zelanda, Reino Unido, Suiza, Uruguay y
   **EE. UU.** para las empresas adheridas al **Data Privacy Framework**
   (2023). La lista cambia: consulta la vigente en la web de la Comisión.
2. Con **garantías adecuadas**:
   - **cláusulas contractuales tipo** de la Comisión;
   - **normas corporativas vinculantes**;
   - códigos de conducta o certificaciones con compromisos vinculantes;
   - instrumentos entre autoridades públicas.
3. Por **excepciones** puntuales (art. 49):
   - consentimiento explícito informado de los riesgos;
   - ejecución de un contrato con el interesado;
   - interés público importante;
   - reclamaciones judiciales;
   - interés vital;
   - registro público.

> **Corrección al material.** El material dice que «por lo general todas las
> transferencias deben ser notificadas y aprobadas por la AEPD». Con el RGPD
> **no** es así. Solo requieren **autorización** las basadas en **cláusulas
> contractuales ad hoc**, no aprobadas por la Comisión, o en **acuerdos
> administrativos** entre autoridades. Las demás vías no necesitan
> autorización. Australia, Chile o Marruecos no tienen decisión de
> adecuación.

### Autoridades de control

La **AEPD** supervisa la aplicación de la normativa en España. Además existen
autoridades autonómicas con competencia sobre su sector público:
- la **Autoritat Catalana de Protecció de Dades**;
- la **Autoridad Vasca de Protección de Datos**;
- el **Consejo de Transparencia y Protección de Datos de Andalucía**.

La AEPD no es, por tanto, la única autoridad.

Funciones de la autoridad de control:
- controlar y hacer aplicar la normativa;
- sensibilizar al público y a los responsables;
- asesorar al Parlamento y al Gobierno;
- atender reclamaciones e investigar;
- cooperar con las demás autoridades europeas;
- aprobar códigos de conducta y fomentar certificaciones;
- auditar;
- **sancionar**;
- proteger frente al **spam** y recibir las brechas de los operadores de
  comunicaciones.

### Sanciones

El **RGPD** (art. 83) fija dos niveles de multas, aplicando en cada caso el
**importe mayor**:

| Nivel | Infracciones | Multa máxima |
|:--|:--|:--|
| Art. 83.4 | Obligaciones del responsable y del encargado (seguridad, registro, EIPD, DPD, brechas, protección de datos desde el diseño…) | **10 millones de euros o el 2 %** de la facturación mundial anual |
| Art. 83.5 | **Principios** (art. 5), **bases de legitimación** (art. 6), consentimiento, categorías especiales, **derechos** de los interesados, transferencias, incumplir órdenes de la autoridad | **20 millones de euros o el 4 %** de la facturación mundial anual |

La **LOPDGDD** (arts. 72-74) clasifica las infracciones en **muy graves,
graves y leves**, **a efectos de la prescripción** (3, 2 y 1 años), y
detalla las conductas. Por ejemplo:
- muy graves: tratar datos sin base legal, vulnerar los principios, tratar
  categorías especiales sin excepción, usar los datos para otra finalidad;
- graves: no adoptar medidas de seguridad, no hacer una EIPD obligatoria, no
  notificar una brecha, no designar un DPD obligatorio, no tener contrato de
  encargo;
- leves: información incompleta al interesado, notificar una brecha tarde o
  de forma incompleta, no publicar los datos de contacto del DPD.

Para graduar la multa se tienen en cuenta la naturaleza, la gravedad y la
duración, la intencionalidad, las medidas tomadas para paliar el daño, la
reincidencia, la cooperación, las categorías de datos afectadas y los
beneficios obtenidos.

> **Corrección al material.** Las franjas que da el material para la LOPDGDD
> (hasta 40.000 €, de 40.001 a 300.000 €, de 300.001 € a 20 M€) son una
> mezcla de las de la **LOPD de 1999**, derogada, y el máximo del RGPD. Los
> importes los fija el **RGPD**; la LOPDGDD clasifica las infracciones y fija
> sus plazos de prescripción. A las Administraciones públicas no se les
> imponen multas: se les aperciben.
