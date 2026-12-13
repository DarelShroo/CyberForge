## Requisitos de verificación según el nivel

El ASVS 4.0.3 agrupa los requisitos en catorce capítulos de controles:

| Capítulo | Control | Ejemplo de requisito (nivel) |
|:--|:--|:--|
| **V1** | Arquitectura, diseño y modelado de amenazas | 1.1.2 Modelado de amenazas en cada cambio de diseño (L2) |
| **V2** | Autenticación | 2.1.1 Contraseñas de al menos 12 caracteres (L1) |
| **V3** | Gestión de sesiones | 3.4.1 Cookies de sesión con el atributo `Secure` (L1) |
| **V4** | Control de acceso | 4.2.1 Protección frente a IDOR (L1) |
| **V5** | Validación, saneamiento y codificación | 5.3.4 Consultas parametrizadas (L1) |
| **V6** | Criptografía en el almacenamiento | 6.2.2 Algoritmos criptográficos aprobados (L2) |
| **V7** | Gestión de errores y registro | 7.1.1 No registrar credenciales ni datos de pago (L1) |
| **V8** | Protección de datos | 8.3.1 Datos sensibles en el cuerpo o las cabeceras, nunca en la URL (L1) |
| **V9** | Comunicaciones | 9.1.1 TLS en todas las conexiones, sin caer a texto claro (L1) |
| **V10** | Código malicioso | Integridad del código, sin puertas traseras ni «bombas lógicas» |
| **V11** | Lógica de negocio | Flujos en orden, límites a acciones automatizadas |
| **V12** | Archivos y recursos | Subidas de ficheros, rutas |
| **V13** | Servicios web y API | REST, SOAP, GraphQL |
| **V14** | Configuración | 14.2.1 Componentes actualizados (L1); 14.3.2 Sin modo de depuración en producción (L1) |

### Cómo se lee un requisito

Cada requisito tiene un identificador **capítulo.sección.requisito** y, en su
fila, en qué **niveles** aplica y su categoría **CWE** (el tipo de debilidad
que previene). Ejemplo, el que pide la tarea:

| | `v4.0.3-5.3.4` |
|:--|:--|
| **Capítulo y sección** | V5 Validación, saneamiento y codificación → 5.3 Codificación de salida y prevención de inyecciones |
| **Requisito** | Verificar que la selección de datos o las consultas a la base de datos (SQL, HQL, ORM, NoSQL) usan **consultas parametrizadas**, ORM o *frameworks* de entidades, o están protegidas de otra forma frente a la inyección |
| **Niveles** | L1, L2 y L3 |
| **CWE** | **CWE-89**: neutralización incorrecta de elementos especiales usados en una orden SQL (inyección SQL) |

Para cada nivel, el estándar marca qué requisitos de cada capítulo hay que
cumplir. Algunos solo aparecen en L2 o L3 porque no se pueden comprobar
desde fuera: por ejemplo, **2.4.1** (contraseñas guardadas con una función de
derivación resistente a ataques sin conexión, con sal) es L2 y L3.

### Del dato al nivel

| Aplicación | Nivel razonable | Por qué |
|:--|:--|:--|
| Web informativa de una panadería, sin cuentas | L1 | No guarda datos sensibles |
| Tienda en línea con cuentas de clientes y direcciones | L2 | Datos personales; el pago suele delegarse en una pasarela |
| Intranet de RR. HH. con nóminas | L2 | Datos personales y económicos de empleados |
| Banca en línea, historia clínica, control industrial | L3 | Transacciones de alto valor, datos de salud, seguridad física |

La relación es **según el tipo de dato** y su impacto, no según el volumen:
una aplicación con muchos datos públicos puede quedarse en L1 y una pequeña
con historias clínicas necesita L3.
