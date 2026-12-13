# I. Auditoría del sistema de progreso

Fecha: 2026-12-11. Revisado: `server/services/progress.js`, `server/services/summary.js`,
`server/routes/progress.js`, `server/routes/content.js`, `server/services/grading.js`,
`web/src/components/topic/TheoryPanel.vue` y las pruebas `tests/progress.test.js`,
`tests/e2e/01-progress.test.js`, `03-persistence.test.js`, `11-isolation.test.js`.
No se ha modificado ni reiniciado ningún progreso.

## 1. Cómo funciona hoy

| Elemento | Qué se guarda | Cómo cuenta |
|:--|:--|:--|
| Documento | `progress.json` en el volumen `cyberforge-data` (escritura atómica, versión 2 con migración) | Un **único perfil por instalación** («Perfil local») |
| Visita a tema/asignatura | Fecha de primera y última visita | **No cuenta** como progreso |
| Teoría | Secciones marcadas como leídas | El alumno pulsa «marcar como leída» en cada sección (acción explícita, declarativa) |
| Ejercicios | Intentos, último resultado, `correct` (una vez acertado, queda acertado), consulta de solución | Acertados / total del tema |
| Evaluación | Intentos con nota, mejor nota, fecha de aprobado | 1 si alguna vez se superó `passScore` |
| Laboratorio | Comprobaciones por sesión de máquina, intentos de evaluación final, `completedAt` | Completado solo si una evaluación final verifica **todas** las actividades a la vez sobre la máquina real; si no, comprobaciones de la sesión actual / actividades |
| Tema | Media de los bloques que tiene (teoría, ejercicios, evaluación, laboratorios), cada uno con el mismo peso | Completado = todos los bloques al 100 % |
| Unidad | Media de sus temas; sin temas = «en preparación», sin porcentaje | |
| Asignatura | Media de sus temas publicados; sin temas = `unavailable`, sin porcentaje | |
| Global | Media de las asignaturas con contenido | |

Lo que ya cumple el comportamiento deseado (verificado en código y pruebas):

- Abrir un tema o leer un resumen **no** completa nada (`visitTopic` no suma).
- Los ejercicios y evaluaciones guardan resultados reales y se corrigen en el servidor (la
  respuesta correcta no se envía al navegador).
- Los laboratorios se completan por verificación real del estado de la máquina
  (`/finish` ejecuta todas las comprobaciones), no por un botón.
- El progreso persiste tras reinicios (volumen Docker; `03-persistence`) y las migraciones
  conservan la actividad (`migrate`).
- Una asignatura sin temas no muestra porcentaje ni puede estar completada.

## 2. Problemas encontrados

| # | Problema | Evidencia | Impacto | Prioridad |
|:--|:--|:--|:--|:--|
| P1 | **Progreso compartido en la instalación pública.** Hay un único perfil por instalación y ninguna autenticación. En el homelab publicado en Internet, todos los visitantes comparten el mismo progreso, y cualquiera puede borrarlo con `POST /api/progress/reset {"scope":"all"}`. Las máquinas de laboratorio sí están aisladas por cookie, pero su progreso (`doc.labs`) no | `progress.js` (comentario de cabecera y `emptyDocument`), `routes/progress.js` | Progreso no fiable, posible borrado por terceros; un visitante ve la actividad de otro | **Crítica** |
| P2 | **Interferencia entre sesiones en un mismo laboratorio.** `recordCheck` reinicia las comprobaciones cuando cambia la sesión: si dos personas hacen el mismo laboratorio a la vez, cada comprobación de una borra las de la otra | `progress.recordCheck` | Porcentajes que suben y bajan; laboratorio imposible de completar en paralelo | Alta (consecuencia de P1) |
| P3 | **Porcentaje de asignatura y global engañoso respecto al currículo.** La media es solo de los temas publicados: completar los 2 temas de Incidentes (2 de 7 unidades) da 100 % y «completada» en la asignatura; el global promedia asignaturas sin ponderar su tamaño y excluye las vacías (Forense y Normativa), así que puede llegar al 100 % con el 0 % de dos módulos | `summary.subjectStatus`, `routes/progress.js` (`percent`) | El alumno cree haber terminado un módulo que tiene unidades «en preparación» | Alta |
| P4 | **Asignatura «completada» con unidades sin contenido.** `subjectStatus.completed` no considera las unidades «en preparación» | `summarySubjectStatus` | Igual que P3 | Alta |
| P5 | **La evaluación se puede superar por ensayo y error.** Mismas preguntas en el mismo orden, intentos ilimitados y, tras cada intento, se indica qué preguntas fallaron y su explicación | `grading.gradeAssessment` (devuelve `correct` y `explanation` por pregunta) | La nota máxima mide memoria del intento anterior, no conocimiento | Media |
| P6 | **Ejercicios por descarte.** Intentos ilimitados en preguntas de opción única: acertar al cuarto intento cuenta igual que al primero; consultar la solución antes de resolver se registra (`solutionBeforeSolve`) pero no resta | `progress.recordExercise`, `summary.topicStatus` | Bloque «Ejercicios» inflado | Media |
| P7 | **Teoría declarativa.** «Leída» es un clic por sección (no hay tiempo mínimo ni comprobación) | `TheoryPanel.vue` | Un 25 % del tema se obtiene sin leer | Baja (es el comportamiento esperable en una plataforma de autoestudio; mitigarlo con preguntas de comprobación por sección) |
| P8 | **Pesos iguales por bloque.** La teoría vale lo mismo que un laboratorio de 60 minutos o una evaluación de 30 preguntas | `summary.topicStatus` | Porcentaje poco representativo del esfuerzo | Baja |
| P9 | **Contenido nuevo cambia porcentajes ya alcanzados.** Al añadir ejercicios o temas, un tema/asignatura «completado» vuelve a «en curso». Es correcto, pero no se informa | `summary` (cálculo dinámico) | Confusión tras cada despliegue | Baja (añadir aviso «hay contenido nuevo») |
| P10 | **Sin progreso por RA/CE.** El progreso no se puede consultar por resultado de aprendizaje, que es como se evalúa el ciclo | No existe el vínculo CE→actividad | No sirve para medir competencias | Media (depende de la matriz curricular) |

## 3. Correcciones propuestas (sin perder progreso)

1. **Perfiles de alumno** (resuelve P1 y P2): autenticación mínima (usuario y contraseña
   locales con hash scrypt, o el proxy del homelab con cabecera de identidad de confianza)
   y un documento de progreso por perfil (`data/profiles/<id>/progress.json`). Migración:
   el documento actual pasa a ser el del primer perfil (el del propietario), sin perder
   datos. El reinicio de progreso solo afecta al perfil autenticado. Las máquinas de
   laboratorio se asocian al perfil además de a la cookie.
2. **Porcentajes honestos** (P3, P4): calcular la asignatura sobre **todas sus unidades**
   (las «en preparación» cuentan como 0 y se muestran aparte: «x % del contenido
   publicado · y % del módulo») y el global ponderado por horas del módulo (RD 479/2020:
   80/95/65/65/65/30) o por número de CE. Una asignatura con unidades pendientes no puede
   estar «completada».
3. **Evaluación con banco de preguntas** (P5): extraer cada intento al azar de un banco
   (por ejemplo, 10 de las 20-33 preguntas de examen de la unidad), barajar opciones,
   mostrar la corrección detallada solo al aprobar o tras N intentos, y guardar la nota
   del primer intento además de la mejor.
4. **Ejercicios** (P6): puntuar por intentos (1 al primer intento, 0,5 al segundo, 0 si
   se consultó la solución antes de resolver) o, como mínimo, mostrar «resuelto con
   solución» y no contarlo en el bloque.
5. **Progreso por competencias** (P10): añadir a ejercicios, casos y actividades de
   laboratorio el campo `ce: ["5022-RA7-c", …]` y una vista de progreso por RA/CE
   derivada (sin cambiar el documento guardado).
6. **Teoría** (P7, opcional): una pregunta de comprobación por sección.

Todas las correcciones se derivan del documento existente (que guarda acciones, no
porcentajes), así que no requieren borrar ni recalcular datos guardados; las pruebas
`progress.test.js` y `01-progress` deben ampliarse con los casos P3-P6.
