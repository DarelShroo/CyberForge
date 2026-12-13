## ASVS: comprobaciones de seguridad de las aplicaciones

El Top 10 dice **qué** riesgos importan; el **ASVS** (*Application Security
Verification Standard*, estándar de verificación de seguridad de
aplicaciones) dice **qué comprobar** para estar protegido. Es otro proyecto de
OWASP, hecho por la comunidad, que da:

- a quien **prueba**, una base para verificar los controles técnicos de
  seguridad de una aplicación web;
- a quien **desarrolla**, una lista de requisitos para construirla de forma
  segura.

### Objetivos

1. **Ayudar** a las organizaciones a desarrollar y mantener aplicaciones
   seguras.
2. **Alinear** las necesidades y las ofertas de los servicios de seguridad,
   los proveedores de herramientas y los clientes: todos hablan del mismo
   requisito con el mismo identificador.

Los requisitos se pensaron para usarse como:

| Uso | Para qué |
|:--|:--|
| **Métrica** | Medir el grado de confianza que merece una aplicación |
| **Guía** | Saber qué incorporar a los controles de seguridad al desarrollar |
| **Requisito de compra** | Exigir en un contrato el nivel de verificación del software que se encarga o se compra |

### Los tres niveles

| Nivel | Para qué aplicaciones | Cómo se verifica |
|:--|:--|:--|
| **L1** | **Todas**: es el **mínimo**. Se protege de vulnerabilidades fáciles de descubrir y explotar (las del Top 10) | Puede probarse sin el código (caja negra), con herramientas o a mano |
| **L2** | Las que manejan **datos sensibles** que requieren protección. Es el nivel **recomendado para la mayoría** | Requiere documentación, código y acceso al equipo de desarrollo |
| **L3** | Las **más críticas**: transacciones de alto valor, datos médicos, infraestructuras críticas, o cualquiera que exija la máxima confianza | Además, análisis profundo de arquitectura, código y pruebas |

Los niveles son **acumulativos**: L2 incluye todo L1, y L3 todo L2.

> **Error frecuente.** «Las aplicaciones de nivel 1 no tienen que cumplir
> ningún requisito.» Falso: el nivel 1 es el mínimo que **toda** aplicación
> debería cumplir.

El nivel no depende del tamaño ni del lenguaje, sino de **los datos que
maneja la aplicación y de su entorno** (qué pasa si falla, quién la ataca).
Más nivel implica controles más rigurosos y, por tanto, más tiempo y coste de
desarrollo y pruebas, algo que hay que prever al aceptar un encargo.

### Versión

El material trabaja con **ASVS 4.0.3** (2021), la que incluye como material
complementario. La **versión 5.0**, anunciada en el material, se publicó en
mayo de 2025 (ampliación de CyberForge): reorganiza los capítulos y
renumera los requisitos. Por eso los identificadores se citan **con la
versión**: `v4.0.3-5.3.4`.
