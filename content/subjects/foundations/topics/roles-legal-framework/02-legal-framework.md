## Marco legal español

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
CyberForge se hacen en un entorno local y aislado. Cómo se documenta esa
autorización se explica en la sección siguiente, «Reglas de compromiso».

:::ampliacion Otros artículos relacionados
- **197.1 y 197 bis.2**: interceptar transmisiones de datos no públicas
  (por ejemplo, capturar el tráfico de una red ajena) sin autorización.
- **197 ter**: producir, adquirir o facilitar a terceros programas o
  contraseñas **concebidos para** cometer esos delitos. Las herramientas de
  seguridad no son ilegales por sí mismas; lo es su uso o su difusión con
  ese fin.
:::

### Ecosistema institucional

| Organismo / norma | Papel |
|:--|:--|
| **INCIBE-CERT** | Equipo de respuesta a incidentes de referencia para **ciudadanos y empresas** (entidades privadas) en España |
| **CCN-CERT** | Equipo de respuesta a incidentes del **sector público**; publica las guías CCN-STIC |
| **AEPD** | Agencia Española de Protección de Datos: autoridad de control del **RGPD** en España |
| **RGPD** | Reglamento General de Protección de Datos (UE): obligaciones de quien trata **datos personales** |
| **ENS** | Esquema Nacional de Seguridad (Real Decreto 311/2022): medidas de seguridad obligatorias para el **sector público** y sus proveedores, con tres categorías de sistema (básica, media y alta) |
| **ISO/IEC 27001** | Norma internacional **voluntaria y certificable** para implantar un sistema de gestión de la seguridad de la información (SGSI) |
| **Reglamento de IA** (*EU AI Act*) | Reglamento (UE) 2024/1689: reglas para los sistemas de inteligencia artificial según su riesgo |

### ISO/IEC 27001

Es la norma de referencia para **gestionar** la seguridad, no solo para
aplicar controles técnicos. Una organización certificada demuestra ante
clientes y auditores que:

1. ha definido el **alcance** de su SGSI y una política de seguridad;
2. **analiza y trata sus riesgos** de forma periódica (lo visto en
   [riesgo y resiliencia](#/asignaturas/foundations/temas/risk-resilience));
3. aplica los controles que necesita entre los **93 del anexo A** (versión
   de 2022), agrupados en cuatro temas: **organizativos** (37),
   **de personas** (8), **físicos** (14) y **tecnológicos** (34), y justifica
   en la **declaración de aplicabilidad** los que excluye;
4. **mejora de forma continua** (ciclo planificar-hacer-verificar-actuar),
   con auditorías internas y revisiones de la dirección.

La norma **ISO/IEC 27002** desarrolla cómo aplicar cada control. A
diferencia del ENS, nadie está obligado a certificarse en ISO 27001, aunque
muchos clientes lo exigen en sus contratos.

:::ampliacion Reglamento europeo de inteligencia artificial
El **Reglamento (UE) 2024/1689** entró en vigor en agosto de 2024 y se
aplica de forma escalonada. Clasifica los sistemas de IA por su riesgo:

| Riesgo | Ejemplos | Consecuencia |
|:--|:--|:--|
| **Inaceptable** | Puntuación social de las personas, manipulación que causa daño | **Prohibidos** |
| **Alto** | IA en selección de personal, en infraestructuras críticas o para evaluar la solvencia | Obligaciones estrictas: gestión de riesgos, datos de calidad, supervisión humana, registros y **ciberseguridad** |
| **Limitado** | *Chatbots*, contenido generado (*deepfakes*) | **Transparencia**: avisar de que se interactúa con una IA o de que el contenido es sintético |
| **Mínimo** | Filtros de *spam*, videojuegos | Sin obligaciones específicas |

Para la ciberseguridad importa en dos sentidos: los sistemas de alto riesgo
deben ser **robustos y resistentes a ataques** (envenenamiento de datos,
entradas manipuladas), y los *deepfakes* de voz y vídeo usados en
ingeniería social deben, cuando se generan legalmente, ir marcados como
sintéticos. En España la supervisión corresponde a la **AESIA** (Agencia
Española de Supervisión de la Inteligencia Artificial).
:::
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

Si el riesgo para las personas es **alto** (por ejemplo, datos de salud o
bancarios), además hay que **comunicárselo a los afectados** sin dilación
(artículo 34 del RGPD).

### Quién notifica qué y a quién

| Situación | A quién | Plazo | Norma |
|:--|:--|:--|:--|
| Brecha de **datos personales** con riesgo | AEPD (y a los afectados si el riesgo es alto) | 72 horas | RGPD, arts. 33 y 34 |
| Incidente en un sistema del **sector público** | CCN-CERT | Según su gravedad | ENS |
| Incidente significativo en una **entidad esencial o importante** (energía, transporte, salud, banca, infraestructura digital…) | CSIRT de referencia: INCIBE-CERT (privadas) o CCN-CERT (públicas) | Alerta temprana en 24 horas, notificación en 72 horas e informe final en un mes | Directiva NIS2 y su transposición |
| Incidente en una **pyme o un particular** | INCIBE-CERT (o la línea 017 de INCIBE para pedir ayuda) | Voluntario | — |
| Posible **delito** (extorsión, robo de datos) | Policía Nacional o Guardia Civil (denuncia) | Cuanto antes, para conservar evidencias | — |

Un mismo incidente puede activar varias obligaciones a la vez: un
*ransomware* en un hospital público con robo de historiales afecta al RGPD,
al ENS y a NIS2.
