## Auditorías internas de cumplimiento

### Nivel de seguridad: de dónde se parte y adónde se va

Antes de implantar medidas hay que **conocer el nivel de seguridad
existente** y **fijar el nivel objetivo** que protege los procesos más
críticos: los escenarios de partida y de llegada, **AS IS** y **TO BE**.
El método para conocer el punto de partida es una **auditoría inicial**.

- **Qué se audita.** Los elementos tecnológicos (sistemas, ordenadores,
  routers) y los físicos (salas de servidores, control de acceso).
- **Quién audita.** Personal **cualificado**. Para casos concretos se
  contratan servicios especializados, como una auditoría forense tras una
  brecha, una botnet o un ransomware.
- **Para qué.** Obtener **evidencias** de cómo los sistemas cumplen los
  requisitos de seguridad, como foto del estado actual o como parte de un
  proceso de **mejora continua** o **kaizen** («el cambio es bueno»).

Ejemplos de servicios especializados de cumplimiento legal o normativo:

- el **RGPD**, Reglamento europeo de protección de datos;
- el **SGSI** según la norma **ISO/IEC 27001**, que fija los requisitos
  para establecer, implantar, mantener y mejorar un sistema de gestión de la
  seguridad de la información. La norma incluye la **auditoría interna**
  (9.2) y la **mejora continua** (10.2).

### Cómo se implanta una política de auditorías

1. **Detallar los elementos clave a auditar.** Es el **primer paso**:
   ficheros, bases de datos, páginas web, equipos, programas y servicios
   esenciales para el negocio.
2. **Revisar para cada activo** si dispone de:
   - sistemas antimalware;
   - gestión de permisos;
   - cumplimiento legal (*compliance*);
   - prevención de fraude y de fuga de datos;
   - sistema de actualizaciones;
   - monitorización de recursos.
3. **Elegir un esquema de mejora continua o un modelo de madurez**, para que
   cada auditoría produzca mejoras y no solo un informe.
4. **Auditorías legales** cuando la ley lo exija, por ejemplo el RGPD.
5. **Auditorías forenses** tras un incidente: causas, evidencias,
   responsabilidades y, si procede, denuncia.
6. **Procedimientos según el tipo de auditoría**, con el **registro de
   logs** y la forma de documentar los resultados:
   - test de penetración o hacking ético;
   - de red;
   - de seguridad perimetral;
   - web;
   - forense;
   - legal.
7. **Periodicidad.** Al menos **cada seis meses**, y de nuevo tras cualquier
   **cambio significativo** o tras implantar una medida relevante, para
   comprobar que cumple su objetivo.
8. **Analizar el resultado:**
   - identificar las causas del resultado desfavorable;
   - evaluar las medidas;
   - implantarlas y revisarlas.

### De la política al control verificable

Un control solo es auditable si su cumplimiento se puede **comprobar con
evidencias**:

| Control mal redactado | Control verificable | Evidencia |
|---|---|---|
| «Hay cortafuegos» | La entrada deniega por defecto | `nft list ruleset`: `policy drop` |
| «Se hacen copias» | Copia diaria que contiene la carpeta X | Ejecutar la copia y listar el `.tar.gz` |
| «Las contraseñas son seguras» | Ninguna vacía, caducidad de 90 días y longitud 12 | `/etc/shadow`, `chage -l`, `pwquality.conf` |
| «Los datos sensibles están protegidos» | Cifrados para la clave de auditoría | Descifrado de prueba con la clave privada |

El resultado se expresa por control (cumple o no cumple, con la evidencia)
y con un **grado de cumplimiento** (p. ej. 2/6). Repetir la misma auditoría
y comparar ese grado es la forma más sencilla de medir la mejora.

### Mejora continua y modelos de madurez

| Esquema | Idea | Ejemplo |
|---|---|---|
| **Mejora continua (PDCA)** | Ciclo **Planificar–Hacer–Verificar–Actuar** que no termina: cada auditoría es la fase de verificación | El ciclo en el que se apoya la ISO/IEC 27001 |
| **Modelo de madurez** | Niveles que describen lo establecida que está cada capacidad, de inexistente a optimizada | El modelo IMC de INCIBE (L0–L5) o modelos tipo CMMI (inicial, repetible, definido, gestionado, optimizado) |

Los dos se complementan. El modelo de madurez dice **en qué nivel** está
cada control y cuál es el objetivo. El ciclo PDCA es el **mecanismo** para
ir subiendo de nivel auditoría tras auditoría. Una pyme suele empezar con un
PDCA sencillo sobre sus controles críticos y adopta un modelo de madurez
cuando necesita comparar áreas o reportar a la dirección.
