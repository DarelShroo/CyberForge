## Privacidad desde el diseño y por defecto

Tradicionalmente se diseñaba la funcionalidad y la seguridad se añadía al
final. El **art. 25 RGPD** obliga a hacerlo al revés:
- **desde el diseño**: al decidir los medios del tratamiento, y durante el
  propio tratamiento, se aplican las medidas técnicas y organizativas que
  hacen efectivos los principios;
- **por defecto**: la configuración inicial trata **solo los datos
  necesarios** para cada fin, en cantidad, extensión, plazo de conservación y
  accesibilidad. Los datos no deben quedar accesibles a un número
  indeterminado de personas sin que el interesado intervenga.

### Los siete principios

Proceden de Ann Cavoukian y los recoge la AEPD:

1. **Proactivo, no reactivo; preventivo, no correctivo**: anticipar los
   riesgos antes de que se materialicen.
2. **Privacidad como configuración predeterminada**: si el usuario no hace
   nada, su privacidad está protegida. En la práctica:
   - recoger solo lo necesario para el fin;
   - usar los datos solo para ese fin;
   - **acceso según la necesidad de conocer** (*need to know*), con perfiles
     diferenciados;
   - **plazos de conservación** estrictos y automatizados;
   - barreras que impidan cruzar fuentes de datos sin autorización.
3. **Privacidad incorporada en el diseño**, como requisito no funcional desde
   el principio, no como un añadido.
4. **Funcionalidad total, «todos ganan»**: privacidad y funcionalidad no se
   excluyen.
5. **Seguridad en todo el ciclo de vida**, desde la recogida hasta la
   supresión.
6. **Visibilidad y transparencia**: poder demostrarlo ante la AEPD y los
   clientes.
7. **Respeto por el usuario**: un enfoque centrado en la persona, con el
   máximo nivel de protección por defecto.

### Objetivos de privacidad

Complementan a la confidencialidad, la integridad y la disponibilidad:

| Objetivo | Protege | Contra |
|:--|:--|:--|
| **Desvinculación** (*unlinkability*) | Limitación de la finalidad, minimización, conservación | La creación de perfiles cruzando conjuntos de datos |
| **Transparencia** | Lealtad y transparencia | Tratamientos opacos |
| **Control** (*intervenability*) | Exactitud y responsabilidad proactiva | Que el interesado no pueda ejercer sus derechos |

### Las ocho estrategias de diseño

Son las estrategias de Hoepman, recogidas por la AEPD:

| Estrategia | Idea | Ejemplo |
|:--|:--|:--|
| **Minimizar** | Recoger y tratar lo mínimo | No pedir la fecha de nacimiento si basta con saber que el cliente es mayor de edad |
| **Ocultar** | Limitar la exposición | Cifrado, seudonimización, mostrar solo los cuatro últimos dígitos de la cuenta |
| **Separar** | Contextos de tratamiento independientes | Facturación y mercadotecnia en sistemas distintos |
| **Abstraer** | Menos detalle y más agregación | Código postal en lugar de dirección; estadísticas en lugar de registros |
| **Informar** | Que el interesado sepa qué, para qué y a quién | Cláusulas por capas, avisos en el momento de la recogida |
| **Controlar** | Que el interesado decida | Panel de privacidad para ejercer derechos y retirar consentimientos |
| **Cumplir** | Marco de gobierno y política | Política de protección de datos aprobada por la dirección, roles |
| **Demostrar** | Poder probarlo | Registros, auditorías, registro de consentimientos |

Las **PET** (*Privacy Enhancing Technologies*) son tecnologías que aplican
estas estrategias:
- seudonimización y anonimización (k-anonimato, privacidad diferencial);
- cifrado;
- bloqueadores de rastreo;
- gestores de consentimiento;
- gestión de identidades y permisos.

### Herramientas corporativas configuradas por defecto

Para «configurar las herramientas corporativas contemplando el cumplimiento
por defecto»:

| Herramienta | Configuración por defecto |
|:--|:--|
| CRM | Solo los campos necesarios; los campos libres desaconsejados; acceso por rol; borrado o bloqueo automático al vencer el plazo |
| Correo y almacenamiento en la nube | Etiquetas de clasificación, DLP que avisa al enviar DNI o IBAN fuera de la empresa, enlaces compartidos que caducan, retención configurada |
| Web | Banner de cookies con «Rechazar» tan visible como «Aceptar», sin casillas premarcadas, analítica sin cookies o anonimizada |
| Formularios | Casilla de comunicaciones comerciales sin marcar; información por capas |
| Registros (*logs*) | Sin datos personales innecesarios; seudonimizar las IP si no hacen falta completas; retención limitada |
| Copias de seguridad | Cifradas, con plazo de retención y procedimiento para respetar las supresiones |
| Videovigilancia | Conservación máxima de **un mes** (art. 22 LOPDGDD); cartel informativo; sin enfocar la vía pública más de lo imprescindible |
