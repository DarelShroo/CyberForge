## Análisis y gestión de riesgos

Toda actividad tiene riesgos: de cumplimiento, tecnológicos, físicos, de
salud… La **ISO 31000** (2009, revisada en **2018**) da directrices para que
organizaciones de cualquier tipo y tamaño gestionen **cualquier tipo de
riesgo**: de seguridad de la información, penales, de cumplimiento,
financieros… No es certificable: es una guía.

Según el material, la norma persigue estos objetivos:
- **crear y proteger valor** y ayudar a alcanzar los objetivos;
- **apoyar las decisiones** comparando alternativas;
- **gestionar la incertidumbre** cuando falta información;
- **mejorar continuamente** de forma dinámica e iterativa, atenta a los
  cambios.

### Conceptos

| Concepto | Definición | Ejemplo en ACME |
|:--|:--|:--|
| **Activo** | Recurso necesario para la actividad, cuya pérdida o deterioro supone un coste | Base de datos de 300.000 clientes |
| **Amenaza** | Circunstancia que, si ocurre, tiene consecuencias negativas | Filtración de datos, inspección de la AEPD |
| **Vulnerabilidad** | Debilidad de un activo o proceso | Sin registro de actividades de tratamiento |
| **Evento** | Ocurrencia o cambio de circunstancias | Un empleado envía la base de datos a su correo personal |
| **Impacto / consecuencia** | Efecto sobre un objetivo cuando una amenaza aprovecha una vulnerabilidad | Sanción, pérdida del contrato con el banco, daño reputacional |
| **Probabilidad** | Posibilidad de que ocurra | Media |
| **Riesgo** | Efecto de la incertidumbre sobre los objetivos (ISO 31000); en la práctica, **probabilidad × impacto** | Alto |
| **Control** | Medida que reduce la probabilidad o el impacto | Prevención de fuga de datos (DLP), formación, cifrado |

Las consecuencias pueden ser de muchos tipos:
- daños personales;
- pérdidas financieras;
- interrupción del servicio;
- pérdida de imagen o de reputación;
- menor rendimiento;
- sanciones;
- penas judiciales.

### El proceso

1. **Identificar.** Buscar las situaciones con efectos negativos: qué activos
   o procesos pueden fallar y ante qué amenazas. Se pregunta a los
   propietarios de los activos, a los usuarios y a expertos. En compliance se
   parte del **inventario de obligaciones**: cada obligación incumplida es una
   fuente de riesgo.
2. **Analizar y evaluar.** Estimar la probabilidad y el impacto de cada
   riesgo y su nivel. Después se compara con los criterios de la
   organización para decidir cuáles se tratan y en qué orden.
3. **Tratar.** Decidir qué se hace con cada riesgo.

Todo el proceso se acompaña de **comunicación y consulta**, **seguimiento y
revisión**, y **registro e informe**.

### Análisis cualitativo y cuantitativo

- **Cualitativo**: escalas de adjetivos (bajo, medio, alto). Es rápido y
  sirve sin datos históricos, pero es más subjetivo.
- **Cuantitativo**: valores numéricos. Por ejemplo, impacto en euros ×
  probabilidad anual = pérdida esperada. Necesita datos, pero permite
  **comparar y priorizar con más precisión** y justificar el coste de los
  controles.

Lo habitual es un **semicuantitativo**: escalas de 1 a 5 para probabilidad e
impacto, multiplicadas.

### Mapa de riesgos

El **mapa de riesgos** (o matriz de calor) sitúa cada riesgo según su
probabilidad y su impacto. Así se ve de un vistazo qué priorizar.

| Probabilidad \ Impacto | 1 Muy bajo | 2 Bajo | 3 Medio | 4 Alto | 5 Muy alto |
|:--|:--:|:--:|:--:|:--:|:--:|
| **5 Casi segura** | 5 Medio | 10 Alto | 15 Alto | 20 Crítico | 25 Crítico |
| **4 Probable** | 4 Bajo | 8 Medio | 12 Alto | 16 Crítico | 20 Crítico |
| **3 Posible** | 3 Bajo | 6 Medio | 9 Medio | 12 Alto | 15 Alto |
| **2 Improbable** | 2 Bajo | 4 Bajo | 6 Medio | 8 Medio | 10 Alto |
| **1 Rara** | 1 Bajo | 2 Bajo | 3 Bajo | 4 Bajo | 5 Medio |

Ejemplo del material: una amenaza con un impacto del **10 % del
presupuesto** y una probabilidad del **82 %**. El impacto es alto para
cualquier organización y la probabilidad, muy alta, así que el riesgo es
**alto**.

Se **priorizan los riesgos altos**, que son la mayor amenaza. A igualdad de
nivel, primero los que se mitigan antes.

### Tratamiento

| Opción | Qué se hace | Ejemplo |
|:--|:--|:--|
| **Evitar / eliminar** | Dejar la actividad que genera el riesgo | ACME decide **no** financiar móviles a plazos por el riesgo financiero y regulatorio |
| **Reducir / mitigar** | Controles que bajan la probabilidad o el impacto | Formación, cifrado, revisión de contratos |
| **Transferir / compartir** | Pasar el impacto económico a un tercero | **Póliza de ciberriesgos**; los superpetroleros se aseguran mediante consorcios de aseguradoras, que **comparten** el riesgo |
| **Aceptar / asumir** | **No hacer nada**, de forma consciente y documentada | Riesgo bajo, o un control que costaría más que el daño |

El nivel de riesgo que la organización está dispuesta a aceptar es su
**apetito de riesgo**. El riesgo que queda después de aplicar los controles es
el **riesgo residual**, y debe quedar por debajo del apetito.

Transferir **no transfiere la responsabilidad legal**: el seguro paga, pero
la empresa sigue siendo la responsable ante la AEPD o un juez. Las multas
administrativas, además, no suelen ser asegurables.
