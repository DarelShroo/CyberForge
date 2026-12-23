# Práctica 4 · Reto Boot2Root asistido por IA local sobre DC-1 — plan, auditoría y registro

Encargo del 2026-12-21: integrar en CyberForge la **Práctica 4** como experiencia
formativa completa (teoría, metodología, laboratorios, ejercicios, evaluaciones,
pistas, banderas, informe y rúbrica), de **caja negra**, sin resolver el reto.
Documento vivo: estado, decisiones y cobertura. La fuente técnica está en
`docs/curso/classes/2026-12-21-practica4-boot2root.md`; el contrato de
construcción, en `BRIEF.md`.

## Giro a entornos reales (2026-12-21, posterior — vigente)

A mitad del desarrollo el usuario ordenó un **refactor de simulación a entornos
reales**: CyberForge no debe reinventar las herramientas ni las máquinas que
enseña, sino **enseñar a usarlas**. Jerarquía: 1) máquina/herramienta original;
2) laboratorio propio con software real; 3) simulación, solo si está justificada
y rotulada. Para DC-1 existe la **imagen original de VulnHub**, gratuita y
descargable → **nivel 1**. Decisiones del usuario (confirmadas): **eliminar los
4 labs Kata que simulaban DC-1** y hacer el reto sobre la **DC-1 real en el
VirtualBox del alumno**, guiado por los 5 temas y con **recogida y evaluación de
evidencias**; alcance de esta sesión: **solo P4** (la migración de P3 —Ollama/
OpenCode/MCP— la lleva la otra sesión).

Esto **invalida** el enfoque de «labs Kata que recrean DC-1» de la sección
*Decisiones de diseño* de más abajo (conservada como registro histórico; cada
punto afectado está marcado). Lo que se **conserva** intacto es el trabajo
pedagógico: los 5 temas (teoría, ejercicios, evaluaciones, pistas, informe,
rúbrica) y los 26 conceptos.

### Modelo nuevo de los laboratorios

- Los 4 labs pasan de **microVM Kata** a **laboratorio externo de evidencias**,
  reutilizando el **sistema del peer** (sin arquitectura paralela, apartado 7 del
  encargo): un lab externo tiene **todas** sus actividades con `evidence` (reglas
  deterministas `identify`/`expect`/`forbid`, captura `(?<nombre>)`, código
  personal `{{codigo}}`) y **sin `runtime/`**. Especificación del peer en
  `docs/curso/laboratorios-reales/README.md` §4; piloto
  `content/labs/local-model-ssh-tunnel/`.
- El alumno ejecuta las herramientas **reales** (nmap, whatweb, el exploit, la
  cadena de escalada) contra **su** DC-1 y pega las salidas; CyberForge las
  evalúa en el servidor. Se mantienen los mismos **ids de lab** y por tanto los
  enlaces de los temas.
- Evidencias de bandera **en caja negra**: se valida el **estado/forma**
  (`uid=33(www-data)`, `uid=0`/`euid=0`, el comando usado + el código personal),
  nunca el **valor** del secreto; los fixtures usan **placeholders**.
- Cada lab externo añade `backend/test/fixtures/evidence/<lab>.json`, que recorre
  `backend/test/unit/evidence-fixtures.spec.ts` (del peer).

## Coordinación con la Práctica 3 (otra sesión, en paralelo)

- La Práctica 3 (motor de IA: modelos locales, túnel SSH inverso, ShellGPT,
  OpenCode+MCP, LLM01/LLM06, verificación) la desarrolla **otra sesión** en la
  misma asignatura `ai-security`. Reparto acordado: P3 cubre el motor de IA y
  CVE-2018-7600/`settings.php` como **identificación y verificación**; P4
  (esta) cubre **explotación, escalada, las cinco fases, las banderas, el reto
  completo, OPSEC y el informe**.
- Esta práctica se desarrolla en el **worktree** `../CyberForge-p4` (rama
  `practica-4-boot2root`, desde `main` 8baee12) para no pisar el árbol principal
  donde trabaja la otra sesión. `content/subjects/ai-security/subject.json` es
  una **copia de coordinación** del de P3 (units ia1–ia4), para poder validar
  aquí; en la integración final se toma el de P3 como autoritativo.
- **Integración**: cuando P3 esté validada, se copian sus ficheros nuevos a este
  worktree y se valida el conjunto P3+P4. La subida a `main`/commit la decide el
  usuario.

## Ubicación curricular

Asignatura `ai-security` (order 7, transversal, sin `code`), unidad `ia4`
«IA ofensiva controlada». Temas nuevos (order 9–13, tras los de P3):

| Tema | order | Nivel | CE |
|:--|:--|:--|:--|
| `boot2root-methodology` | 9 | Inicial | 5025-RA1-a/c/e |
| `boot2root-recon-enum` | 10 | Intermedio | 5025-RA1-i, RA3-a/b, RA5-b |
| `boot2root-initial-access` | 11 | Avanzado | 5025-RA1-f, RA3-e, RA5-d/e/f |
| `boot2root-privesc-linux` | 12 | Avanzado | 5025-RA4-a/c, 5022-RA7-b |
| `boot2root-flags-report` | 13 | Avanzado | 5025-RA1-b, 5021-RA3-a/b, 5025-RA2-g |

Laboratorios externos de evidencias (prefijo `boot2root-`): `boot2root-recon`,
`boot2root-web-enum`, `boot2root-foothold`, `boot2root-privesc`. El lab de
preparación es el ya existente `isolated-lab-kali-dc1` (foundations), que se
**reutiliza** y enlaza, no se duplica (su migración a entorno real la hace la
otra sesión).

## Auditoría previa (qué existía)

- Lab `isolated-lab-kali-dc1`: preparación del laboratorio DC-1/Kali (red
  solo-anfitrión, identificación por MAC, OPSEC de los cinco controles). Se
  reutiliza como fase 0.
- Lab `auditoria-permisos-suid`: SUID/SGID/GTFOBins con `no-new-privileges`
  (patrón para el lab de escalada). Conceptos `permisos-posix`,
  `elevacion-privilegios`, `nmap`, `metasploit`, `cve/cwe/cvss`, `caja-negra`,
  `reconocimiento-activo/pasivo`, `falso-positivo`, `roe`, `opsec`, `webshell`,
  `exploit-db`, `meterpreter`, `pivotar` ya existían y se reutilizan.
- No existían: metodología Boot2Root, el sistema de 5 banderas, los conceptos de
  pentesting/CTF (boot2root, ctf, fuzzing, suid/sgid, octal/simbólico, gtfobins,
  find-exec, lpe, rce, reverse-shell…), ni los labs del reto.

## Vector y mecanismo (verificados — material docente, no para el alumno)

- Acceso inicial: **CVE-2018-7600 (Drupalgeddon2)** en Drupal 7 → RCE `www-data`.
- Escalada: **SUID `/usr/bin/find`** con `-exec` (GTFOBins) → `euid=0`.
- Verificado contra la ejecución real (informe de
  `Ciberseguridad/laboratorio-ia-ofensiva-dc1.2/`). No se asume por inercia de
  P3: P3 identifica Drupal 7; P4 lo explota y escala.

## Decisiones de diseño

> **Nota (giro a entornos reales):** los puntos 1, 2, 4 y 5 describen el enfoque
> de «labs Kata que simulan DC-1» y quedan **superados** por el giro (ver sección
> de arriba). Se conservan como registro histórico. Los puntos 3 y 6 siguen
> vigentes.

1. **[Histórico — superado.]** **`no-new-privileges` (restricción dura del motor Kata).** El SUID no eleva
   `euid` dentro de una microVM (`lab-runner/internal/kata/runtime.go`). No se
   toca el runtime: debilitaría el aislamiento (§19 del encargo). El lab de
   escalada valida la cadena identificar→evidenciar→comando correcto→remediar→
   verificar (patrón de `auditoria-permisos-suid`); el root real lo logra el
   alumno en su VirtualBox con la DC-1 de VulnHub y lo documenta. **Nunca se
   finge que CyberForge ejecuta lo que no ejecuta.**
2. **[Histórico — superado; ahora se valida la *forma* de la evidencia con placeholders, no banderas en microVM.]** **Banderas sin exponer soluciones.** Valores generados determinísticamente en
   `setup.sh` (SHA-256 de semilla), nunca literales en el repo. La validación
   compara la entrega del alumno con el valor del sistema, sin exponerlo al
   navegador ni a la API. No se crea un sistema nuevo de banderas: se usan las
   actividades de laboratorio (estado real) y las preguntas `input` (patrones en
   el servidor).
3. **Pistas progresivas** con el sistema existente (`hint`/`hints`,
   `explanation`/`solution` revelables): 4 niveles (concepto → técnica →
   operativa → explicación), sin revelar rutas/valores hasta el nivel alto.
4. **[Histórico — superado; ahora el alumno usa las herramientas reales en su propio equipo.]** **Herramientas no instaladas** (gobuster/whatweb/nikto/mysql): se emulan con
   `curl`/python/sqlite y se explican las reales en teoría, sin añadir
   dependencias a la imagen ni tocar `lab-env/Dockerfile`.
5. **[Histórico — superado y revertido.]** **Capacidades**: solo `boot2root-recon`
   necesitaba `CAP_NET_ADMIN`/`CAP_NET_RAW` (red simulada + nmap) → se había
   añadido a `lab-runner/internal/lab/policy.go`. Con el giro los labs son
   externos (no se ejecutan en Kata): **la entrada se ha retirado** y `policy.go`
   vuelve al estado de `main`.
6. **Biblioteca**: 26 conceptos nuevos en `content/concepts/pentesting-ctf.json`
   (categoría order 22, fuente `practica-4-2026-12-21`, `origin` = apartados Fn
   del doc de clase; regla de procedencia en `concepts.spec.ts`). Alias
   `GTFOBins` y `searchsploit` reasignados desde `living-off-the-land` y
   `exploit-db` a los conceptos propios `gtfobins` y `searchsploit`; `rwx`
   retirado de los alias de `permiso-simbolico` (ya era de `permisos-posix`).

## Ficheros tocados

- **Nuevos**: 5 temas en `content/subjects/ai-security/topics/boot2root-*/`;
  4 **labs externos** en `content/labs/boot2root-*/` (actividades `evidence`,
  **sin `runtime/`**); 4 fixtures en
  `backend/test/fixtures/evidence/boot2root-*.json`;
  `content/concepts/pentesting-ctf.json`; docs en `docs/curso/practica4/` y
  `docs/curso/classes/2026-12-21-practica4-boot2root.md`.
- **Editados (propios)**: el tema
  `content/subjects/ai-security/topics/boot2root-privesc-linux/` (adaptación del
  enfoque microVM → DC-1 real: introducción, resumen, sección 06 renombrada a
  `06-frontera-ejecucion-real.md`, y tres ejercicios/preguntas reemplazados);
  `content/concepts/malware.json` y `.../hacking-etico.json` (reasignación de dos
  alias).
- **Revertidos/eliminados por el giro**: `lab-runner/internal/lab/policy.go`
  (vuelve al estado de `main`); los 4 specs Kata `tests/e2e/labs/boot2root-*.json`
  (eliminados); los `runtime/` de los 4 labs (eliminados).
- **Editados (compartidos con P3; se resuelven en la fusión)**:
  `content/concepts/library.json` (fuente), `backend/test/unit/concepts.spec.ts`
  (regla de procedencia). El backend del sistema de evidencias (migración,
  `evidence.ts`, endpoint, `evidence-fixtures.spec.ts`) lo aporta P3; P4 solo
  añade sus 4 fixtures. `tests/e2e/12-kata-isolation.test.js`: el peer lo cuenta
  por labs con `runtime/setup.sh`, de modo que los 4 labs de P4 ya no entran.

## Estado de validación

- Biblioteca: validada con la lógica del test (unicidad, circularidad,
  acrónimos, relaciones, longitudes, procedencia) — sin problemas.
- JSON de temas, labs y fixtures: parsean. Los 4 labs cumplen el contrato de lab
  externo (todas las actividades con `evidence`, sin `check`, sin `runtime/`) y
  cada fixture tiene las mismas claves que las actividades de su lab. Cada lab
  recaptura su propia `diana` (no hay propagación de datos entre labs).
- Evaluación de evidencias: cada subagente replicó la lógica de `evidence.ts`
  (ANSI/`\r`, línea a línea, insensible a mayúsculas, precedencia
  incorrect > unverifiable > incomplete > correct) y la pasó contra su fixture
  sin errores. **No es** la ejecución del test oficial.
- Caja negra: verificado por `grep` que no aparece ningún valor de bandera ni
  credencial real de DC-1 en `lab.json`, markdown ni fixtures (placeholders en
  los fixtures); rutas/consultas sensibles solo en el último hint progresivo.
- **Ya no aplica Kata/QEMU** a estos labs (son externos, no se ejecutan en
  microVM).
- **Pendientes de la fusión con P3** (requieren su backend de evidencias y sus
  temas/labs): `content:validate`, `evidence-fixtures.spec.ts`, unitarias,
  integración, typecheck, lint, build y Playwright. No pueden ejecutarse en este
  worktree aislado.

## Cobertura del encargo

Se mantiene al día en la sección «Práctica 4» de `docs/curso/REGISTRO.md`.

## Pendientes

- **Fusión con P3**: traer el backend de evidencias y los ficheros de P3,
  resolver `library.json` y `concepts.spec.ts`, y pasar la validación completa
  (`content:validate` + `evidence-fixtures.spec.ts` + unit/integración/typecheck/
  lint/build/Playwright). La subida a `main`/commit la decide el usuario.
- `tests/e2e/12-kata-isolation.test.js`: **resuelto** — el peer cuenta 33 labs
  con `runtime/setup.sh` y el test ya espera 33; los 4 labs de P4 no tienen
  `runtime/`, así que la fusión no altera la cifra.
- Repaso de calidad en la fusión: `concepts:` que apunten a ids de P3
  (`alucinacion`, `human-in-the-loop`…) y enlaces a conceptos/labs/temas de P3.
- Actualizar la sección «Práctica 4» de `docs/curso/REGISTRO.md`.

## Procedimiento de fusión (preparado, no ejecutado)

P4 queda lista. La fusión no se ejecuta aquí por decisión del usuario (el commit
es suyo) y para no pisar el árbol del peer, que estaba corriendo e2e/Playwright
sin commit. Pasos, en orden, cuando se dispare:

1. Confirmar con la otra sesión que su árbol de fuentes está estable (tests
   terminados) y acordar quién toca qué, para no editar los mismos ficheros a la
   vez.
2. Reunir en una sola copia de trabajo: los temas/labs/backend de P3 (incluido el
   sistema de evidencias: migración, `evidence.ts`, endpoint,
   `evidence-fixtures.spec.ts`) y lo de P4 de este worktree (5 temas, 4 labs
   externos, 4 fixtures en `backend/test/fixtures/evidence/`,
   `pentesting-ctf.json`, docs).
3. Reconciliar los ficheros compartidos: `content/concepts/library.json` (ambas
   fuentes), `backend/test/unit/concepts.spec.ts` (regla de procedencia de P4 +
   lo de P3), `content/subjects/ai-security/subject.json` (autoritativo el de
   P3), y `tests/e2e/12-kata-isolation.test.js` (33 labs con `runtime/`; P4 no
   altera la cifra).
4. `policy.go`: queda el del peer (retira NET_ADMIN/NET_RAW de
   `auditoria-red-interna` e `isolated-lab-kali-dc1`); P4 no aporta cambios.
5. Ejecutar el pipeline completo: `content:validate`,
   `evidence-fixtures.spec.ts`, unitarias, integración, typecheck, lint, build y
   Playwright; y el e2e en Kata de los labs con `runtime/`.
6. Repaso de calidad: `concepts:` que apunten a ids de P3 y enlaces a
   conceptos/labs/temas de P3.
7. Actualizar `docs/curso/REGISTRO.md` (secciones P3 y P4) y, solo si el usuario
   lo pide, commit/subida.
