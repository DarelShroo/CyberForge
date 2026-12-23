# Auditoría integral de validación de CyberForge

Fecha: 2026-12-22. Rama `main` sobre `8baee12`, con el trabajo sin confirmar de las prácticas 3, 6 y
7 y de los laboratorios reales ya presente en el árbol. Antes de empezar se guardó una copia del
estado (`git status`, diff y ficheros sin seguimiento). No se ha hecho commit.

Criterio: un alumno que responde mal tiene que recibir un incorrecto, y uno que responde bien, un
correcto. «Ejecutado» significa que la prueba se lanzó y se leyó su resultado. «Revisado» significa
una lectura estática, sin ejecución.

## 1. Resumen ejecutivo

- **Inventario completo:** 2.793 preguntas evaluables y 211 actividades de laboratorio en 40
  laboratorios. Cada pregunta y cada actividad se relaciona con su mecanismo real de corrección (§2).
- **Evaluador compartido** (`backend/src/catalog/grading.ts`): compara bien los conjuntos en `multi`,
  y una coincidencia parcial nunca basta. Se encontraron cuatro fallos sistémicos y están corregidos:
  1. Las respuestas cortas no distinguían nunca mayúsculas. `sshd -t` (valida la sintaxis) pasaba por
     `sshd -T` (muestra la configuración efectiva), aunque la propia explicación diga que es la
     diferencia que se evalúa. Lo mismo ocurría con `tcpdump -n`/`-N` y `nmap -Pn`/`-pn`.
  2. En los exámenes se barajan las opciones, así que «Todas las anteriores» podía salir la primera.
     En tres preguntas ni siquiera era la última en el original.
  3. Las preguntas de ordenar con pasos intercambiables solo aceptaban un orden: 15 preguntas
     rechazaban órdenes igual de válidos.
  4. En las evidencias, lo escrito a partir del carácter 1.000 de una línea no se evaluaba. Bastaba
     un relleno para esconder un escaneo prohibido.
- **Backend:**
  - Con dos respuestas vacías se desbloqueaba la solución de un ejercicio.
  - Una comprobación en curso podía anular un reinicio de laboratorio.
  - Las dos cosas están corregidas. No se encontró ninguna vía para puntuar sin responder bien:
    33 pruebas adversariales por HTTP lo confirman.
- **Contenido:** las 2.793 preguntas se revisaron una a una. Salieron 3 hallazgos críticos, 71
  medios, 70 menores y 27 dudas. Están corregidos todos los críticos y los medios que tienen una
  corrección inequívoca (§6). Los demás son ambigüedades de redacción y preguntas que reproducen a
  propósito la respuesta del material original. Se describen en §12 y quedan a decisión del autor.
- **Laboratorios:**
  - Con máquina: 11 scripts de comprobación se podían pasar con relleno o con una solución incompleta.
    Están corregidos y hay 15 negativos nuevos.
  - Externos: los 7 laboratorios con evidencias tenían reglas permisivas o injustamente estrictas.
    Están corregidas y hay 31 casos adversariales nuevos.
  - Ejecución real en Kata: 160/160 e2e de laboratorios y 39/39 e2e de progreso, persistencia y
    aislamiento.
- **Pruebas nuevas:**
  - Batería exhaustiva sobre todo el banco real, con unas 1,5 millones de respuestas evaluadas.
  - Pruebas de mutación de los evaluadores: 34/34 mutaciones detectadas.
  - 33 pruebas de integración antifraude.
  - Playwright de integridad de la evaluación: 20/20 en la VM Kata.
- **Resultado:** ningún falso positivo ni falso negativo en los casos definidos. Quedan pendientes
  las decisiones pedagógicas de §12 y las limitaciones de diseño de §11 y §13.

## 2. Inventario de actividades evaluables

| Mecanismo | Dónde se corrige | Cantidad |
|:--|:--|--:|
| Ejercicio de tema: choice / multi / input / order / match | `subjects.service.ts#answer` → `grading.ts#isCorrect` | 334 / 95 / 76 / 69 / 128 |
| Caso práctico (subpreguntas) | `grading.ts#gradeCase` | 156 casos, 661 subpreguntas |
| Evaluación de tema, unidad y asignatura (banco) | `evaluations.service.ts` → `exam.ts#gradeAttempt` (opciones barajadas por intento, `toOriginal`) | 1.347 preguntas en 61 bancos (uno por tema) |
| Comprensión en prácticas externas | `laboratories/evidence.ts#assessEvidence` → `gradeCase` | 83 preguntas |
| Evidencias de prácticas en el equipo del alumno | `evidence.ts` (reglas `identify`/`expect`/`forbid`, código personal, datos entre fases) | 36 actividades en 7 laboratorios |
| Actividades con máquina (Kata) | Script `runtime/checks/*` en la microVM → `laboratories.service.ts#check` | 175 actividades en 33 laboratorios |

No existen otros mecanismos de puntuación: ni verdadero/falso como tipo propio (son `choice` de dos
opciones), ni respuestas abiertas evaluadas automáticamente. Las tareas de redacción libre se
evalúan con comprobaciones de los laboratorios o con evidencias. Las secciones leídas cuentan para
el progreso, pero no se califican.

Total de preguntas: 2.710 en temas (hojas, con las subpreguntas de los casos) y 83 en prácticas, es
decir, **2.793**. Por tipo: 2.288 choice (los verdadero/falso incluidos), 174 multi, 148 match,
106 input y 77 order. El detalle por módulo está en §8.

## 3. Preguntas y ejercicios auditados

Todas, sin muestreo:

- **Revisión semántica:** 8 agentes revisaron las preguntas por asignatura. Se comprobó que la
  respuesta marcada es correcta, que ningún distractor es defendible, que los `multi` están completos
  y que los órdenes son únicos. Los patrones `input` se ejecutaron contra variantes buenas y malas.
  Total: 2.710 preguntas de temas más las 83 de comprensión de prácticas.
- **Batería automática** (`backend/test/unit/content-grading.spec.ts`): las 2.793 preguntas, cada vez
  que se ejecuta. Comprueba:
  - choice: todas las opciones y 15 respuestas malformadas;
  - multi: las 2ⁿ selecciones posibles;
  - order: las n! permutaciones;
  - match: todas las asignaciones posibles (o todas las de un solo cambio si superan 200.000);
  - input: la respuesta modelo, vacíos, basura, inyecciones y las respuestas modelo de las demás
    preguntas;
  - exámenes: cinco barajados distintos por pregunta.

## 4. Laboratorios auditados

| Grupo | Laboratorios | Actividades | Auditoría | Ejecución |
|:--|--:|--:|:--|:--|
| Con máquina (Kata) | 33 (32 con spec propia; `linux-service-hardening` en `02-lab.test.js`) | 175 | Lectura estática de los scripts frente a la instrucción y el objetivo. Negativos de trampa y de solución incompleta | `10-labs` en la VM Kata desechable: 160/160 (32 × 5: estado inicial, negativos, solución por API y por PTY, reinicio) |
| Externos (evidencias) | 7 | 36 | Inventario de campos y reglas. Mutaciones automáticas de la salida buena (23 inversiones de resultado, código ajeno, una sola línea, ancho completo, CRLF/ANSI, 20.000 caracteres…). Unas 85 sondas dirigidas. ReDoS | Unitarias con fixtures reales y adversariales. Playwright `10-external-lab` 2/2 en Kata |

- **Lectura detallada:** los scripts de comprobación de los 33 laboratorios con máquina, en dos rondas.
  En la segunda ronda se leyeron completos los 9 que en la primera solo se habían revisado por sus
  negativos.
- **Herramientas simuladas:** todas aparecen declaradas en el escenario. Son `whois-offline`,
  `pool-admin`, grok mediante jq, un ransomware simulado y datos ficticios de vulnerabilidades.
  Ningún laboratorio sustituye en silencio una herramienta real.
- **Ejecución de los 11 laboratorios endurecidos:** primero se lanzó la batería completa (160/160)
  con 8 de ellos ya cambiados. Después se volvieron a ejecutar `reglas-ids-dmz`,
  `notificacion-ciberincidente` y `superficie-hids-copias`, cambiados en la segunda ronda, y
  `02-lab.test.js` (`linux-service-hardening`): 9/9. Tras corregir un negativo mal escrito en la
  spec, `reglas-ids-dmz` dio 5/5. La batería completa no se repitió después de esa segunda ronda.

## 5. Errores encontrados

### 5.1 Evaluadores y backend

| # | Gravedad | Dónde | Error |
|:--|:--|:--|:--|
| E1 | Alta | `grading.ts` (input) | Sin distinguir mayúsculas siempre. `linux-service-hardening:q-effective` aceptaba `sshd -t` por `sshd -T`. También afectaba a `tcpdump-flag` (`-N` pasaba por `-n`) y `ej-opcion-sondeo` (`-pn` pasaba por `-Pn`) |
| E2 | Alta | `exam.ts` (barajado) | «Todas las anteriores», «Ninguno de los anteriores», «Todo lo anterior»… se barajaban: 16 preguntas de examen. En `e1-control`, `e1-robo-sesion-lado` y `e1-inventario` ya estaban fuera de su sitio en el original (la primera solo tenía «Roles» antes) |
| E3 | Media | `grading.ts` (order) | Sin forma de aceptar pasos intercambiables: falsos negativos en 15 preguntas |
| E4 | Media | `evidence.ts` | Cada línea se recortaba a 1.000 caracteres: lo prohibido escrito después no se evaluaba. Además, los espacios finales de la terminal hacían fallar las reglas acabadas en `$` |
| E5 | Media | `subjects.service.ts` | Una respuesta vacía contaba como intento: con dos peticiones vacías se abría la solución |
| E6 | Media-baja | `progress.repository.ts#recordCheck` | Una comprobación o evidencia en vuelo durante un reinicio devolvía la sesión anterior y borraba las comprobaciones nuevas (39 de 40 iteraciones) |
| E7 | Media | Validador | Admitía opciones repetidas, `accepted` como lista o ausente (en 3 preguntas el alumno no veía nunca la respuesta modelo), «Todas las anteriores» en cualquier posición y casos prácticos en evaluaciones (la interfaz no los pinta) |
| E8 | Media (UI) | `ExerciseItem.vue`, `EvidenceForm.vue` | El veredicto «¡Correcto!» seguía visible tras cambiar la selección, junto a una respuesta no enviada |

### 5.2 Contenido de las preguntas

- **Críticos (3):**
  - `dual-lab-dc1:ej-ss-comando`: el patrón aceptaba `ss`, `ss -a` o `ss foo` y rechazaba
    `sudo ss -tlnp`.
  - `fundamentos-cumplimiento:ae-herramientas`: el multi no marcaba una herramienta que la propia
    sección enumera.
  - `proteccion-datos:e3-principio`: daba el consentimiento como principio del art. 5 RGPD; es una
    base de legitimación del art. 6.
- **Medios (71):**
  - 13 patrones `input` que rechazaban respuestas correctas habituales: `ss -tulnp`, `72 horas`,
    `un mes`, `900.000 €`, `git tag --verify`, `shasum`, `openssl dgst -hmac secreto -sha256`,
    `docker build --tag=…`, `sudo chmod u-s…`, entre otras;
  - 18 preguntas de ordenar con pasos intercambiables;
  - 9 preguntas con opciones dependientes de la posición, ya cubiertas por E2;
  - unas 31 choice con dos opciones defendibles o con una respuesta fiel al material pero
    discutible.
- **Sistémico (menor):** en la mayoría de las choice de ejercicios, la opción correcta es la más
  larga. En los exámenes las opciones se barajan, pero la longitud sigue delatando la respuesta.

Detalle por pregunta (problema, evidencia y corrección propuesta): ficheros JSONL de la revisión,
resumidos en §6 y §12.

### 5.3 Laboratorios

- **Con máquina:** 11 scripts permisivos.
  - `security-assessment-report`: los hallazgos pasaban sin puertos y el dictamen con encabezados
    vacíos.
  - `ubuntu-server-baseline`: `sshd` no se comprobaba recargado y valía un script vacío.
  - `superficie-hids-copias`: un comentario en `nftables.conf` bastaba.
  - `recuperacion-ransomware`: valía una regla en una cadena sin hook.
  - `auditoria-permisos-suid`: un `rm`+`dd` no destruía el original.
  - `evidencias-servidor-banca` e `investigacion-puerta-trasera`: valían ficheros escritos a mano.
  - `forense-secretos-git`: el dictamen pasaba con relleno.
  - `reglas-ids-dmz`: valía un `fast.log` escrito a mano.
  - `notificacion-ciberincidente`: el formulario pasaba con etiquetas y el comunicado con relleno.
  - `superficie-hids-copias`: el informe de AIDE pasaba con la ruta de la tarea legítima.
- **Externos:**
  - Escuchas en redes no previstas (172.16.x, 100.64.x, IP de LAN) daban «correcta».
  - Valían herramientas no vigiladas (`nikto`, `gobuster`) contra el anfitrión, `closed` en lugar de
    `open`, `PUERTOS_ABIERTOS: 0`, una hora `99:99`, y `{{diana}}` sin límite (`.1030` pasaba por
    `.103`).
  - Al revés, se rechazaban `nmap 7.94SVN`, `/usr/lib/nmap/nmap` y los espacios finales.

## 6. Errores corregidos

| Error | Corrección | Prueba que lo detecta |
|:--|:--|:--|
| E1 | Campo opcional `caseSensitive` en las preguntas `input` (`questions.ts`, `grading.ts#inputPatterns`), aplicado a `q-effective`, `tcpdump-flag` (ahora acepta también `-nn`) y `ej-opcion-sondeo` (`-Pn` o `-PN`) | `grading-exhaustive.spec.ts`, mutación «input: ignora caseSensitive» |
| E2 | `grading.ts#shuffledOptions`: la opción que remite a las anteriores se queda la última. El validador exige que lo sea. Las tres preguntas mal colocadas, recolocadas con su índice de respuesta | `grading-exhaustive.spec.ts`, `content-validator-questions.spec.ts`, mutación |
| E3 | Campo opcional `interchangeable` en `order`: grupos de pasos consecutivos que pueden permutarse. Validado y mostrado en la solución como «en cualquier orden». Aplicado a 15 preguntas tras revisarlas una a una | `grading-exhaustive.spec.ts` (3! de 5! órdenes exactos), `evaluator-regressions.spec.ts`, mutaciones |
| E4 | Las líneas de más de 1.000 caracteres hacen la evidencia «no verificable». Se quitan los espacios finales de cada línea | `evaluator-regressions.spec.ts`, 2 mutaciones |
| E5 | 400 sin contar intento ante una respuesta vacía o ausente | `anti-fraud.spec.ts` (falla sin la corrección: comprobado) |
| E6 | `recordCheck` responde 409 si la sesión cambió mientras se comprobaba | `anti-fraud.spec.ts` (falla sin la corrección: comprobado) |
| E7 | Reglas nuevas del validador. `accepted` como texto en 6 preguntas y añadido en 3 | `content-validator-questions.spec.ts` |
| E8 | El veredicto se borra al editar la respuesta | `tests/playwright/11-evaluation-integrity.spec.ts` |
| Contenido crítico | Los 3 corregidos, con explicación revisada | `content-grading.spec.ts` |
| Contenido medio | 13 patrones `input`, cada uno probado contra sus respuestas buenas y malas antes de aplicarlo. 15 órdenes con `interchangeable`. 6 choice con un distractor defendible sustituido (`e3-fp`, `e2-prestamos`, `e2-proactiva`, `e1-csirt`, `e1-marketing` y la opción de `ae-herramientas`) | `content-grading.spec.ts` |
| Labs con máquina | 11 scripts endurecidos, 15 negativos nuevos | `10-labs` en Kata: 160/160, y los 3 cambiados después, 5/5 cada uno |
| Labs externos | Reglas `evidence` de los 7 laboratorios. Explicación añadida en 2 preguntas de comprensión | `evidence-adversarial.spec.ts` (28 de 31 casos fallan con la regla antigua) |

Todas las correcciones de contenido se hicieron con un script que muestra el antes y el después de
cada pregunta. La revisión semántica no modificó el repositorio: el coordinador revisó cada
propuesta antes de aplicarla.

## 7. Pruebas implementadas

| Archivo | Qué prueba |
|:--|:--|
| `backend/test/unit/grading-exhaustive.spec.ts` | Matriz TCP/UDP/HTTP/FTP del encargo. Todas las combinaciones `multi` de 2 a 7 opciones con todas las respuestas posibles. Todas las permutaciones `order` de 3 a 7 pasos y con grupos. Todas las asignaciones `match`. Verdadero/falso invertido y ausente. Anclaje, acentos y mayúsculas en `input`. Combinaciones de casos y prototipos. Exámenes con las 24 permutaciones de 4 opciones |
| `backend/test/unit/content-grading.spec.ts` | Las 2.793 preguntas reales (§3) |
| `backend/test/unit/content-validator-questions.spec.ts` | Reglas nuevas del validador, en positivo y en negativo |
| `backend/test/unit/evaluator-regressions.spec.ts` | Regresiones de E3, E4 y claves heredadas en exámenes |
| `backend/test/unit/evidence-adversarial.spec.ts` + `test/fixtures/evidence-adversarial/` | 31 evidencias falsas o legítimas de los labs externos |
| `backend/test/integration/anti-fraud.spec.ts` | 33 pruebas HTTP: respuestas manipuladas, intentos ajenos, entregas y aperturas concurrentes, claves fuera del intento, posiciones originales frente a barajadas, revelado, labs sin iniciar o caducados, progreso de otros usuarios, rutas inventadas para escribir notas |
| `tests/playwright/11-evaluation-integrity.spec.ts` | Lo que se envía es lo que está marcado en pantalla (choice, multi, input, order, match y evaluación con opciones barajadas), y la nota mostrada es la del servidor |
| `tests/e2e/labs/*.json` | 15 negativos nuevos (no se modificó ni borró ninguno existente) |
| `scripts/auditoria/mutacion-evaluadores.mjs` | Pruebas de mutación sobre una copia desechable del backend (§9) |

## 8. Resultados de pruebas positivas y negativas

| Suite | Resultado | Dónde |
|:--|:--|:--|
| Backend unitarias | 161/161 | host |
| Backend integración (testcontainers) | 139/139 | host |
| Backend typecheck, lint, prettier | sin errores | host |
| Raíz: typecheck, lint, build, `npm test` | sin errores, 3/3 | host |
| e2e `10-labs` (32 laboratorios) | 160/160 | VM Kata desechable |
| e2e `01-progress`, `03-persistence`, `12-kata-isolation` | 39/39 | VM Kata |
| e2e `02-lab` (`linux-service-hardening`) | 9/9 | VM Kata |
| e2e `10-labs` de los 3 laboratorios cambiados en la segunda ronda | 15/15 (tras corregir un negativo mal escrito en la spec) | VM Kata |
| Playwright `02-learning`, `04-lab`, `10-external-lab`, `11-evaluation-integrity` | 20/20 | VM Kata |

Tabla por módulo. «Respuestas evaluadas» es el número de respuestas que la batería automática
corrige y compara con lo esperado en cada ejecución (todas las combinaciones de §3).

| Módulo | Elementos evaluables | Auditados | Respuestas evaluadas | Superadas | Fallidas | Cobertura | Estado |
|:--|--:|--:|--:|--:|--:|--:|:--|
| Fundamentos (17 temas) | 691 | 691 | 48.783 | 48.783 | 0 | 100 % | Correcto; 3 dudas en §12 |
| Bastionado de redes y sistemas (10) | 410 | 410 | 282.441 | 282.441 | 0 | 100 % | Correcto; 1 incoherencia entre temas en §12 |
| Puesta en producción segura (7) | 352 | 352 | 413.525 | 413.525 | 0 | 100 % | Correcto; 12 ambigüedades en §12 |
| Hacking ético (1) | 59 | 59 | 51.609 | 51.609 | 0 | 100 % | Correcto |
| Análisis forense (6) | 296 | 296 | 138.467 | 138.467 | 0 | 100 % | Correcto; 8 ambigüedades en §12 |
| Incidentes (7) | 339 | 339 | 309.316 | 309.316 | 0 | 100 % | Correcto; 5 ambigüedades en §12 |
| Normativa (5) | 267 | 267 | 193.852 | 193.852 | 0 | 100 % | Correcto; 6 ambigüedades en §12 |
| Seguridad de la IA (8) | 296 | 296 | 77.482 | 77.482 | 0 | 100 % | Correcto |
| Comprensión en prácticas externas | 83 | 83 | 4.526 | 4.526 | 0 | 100 % | Correcto |
| Evidencias externas (7 labs) | 36 actividades | 36 | fixtures + 31 adversariales + mutaciones | todas | 0 | 100 % | Correcto; límites de §11 |
| Laboratorios con máquina (33) | 175 actividades | 175 | 160 e2e + 9 (`02-lab`) + 15 de repetición | 184 | 0 | 100 % | Correcto; límites de §11 y §12 |

## 9. Mutation testing

`node scripts/auditoria/mutacion-evaluadores.mjs`. El script copia el backend a un directorio
temporal, introduce un fallo, ejecuta las pruebas unitarias de los evaluadores y restaura. Nunca
toca el árbol de trabajo.

Mutaciones probadas:

- **choice:** igualdad invertida; aceptar cualquier entero.
- **multi:** sin comparar tamaños (acepta superconjuntos); basta una coincidencia; AND cambiado por
  OR; ignorar las opciones incorrectas elegidas; aceptar el vacío.
- **input:** no rechazar el vacío; aceptar cualquier texto no vacío; patrones sin anclar; ignorar
  `caseSensitive`.
- **order:** comparación invertida; no exigir pasos distintos; tratar un grupo indefinido como grupo.
- **match:** cualquier asignación vale; no comprobar la longitud.
- **case:** basta una subpregunta; sin subpreguntas aprueba; leer propiedades heredadas.
- **Exámenes:** ignorar el barajado; traducir un índice inexistente a una opción; aprobar un intento
  vacío; contar claves heredadas; barajar «Todas las anteriores».
- **Evidencias:** `forbid` invertido; no comprobar el código personal; ignorar el mínimo de líneas;
  no contar las preguntas falladas; no comparar los datos entre fases; aceptar un campo obligatorio
  vacío; aceptar secretos; ignorar `identify`; recortar líneas largas; no quitar espacios finales.

**Resultado: 34/34 mutaciones detectadas.** En la primera ejecución sobrevivieron dos: «no exigir
pasos distintos» (con grupos, repetir un mismo paso aprobaba) y «claves heredadas». Se añadieron
pruebas que las detectan.

## 10. Pruebas end-to-end

- **Laboratorios** (`10-labs`, VM Kata desechable creada con `scripts/kata/test-vm.sh`): 160/160. Por
  cada uno de los 32 laboratorios con spec se prueban 5 cosas:
  - estado inicial;
  - todos los negativos (soluciones incompletas, trampas, errores intencionados);
  - la solución completa por la API;
  - la solución tecleada en la terminal (PTY);
  - el reinicio y la repetición desde un estado limpio.
- **Progreso, persistencia y aislamiento entre laboratorios:** 39/39.
- **Playwright en la VM:** 20/20. Incluye la spec nueva de integridad, que intercepta cada petición
  y compara el cuerpo con lo marcado en pantalla y la nota mostrada con la respuesta del servidor.
- No se ejecutó nada contra la instancia real (puerto 8080).

## 11. Problemas de seguridad detectados

- **Corregidos:**
  - E4, evasión de las reglas de evidencias con relleno.
  - E5, solución desbloqueable sin responder.
  - E6, carrera que anulaba un reinicio.
  - Reglas `forbid` de evidencias que dejaban pasar escuchas expuestas y escaneos contra el
    anfitrión.
- **Comprobado sin hallazgos:**
  - La nota la calcula siempre el servidor.
  - El cliente no puede escribir puntuaciones: 11 rutas inventadas dan 404 y los campos de más, 400.
  - Los intentos están ligados a usuario y ámbito, y la entrega es atómica (6 entregas simultáneas
    dan 1 aceptada y 5 rechazadas con 409).
  - Las claves `__proto__` y `constructor` se descartan, y la corrección usa `Object.hasOwn`.
  - Los patrones son seguros frente a ReDoS en las entradas probadas (ninguna tardó más de 50 ms).
- **Riesgos de diseño, sin corregir y documentados:**
  - En la microVM el alumno es root: puede leer los scripts de comprobación (CF-04 en
    `docs/security/SECURITY_AUDIT.md`) y, en teoría, falsear lo que devuelve el agente.
  - Las evidencias externas no son infalsificables: una salida de `echo` con el código personal
    puede imitarse (lo declara el propio evaluador).

## 12. Elementos pendientes

Decisiones pedagógicas que no tomé yo: el comportamiento actual es coherente, pero discutible.

1. **Respuestas fieles al material original pero discutibles.** Unas 25 choice en las que el material
   CETI da una respuesta y otra opción es igual de defendible, o la marcada es imprecisa. Ejemplos:
   - `planes-prevencion:e2-ingenieria` («Espionaje de cualquier tipo»);
   - `planes-prevencion:e1-bd` (Medusa frente a Hydra);
   - `e2-respaldo`, `ae-menos`;
   - `normativa-ciberseguridad:e3-personas`, `ae-iso-guia`;
   - `informe-forense-pericial:e2-importante`;
   - `forense-cloud:e1-propiedad` y `e2-problemas`, `forense-iot:e1-legal`, `introduccion-forense:e2-fisicas`;
   - `despliegue-seguro-devops:e2-ci-mejora` y `e2-devops-metodologia`;
   - `programacion-pruebas:e1-c-vulns` (contradice a `e1-mas-inseguro`);
   - `seguridad-apps-moviles:e3-casb-funciona` y `e3-almacenar-datos`, `vulnerabilidades-web:e2-almacenar`;
   - `roles-legal-framework:equipos-casos/t1` (SOC frente a Blue Team).

   Algunas explicaciones ya lo reconocen («es la respuesta que espera el examen»). Hace falta decidir
   si se prima la fidelidad al examen original o la corrección técnica.
2. **Incoherencia entre temas sobre IPS y SIEM** (proactivo/reactivo): `planes-securizacion`,
   `configuracion-sistemas` y `monitorizacion-soc` los clasifican de forma distinta.
3. **Órdenes no lineales sin grupo consecutivo posible:** `adaptar-37001`, `art31bis` y
   `fases-auditoria`, y `volatilidad` (el ítem «Ficheros temporales y caché» mezcla dos escalones del
   RFC 3227). Solo se resuelven reescribiendo la pregunta.
4. **Multi degeneradas** (todas las opciones son correctas): `asvs-niveles`, `ae-31000`,
   `tarea-acme-sgc/partes`, `ae-derechos`, `caso-router-alejandro/servicios`, `ae-posteriori` y
   `caso-escena/custodia`. Marcar todo es correcto; habría que añadir distractores.
5. **Pistas por longitud:** en muchas choice la opción correcta es la más larga.
6. **Revelado tras 3 intentos:** después de tres suspensos se ve la corrección y, en bancos pequeños,
   el cuarto intento puede sacar 100. `first` conserva la primera nota.
7. **Patrones `input` menores:** rechazan variantes poco habituales (`sshd-metodos`, `aslr-sysctl`,
   `epoca-mac`, `utc`, `reflog-bare`, `assert-raises`, `cuantitativo`, `coste`, `periodicidad`…).
   Están en los JSONL de la revisión.
8. **Laboratorios:**
   - En `inyeccion-sql-directorio` y `xss-sesiones-libro-firmas`, algunas comprobaciones se apoyan en
     el registro de peticiones de la propia aplicación, que un alumno con root podría escribir a mano.
   - `aide-informe` sigue aceptando un informe redactado a mano si es coherente (UID 0, sin la ruta
     señuelo): no se puede exigir el formato de AIDE sin rechazar redacciones legítimas.
   - La batería completa de 32 laboratorios no se repitió tras los tres últimos cambios; sí se
     ejecutaron los laboratorios cambiados.

## 13. Limitaciones de infraestructura

- En este equipo no hay QEMU de sistema. La VM Kata se levantó con el QEMU extraído en
  `.cache/qemu` (`QEMU_PREFIX`), y allí se ejecutaron los e2e y Playwright.
- `scripts/test-ui.sh` en el host exige el gestor de laboratorios. Para depurar la spec nueva se usó
  la pila aislada `cyberforge-e2e` (puerto 18080); el resultado válido es el de la VM.
- No se ejecutó ninguna herramienta real en el equipo del alumno (nmap en Kali, Ollama, DVWA,
  Metasploitable). Las salidas de las fixtures nuevas (`nmap 7.94SVN`, `/usr/lib/nmap/nmap`) se
  reconstruyeron a partir del formato conocido.
- No se pudieron comprobar en línea los hechos legales que cambian con el tiempo, como el estado de
  la transposición española de NIS2.

## 14. Resultado final

- Los evaluadores compartidos son correctos y sus pruebas detectan todos los fallos introducidos a
  propósito (34/34).
- Las 2.793 preguntas aceptan su respuesta correcta y rechazan cualquier otra en todas las
  combinaciones enumeradas.
- No queda ningún error crítico conocido en preguntas, evaluadores, backend ni laboratorios.
- **No se declara un 100 % de corrección pedagógica:** quedan pendientes las decisiones de §12 y
  los riesgos de diseño de §11.
