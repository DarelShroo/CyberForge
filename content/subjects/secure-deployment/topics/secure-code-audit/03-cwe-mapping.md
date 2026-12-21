## Clasificar con CWE: la autopsia del minero

[CWE](#/biblioteca/conceptos/cwe) (*Common Weakness Enumeration*, de MITRE)
es el catálogo de **tipos de debilidad**. No confundir con
[CVE](#/biblioteca/conceptos/cve), que identifica una vulnerabilidad concreta
de un producto concreto, ni con [CVSS](#/biblioteca/conceptos/cvss), que
puntúa su gravedad. Un hallazgo del minero no tiene CVE (nadie lo ha
publicado), pero sí un CWE, y si se publicara recibiría un CVE con ese CWE y
una puntuación CVSS.

### La jerarquía de CWE

Cada entrada tiene un **nivel de abstracción**:

| Nivel | Qué es | Ejemplo |
|:--|:--|:--|
| **Pilar** | La idea más general | CWE-707 Improper Neutralization |
| **Clase** | Una familia, independiente del lenguaje | CWE-20 Improper Input Validation |
| **Base** | Una debilidad concreta, con detección y prevención propias | CWE-1284 Improper Validation of Specified Quantity in Input |
| **Variante** | Una base particularizada a una tecnología o contexto | CWE-144 Improper Neutralization of Line Delimiters |

Además, cada ficha indica su **uso para clasificar vulnerabilidades**
(*Vulnerability Mapping*): ALLOWED, ALLOWED-WITH-REVIEW, DISCOURAGED o
PROHIBITED. Las **categorías** y las **vistas** nunca se usan para clasificar.

### Las reglas de MITRE para clasificar

La guía oficial de MITRE (*CWE Root Cause Mapping Guidance*) se resume así:

1. **Clasifica la causa raíz, no el impacto.** «Denegación de servicio» o
   «saltarse la autenticación» describen lo que pasa; el CWE describe el
   error que lo permite.
2. **Usa el nivel base o variante siempre que sea posible.** Una clase solo
   si no hay ninguna base que encaje; un pilar, nunca.
3. **Respeta el uso de la ficha.** Si dice DISCOURAGED, busca entre sus
   hijos (pestaña *Relationships*).
4. **Pide una segunda opinión** a alguien con otro perfil.
5. Si no hay información suficiente para conocer la causa, no se fuerza un
   CWE: primero se investiga.

:::precision Tres CWE que casi siempre son una mala respuesta
- **CWE-20** (Improper Input Validation) es una **clase** marcada como
  DISCOURAGED: MITRE avisa de que se aplica a informes con poca información y
  pide usar un hijo concreto (CWE-1284, CWE-1286, CWE-1287…).
- **CWE-400** (Uncontrolled Resource Consumption) es una clase DISCOURAGED
  que suele describir el **impacto**; la causa suele ser CWE-770 u otra.
- **CWE-755** (Improper Handling of Exceptional Conditions) es una clase
  DISCOURAGED; su hijo de nivel base CWE-248 (Uncaught Exception) describe el
  caso en el que una excepción no se captura.
:::

### Dos ejemplos resueltos

**El prefijo vacío.** En el prototipo, `minar(..., prefijo="")` devuelve el
nonce 0 en el primer intento, porque toda cadena empieza por la cadena
vacía (`h.startswith("")` es `True`). El impacto es que se «mina» un bloque
sin trabajo. La causa: el prefijo es la **cantidad** de trabajo pedida y no se
valida. Primera idea, CWE-20; la ficha es DISCOURAGED y entre sus hijos está
**CWE-1284** (*Improper Validation of Specified Quantity in Input*), de nivel
base: el programa acepta una entrada que especifica una cantidad sin
comprobar que tiene las propiedades necesarias.

**La dificultad `00000000`.** Con ocho ceros, el trabajo esperado es
16⁸ ≈ 4.300 millones de hashes: horas de CPU sin que nada lo detenga. El
impacto es el consumo de recursos (CWE-400, DISCOURAGED). La causa: el
programa entrega CPU sin ningún límite de intentos ni de tiempo →
**CWE-770** (*Allocation of Resources Without Limits or Throttling*), base.

### Mapa de candidatos para el resto de la autopsia

Estas son las fichas que aparecen al investigar los demás escenarios. Tu
trabajo es reproducir cada uno y decidir cuál describe su causa raíz (puede
haber más de una defendible):

| CWE | Nombre | Nivel |
|:--|:--|:--|
| 93 | Improper Neutralization of CRLF Sequences | Base |
| 140 | Improper Neutralization of Delimiters | Base |
| 144 | Improper Neutralization of Line Delimiters | Variante |
| 178 | Improper Handling of Case Sensitivity | Base |
| 248 | Uncaught Exception | Base |
| 540 | Inclusion of Sensitive Information in Source Code | Base |
| 78 | Improper Neutralization of Special Elements used in an OS Command (antes «OS Command Injection») | Base |
| 798 | Use of Hard-coded Credentials | Base (ALLOWED-WITH-REVIEW) |
| 835 | Loop with Unreachable Exit Condition (bucle infinito) | Base |
| 1286 | Improper Validation of Syntactic Correctness of Input | Base |

:::avanzado Una causa, varias consecuencias
Con el prefijo `26A` el bucle nunca termina (CWE-835 describe esa
consecuencia en el código), pero la causa primera es que no se normaliza la
mayúscula (CWE-178). Con 65 ceros, la causa es una longitud imposible que no
se valida (CWE-1284). En un informe se clasifica la causa y se menciona la
cadena: «CWE-178 que conduce a CWE-835». MITRE modela estas cadenas con las
relaciones *CanPrecede* / *CanFollow*.
:::

### Del hallazgo a la ficha del informe

| Campo | Ejemplo (escenario del prefijo vacío) |
|:--|:--|
| Identificador | H2 |
| Versión | commit `a1b2c3d` (prototipo 0.9) |
| Reproducción | `python3 minero.py $D -p ""` |
| Observado | `Nonce: 0`, `Intentos: 1`: bloque «minado» sin trabajo |
| Esperado | Rechazo con código 2: el prefijo mínimo es de 3 caracteres |
| Causa raíz | `minar()` usa el prefijo sin validar (`minero.py`, función `minar`) |
| Clasificación | CWE-1284 · vulnerabilidad reproducible (anula la prueba de trabajo) |
| Corrección | Allowlist `[0-9a-f]{3,5}` con `re.fullmatch` tras normalizar |
| Prueba negativa | `test_h2_prefijo_sin_trabajo` |
