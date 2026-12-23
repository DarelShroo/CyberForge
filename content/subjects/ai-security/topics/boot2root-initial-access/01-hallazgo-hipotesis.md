## De hallazgo a hipótesis

Un **hallazgo** es un dato observado: «el servidor responde con cabeceras de
Drupal 7» o «el fichero `CHANGELOG.txt` indica la versión 7.x». Una
**hipótesis** es la vulnerabilidad candidata que ese dato sugiere, todavía sin
confirmar. Entre una cosa y otra hay un trabajo de contraste que no se puede
saltar.

### De la versión al CVE

Con una versión de software identificada, el paso siguiente es buscar
vulnerabilidades conocidas para esa versión:

- **[`searchsploit`](#/biblioteca/conceptos/searchsploit)** consulta, sin
  salir a Internet, una copia local del catálogo de
  [Exploit-DB](#/biblioteca/conceptos/exploit-db). Admite buscar por producto
  y versión (`searchsploit drupal`) o directamente por identificador
  (`searchsploit cve-2018-7600`), y lista las entradas con su ruta local y su
  posible identificador [CVE](#/biblioteca/conceptos/cve).
- El **NVD** (*National Vulnerability Database*) es la fuente pública de
  referencia para un CVE concreto: descripción, versiones afectadas,
  referencias externas y puntuación [CVSS](#/biblioteca/conceptos/cvss).
- Un resultado de `searchsploit` es una **pista**, no una prueba. El nombre de
  un fichero de exploit no demuestra que el objetivo sea vulnerable: hay que
  leer qué condiciones exige antes de intentar nada.

### Condiciones de explotación

Cada CVE tiene su propia letra pequeña. Antes de dar por buena una hipótesis,
se comprueban al menos:

- **Rango de versiones afectadas** exacto (no «Drupal 7» en general, sino
  «anterior a la versión que corrige el fallo»).
- **Requisitos de acceso**: ¿hace falta estar autenticado?, ¿un rol concreto?,
  ¿un módulo opcional activado?
- **Superficie expuesta**: ¿el endpoint vulnerable es alcanzable desde donde
  estás, o está detrás de autenticación, un proxy o un cortafuegos?
- **Parches o mitigaciones** que pudieran neutralizar el fallo aunque la
  versión «parezca» vulnerable (backports, módulos de seguridad).

### Descartar falsos positivos

Una herramienta —o una IA— puede señalar una vulnerabilidad que no aplica: una
versión mal leída, un *banner* desactualizado, una coincidencia de texto sin
relación real. Tratar cada hipótesis como un
[falso positivo](#/biblioteca/conceptos/falso-positivo) mientras no se
demuestre lo contrario evita perder tiempo persiguiendo fantasmas y, peor,
evita lanzar una explotación real sobre una suposición.

La disciplina es siempre la misma: **observar → relacionar con un CVE →
comprobar condiciones → validar con evidencia → concluir**. Ninguna fase
sustituye a la siguiente.

:::precision `searchsploit` no ejecuta nada
`searchsploit` busca y copia código de prueba de concepto; no lo ejecuta ni
comprueba si el objetivo es vulnerable. La validación real es un paso aparte,
deliberado y contra el objetivo autorizado.
:::
