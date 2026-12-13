# J. Plan director de ejecución

Fecha: 2026-12-11. Este plan es para el agente que ejecute la fase de desarrollo. Se basa en
los datos de esta auditoría:

- `datos/matriz-curricular.json` / `.csv`: los 178 CE con su estado, los temas y laboratorios
  que los cubren, qué falta, el laboratorio propuesto y los ejercicios necesarios.
- `datos/laboratorios.json`: 12 laboratorios existentes y 41 propuestos con su ficha completa.
- `datos/ceti-actividades.json`, `datos/cobertura-examenes.json`: actividades CETI por unidad
  y preguntas de examen ya incorporadas.
- `datos/conceptos-propuestos.json`: fichas de concepto que faltan, con evidencia por unidad.
- `docs/curso/MAPA-UNIDADES.md`: apartados de cada unidad CETI con su página.

Para no repetir la investigación, antes de cada bloque basta con filtrar esos ficheros por
asignatura o unidad.

## 0. Principios que no se negocian

- Conservar la arquitectura actual (Express + Vue + contenido en JSON/Markdown + `lab-manager` y
  una máquina por sesión). No cambiar de tecnología ni crear otra aplicación.
- No borrar ni reiniciar progreso: cualquier cambio en el modelo de progreso necesita migración.
- CETI es de solo lectura; los ficheros `garcia_muelas_*` no se usan como contenido.
- Sin sección «Fuentes» visible; la trazabilidad va en `sources` y `origin`.
- Pruebas solo sobre la pila aislada (`scripts/test-e2e.sh`, `scripts/test-ui.sh`); nunca contra
  el puerto 8080 ni el homelab. Desplegar solo con `scripts/deploy-homelab.sh`.
- No editar `content/` mientras corren las pruebas e2e o Playwright (la pila monta el contenido
  en vivo).
- Laboratorios ofensivos solo contra objetivos propios dentro de la red aislada de la sesión;
  los de aplicaciones web (XSS, sesiones), en clave defensiva: el alumno corrige y la
  verificación ataca.
- Un laboratorio solo es «validado» si su especificación e2e (estado inicial, fallos esperados,
  solución por API y tecleada) pasa en la pila aislada.

## 1. Definición de «unidad terminada»

Es el patrón de BRS07-BRS09 y PPS01-PPS02, que hay que aplicar a cada unidad pendiente:

1. Tema o temas con todos los apartados del PDF de la unidad (`MAPA-UNIDADES.md`), redactados y
   no copiados, con resumen, objetivos y nivel.
2. Todas las autoevaluaciones (V/F) y casos prácticos del PDF como ejercicios con
   `origin: autoevaluacion|caso`, más la tarea oficial adaptada (`origin: tarea`).
3. Todas las preguntas de los intentos del modelo de examen en la evaluación (`origin: examen`).
   Si no hay solucionario, la respuesta se deduce del contenido y se dice en `explanation`.
4. Ejercicios propios (`origin: cyberforge`) para cubrir los CE que el material no evalúa;
   mínimo 2 por CE práctico.
5. Laboratorio o laboratorios de la unidad, según `datos/laboratorios.json`, con especificación
   e2e.
6. Fichas de concepto de la unidad (cuando el bloque 5 lo permita).
7. Fila de la unidad actualizada en `docs/curso/REGISTRO.md` y regenerados los datos de
   auditoría (`python3 -B scripts/auditoria/*.py`).

## 2. Orden recomendado

| Fase | Bloques | Motivo |
|:--|:--|:--|
| 0 | Confirmar en git el trabajo actual y desplegar PPS01-02 | R2: todo está sin commit |
| 1 | B1 (correcciones estructurales) + B11 (progreso) | R1 es crítico en la instancia pública; las demás piezas dependen del modelo de perfiles y del vínculo con los CE |
| 2 | B5a (procedencia de conceptos) + B6 en los temas ya publicados + B10 (banco de preguntas) | Mejora todo lo publicado con poco coste; deja listo el formato para las unidades nuevas |
| 3 | B2/B3/B4/B7/B8/B9 por unidades, en este orden: **PPS03-05 → NDC01-05 → AFI01-05 → IC03-07 (más IC01-02 completos) → HE01-05** | PPS ya está empezado y tiene laboratorios de un solo contenedor; NDC y AFI están al 0 % y casi no necesitan infraestructura nueva; IC y HE necesitan topologías de varias máquinas (B9a) |
| 3b | B9a (topologías de varias máquinas en `lab-manager`) en paralelo, antes de IC06-07 y HE03-05 | Bloquea 7 laboratorios de prioridad alta o media |
| 4 | B6/B7 en BRS01-06 (recuperar las preguntas originales de examen) | El contenido existe; falta la trazabilidad y las preguntas reales |
| 5 | B12 (integración y verificación) y B13 (auditoría final) | |

## 3. Bloques

### B1. Correcciones estructurales

- **Objetivo**: cerrar los riesgos críticos y de base antes de añadir contenido.
- **Asignaturas**: todas.
- **Temas**: ninguno en concreto.
- **CETI**: ninguno.
- **RA/CE**: indirecto (todos).
- **Frontend**: pantalla de acceso mínima; nombre del perfil en la cabecera; aviso «hay
  contenido nuevo» (I, P9).
- **Backend**:
  1. Perfiles: autenticación local (scrypt) o cabecera de identidad del proxy.
  2. Progreso por perfil, con migración del documento actual al primer perfil.
  3. `reset` solo para el propio perfil.
  4. Asociar las máquinas de laboratorio al perfil.
  5. Límite de peticiones en `/api/progress/*`.
- **Contenidos**: ninguno.
- **Laboratorios**: `lab-manager` recibe también el id de perfil.
- **Dependencias**: fase 0 (commit).
- **Pruebas**:
  - `progress.test.js`: migración y aislamiento entre perfiles.
  - e2e `11-isolation`: dos perfiles en el mismo laboratorio sin interferir (I, P2).
  - `03-persistence`: el progreso existente sobrevive a la migración.
  - Playwright: flujo de acceso.
- **Aceptación**:
  - Dos perfiles no ven ni modifican el progreso del otro.
  - El progreso del documento actual aparece intacto en el primer perfil.
  - Sin perfil no se puede reiniciar nada.
- **Prioridad**: crítica.
- **Complejidad**: alta.

### B2. Completar la cobertura curricular

- **Objetivo**: que cada uno de los 178 CE tenga al menos un tema, un ejercicio y una evaluación
  que lo traten, y que los CE prácticos tengan práctica verificable.
- **Asignaturas**: todas; prioridad en 5024 AFI (0/32 cubiertos) y 5026 NDC (0/25), después
  5021 IC (16 sin cubrir), 5023 PPS (17), 5025 HE (23) y los 11 CE solo teóricos de 5022.
- **Temas**: los que `matriz-curricular.json` marca como `no-cubierto`, `parcial` o
  `teorico`.
- **CETI**: las 22 unidades sin tema y las 2 de IC incompletas.
- **RA/CE**: 113 no cubiertos, 31 parciales y 11 solo teóricos (lista exacta en
  `D-cobertura-curricular.md`).
- **Frontend**: vista de cobertura por RA/CE dentro de la asignatura (solo lectura, a partir de
  los campos `ce`).
- **Backend**:
  - Campo opcional `ce: ["5021-RA1-a", …]` en temas, ejercicios, preguntas y actividades de
    laboratorio, validado en `content.js` contra `docs/auditoria/curriculo-rd479.json` (copiar
    el fichero a `content/curriculo.json`).
  - Endpoint de cobertura.
- **Contenidos**: etiquetar con `ce` el contenido existente (BRS, PPS01-02, IC01, IC05, HE01)
  usando la matriz; a partir de ahí, todo el contenido nuevo nace etiquetado.
- **Laboratorios**: los de B9.
- **Dependencias**: B1 (solo para el progreso por CE); el etiquetado puede empezar ya.
- **Pruebas**:
  - `content.test.js`: todo `ce` existe en el currículo.
  - Prueba nueva de informe: CE sin ninguna actividad, que debe ser una lista vacía al final
    del proyecto.
- **Aceptación**: la matriz regenerada desde los campos `ce` coincide con
  `matriz-curricular.json` y, al final, no queda ningún CE `no-cubierto`.
- **Prioridad**: alta.
- **Complejidad**: media para el etiquetado y alta en total.

### B3. Completar los contenidos teóricos

- **Objetivo**: un tema (o varios) por cada unidad CETI con todos sus apartados.
- **Asignaturas**:
  - PPS03-05.
  - IC02-04 y IC06-07.
  - IC01 e IC05, que proceden de la clase: completarlas con el PDF.
  - HE01, completar; HE02-05.
  - AFI01-05.
  - NDC01-05.
- **Temas**: según `MAPA-UNIDADES.md`:
  - En las unidades largas, un tema por cada 3-4 apartados, como en BRS06-07.
  - En NDC04, que tiene 191 páginas con la guía AEPD duplicada, el tema se basa en el PDF de
    contenidos y la guía se resume.
- **CETI**: PDF de contenidos de cada unidad y complementarios marcados como `complementario`.
- **RA/CE**: todos los del RA de cada unidad.
- **Frontend**: ninguno (la vista de tema ya soporta secciones, tablas y código).
- **Backend**: ninguno.
- **Contenidos**:
  - Redacción propia.
  - Las correcciones de errores del material se marcan en la sección, como en PPS02 (OWASP
    Top 10 no es anual).
  - Se actualiza la normativa caducada:
    - NIS2 y su transposición;
    - el ENS de 2022, RD 311/2022;
    - DORA;
    - el Reglamento de IA si un tema lo trata.
  - Cada actualización indica su fecha.
- **Laboratorios**: ninguno.
- **Dependencias**: ninguna.
- **Pruebas**:
  - `content.test.js`.
  - Revisión de que cada apartado del mapa tiene sección (script de comparación, como
    `cobertura_examenes.py`, pero sobre apartados).
- **Aceptación**:
  - El 100 % de los apartados de `MAPA-UNIDADES.md` está presente.
  - Palabras por página de CETI en línea con BRS (`E-contenidos-datos.md`).
- **Prioridad**: alta.
- **Complejidad**: alta, por volumen (22 unidades, unas 2500 páginas).

### B4. Resúmenes y recursos didácticos

- **Objetivo**: cada tema con resumen, objetivos, ideas clave y mapa conceptual.
- **Asignaturas**: todas.
- **Temas**: todos, incluidos los publicados.
- **CETI**: los `*_MapaConceptual.png` de cada unidad, sin transcribir hasta ahora.
- **RA/CE**: transversal.
- **Frontend**: bloque «Ideas clave» al final de la teoría; mapa conceptual como diagrama
  Markdown o SVG propio, no la imagen de CETI.
- **Backend**: campo opcional `keyPoints` en `topic.json`.
- **Contenidos**: transcribir los 36 mapas conceptuales en diagramas propios; ideas clave.
- **Laboratorios**: ninguno.
- **Dependencias**: B3 de cada unidad.
- **Pruebas**:
  - `content.test.js` (estructura).
  - Playwright `08-visual`: captura de un tema con mapa.
- **Aceptación**: todos los temas tienen `summary`, `objectives` y `keyPoints`; las 36 unidades
  tienen su mapa.
- **Prioridad**: media.
- **Complejidad**: baja.

### B5. Biblioteca de conceptos

- **Objetivo**: fichas para los 113 términos que faltan y aparecen en CETI (G §3).
- **B5a**: generalizar la procedencia en `tests/concepts.test.js` y en el modelo:
  - `origin` admite `ceti:<UNIDAD>#<apartado>`;
  - `topics` admite cualquier tema publicado;
  - la lista de términos prohibidos se limita a las fichas de la clase.
- **Asignaturas**: todas.
- **Temas**: cada ficha enlazada al menos a un tema.
- **CETI**: evidencia por unidad en `datos/conceptos-propuestos.json`.
- **RA/CE**: transversal.
- **Frontend**: ninguno (la biblioteca ya existe); quizá enlazar los términos dentro del texto
  de los temas.
- **Backend**: validación de `origin` ampliada.
- **Contenidos**: 113 fichas en el orden de G §5 y, en cada unidad nueva, sus términos.
- **Laboratorios**: ninguno.
- **Dependencias**: B5a antes de cualquier ficha; para cada ficha, el tema que la enlaza.
- **Pruebas**:
  - `concepts.test.js` con un inventario por unidad (como el de la clase).
  - `06-concepts`.
- **Aceptación**: los 113 términos tienen ficha o hay una exclusión justificada en el registro;
  el buscador los encuentra.
- **Prioridad**: media; B5a, alta, porque es barata y desbloquea.
- **Complejidad**: baja para B5a y media para las fichas.

### B6. Recuperar e integrar los ejercicios originales

- **Objetivo**: incorporar las ≈ 882 preguntas de examen, las autoevaluaciones y los casos de
  CETI. Hoy hay 122 incorporadas según la detección automática; en realidad son todas las de
  BRS07-09 y PPS01-02, más algunas sueltas.
- **Asignaturas**: todas.
- **Temas**: BRS01-06 y los de la clase (IC01, IC05, HE01, `vulnerability-management`), que
  tienen preguntas de redacción propia sin `origin`; después, las unidades nuevas (con B3).
- **CETI**: `Examen para *.pdf`; autoevaluaciones y casos dentro de los PDF de contenidos
  (recuentos en `datos/ceti-actividades.json`).
- **RA/CE**: los de cada unidad.
- **Frontend**: ninguno.
- **Backend**: ninguno.
- **Contenidos**:
  - Añadir las preguntas originales a la evaluación con `origin: examen`.
  - Marcar `origin` en las existentes (`cyberforge` si son propias).
  - Resolver duplicados.
- **Laboratorios**: ninguno.
- **Dependencias**: B10, si las preguntas van a un banco.
- **Pruebas**:
  - `cobertura_examenes.py` regenerado.
  - Prueba nueva que cuente las preguntas `origin: examen` por unidad frente al recuento de
    CETI.
- **Aceptación**:
  - Cada unidad tiene en su evaluación todas las preguntas de todos los intentos de su
    examen (salvo duplicados exactos, anotados).
  - El 100 % de ejercicios y preguntas tiene `origin`.
- **Prioridad**: alta.
- **Complejidad**: media.

### B7. Ejercicios complementarios

- **Objetivo**: ejercicios propios donde el material no evalúa un CE, sobre todo los prácticos
  (cálculo, interpretación de salidas, ordenación de procedimientos).
- **Asignaturas**: todas.
- **Temas**: según `ejercicios_necesarios` de la matriz.
- **CETI**: ninguno (son propios).
- **RA/CE**: los CE con `ejercicios_necesarios` no vacío.
- **Frontend**: no hace falta un tipo nuevo de ejercicio; si se quiere uno «numérico con
  tolerancia» (subnetting, cálculo de riesgo), añadirlo en `AnswerControl.vue`.
- **Backend**: corrección del tipo nuevo en `grading.js` (si se añade).
- **Contenidos**: mínimo 2 ejercicios por CE práctico y variedad de tipos (hoy el 53 % son de
  opción única: 115 de 215).
- **Laboratorios**: ninguno.
- **Dependencias**: B3 del tema.
- **Pruebas**: `grading.test.js` (tipo nuevo); `content.test.js`.
- **Aceptación**: ningún CE práctico sin ejercicio; opción única por debajo del 40 %.
- **Prioridad**: media.
- **Complejidad**: media.

### B8. Casos prácticos

- **Objetivo**: convertir las 36 tareas oficiales y los casos del material en casos
  autocorregibles (tipo `case`, con criterios cerrados), y en laboratorio cuando la tarea sea
  técnica.
- **Asignaturas**: todas; en NDC e IC son la forma principal de evaluar.
- **Temas**: uno por unidad como mínimo.
- **CETI**: `Enunciado_*_Tarea.pdf`, con su rúbrica (apartados y criterios en
  `datos/ceti-actividades.json`); casos de los PDF.
- **RA/CE**: RA1 de IC, todos los de NDC, RA2-3 y RA5 de AFI.
- **Frontend**: si un caso necesita entregar un documento (EIPD, informe pericial), plantilla
  estructurada con campos verificables, no texto libre.
- **Backend**: corrección por campos del caso estructurado (por ejemplo, fechas de
  notificación).
- **Contenidos**: adaptar cada tarea:
  - la de BRS09 sirve de modelo;
  - las que dependen de recursos externos se sustituyen según B §4.
- **Laboratorios**: los casos técnicos pasan a B9.
- **Dependencias**: B3.
- **Pruebas**: `content.test.js`; e2e de corrección de un caso estructurado.
- **Aceptación**: las 36 tareas tienen un equivalente evaluable o una exclusión justificada en
  el registro.
- **Prioridad**: alta.
- **Complejidad**: media.

### B9. Laboratorios

- **Objetivo**: los 41 laboratorios propuestos en `datos/laboratorios.json` (H §3), con el
  mismo estándar que los 12 actuales.
- **B9a, infraestructura previa**:
  - **Topologías de varias máquinas por sesión** en `lab-manager`: `lab.json` declara
    `machines` (atacante, objetivo, IDS) y la red interna de la sesión.
  - Imagen con Suricata o Snort: no están en los repositorios de Debian 12 usados (comprobado
    con `apt-cache policy`). Hace falta una imagen propia; queda **por verificar** si sirven los
    paquetes de backports, de Debian 13 o la imagen oficial de Suricata, o si hay que
    compilarla.
  - Límite de memoria configurable por laboratorio.
  - Necesario para:
    - `segmentacion-enrutamiento`;
    - `tunel-vpn-sedes`;
    - `ids-suricata`;
    - `reconocimiento-enumeracion`;
    - `intercepcion-mitm`;
    - `explotacion-servicio`;
    - `post-explotacion-pivotaje`;
    - `web-pentest`.
- **Asignaturas**: todas.
- **Temas**: los de cada unidad.
- **CETI**: las tareas técnicas y los casos.
- **RA/CE**: los `requiere_practica` de la matriz (lista exacta en `matriz-curricular.csv`).
- **Frontend**: en `LabView.vue`, selector de máquina y terminal por máquina para las
  topologías de varias máquinas.
- **Backend**: `labmgr.js`, `labEnv.js` y `labAgent.js` con varias máquinas; limpieza de redes y
  máquinas por sesión.
- **Contenidos**: escenario, conclusión, actividades y comprobaciones de cada laboratorio.
- **Laboratorios**: orden por prioridad:
  - **Alta y un solo contenedor (primero)**:
    - `xss-sesiones-cabeceras` (PPS03, defensivo);
    - `contrasenas-roles-antibots`;
    - `git-ci-despliegue`;
    - `adquisicion-imagen-custodia`;
    - `triaje-alertas`;
    - `triaje-host-comprometido`;
    - `auditoria-contrasenas`;
    - `politica-contrasenas-pam`;
    - `analisis-trafico-tshark`.
  - **Alta con varias máquinas (después de B9a)**:
    - `segmentacion-enrutamiento`;
    - `ids-suricata`;
    - `reconocimiento-enumeracion`;
    - `explotacion-servicio`;
    - `web-pentest`.
  - **Media y baja**: el resto, por unidad, al desarrollar cada unidad.
- **Dependencias**: B3 de la unidad; B9a para los de varias máquinas.
- **Pruebas**:
  - Especificación `tests/e2e/labs/<id>.json` con estado inicial, negativos, solución por API
    y tecleada, y reinicio.
  - `11-isolation` ampliado a topologías.
  - Playwright `04-lab` en un laboratorio de varias máquinas.
- **Aceptación**:
  - Cada laboratorio pasa su especificación en la pila aislada.
  - No queda ninguna máquina ni red tras la limpieza.
  - Consumo dentro de los límites con 8 sesiones simultáneas.
- **Prioridad**: alta.
- **Complejidad**: alta (B9a, muy alta).

### B10. Evaluaciones

- **Objetivo**: evaluaciones que midan y no se puedan superar por repetición.
- **Asignaturas**: todas.
- **Temas**: todos.
- **CETI**: los modelos de examen (intentos).
- **RA/CE**: todos.
- **Frontend**:
  - intento con preguntas al azar del banco;
  - corrección detallada solo al aprobar o tras N intentos;
  - historial de intentos;
  - evaluación final por asignatura (opcional).
- **Backend**:
  - `assessment.bank` (todas las preguntas) y `assessment.size` (preguntas por intento);
  - el intento se genera en el servidor y se firma (id de intento) para corregir solo esas
    preguntas;
  - opciones barajadas;
  - se guarda la nota del primer intento además de la mejor.
- **Contenidos**: las preguntas de examen originales forman el banco (B6).
- **Laboratorios**: ninguno.
- **Dependencias**: B1, para que el historial sea por perfil.
- **Pruebas**:
  - `grading.test.js`: intento aleatorio, preguntas ajenas al intento rechazadas.
  - `01-progress` actualizado.
  - Playwright `02-learning`.
- **Aceptación**: dos intentos consecutivos no tienen el mismo conjunto ni el mismo orden; no se
  revelan las soluciones antes de aprobar o de agotar los intentos.
- **Prioridad**: alta.
- **Complejidad**: media.

### B11. Corrección del sistema de progreso

- **Objetivo**: resolver los problemas P1 a P10 de `I-progreso.md`.
- **Asignaturas**: todas.
- **Temas**: ninguno en concreto.
- **CETI**: ninguno.
- **RA/CE**: P10, progreso por RA/CE (depende de B2).
- **Frontend**:
  - `ProgressView` con «x % de lo publicado · y % del módulo», unidades pendientes
    visibles y progreso por RA;
  - ejercicios resueltos con solución, marcados.
- **Backend**:
  - `summary.js`: porcentaje de la asignatura sobre todas sus unidades;
  - porcentaje global ponderado por horas del RD;
  - puntuación de ejercicios por intentos;
  - vista derivada por CE.
- **Contenidos**: ninguno.
- **Laboratorios**: ninguno.
- **Dependencias**: B1 para P1 y P2; B2 para P10.
- **Pruebas**: casos nuevos de P3 a P6 en `progress.test.js` y `01-progress`; Playwright
  `05-progress`.
- **Aceptación**:
  - Una asignatura con unidades «en preparación» no puede mostrar 100 % ni «completada».
  - El progreso anterior se conserva.
- **Prioridad**: crítica para P1 y P2; alta para P3 y P4; media para el resto.
- **Complejidad**: media.

### B12. Integración y verificación

- **Objetivo**: comprobar todo junto antes de cada despliegue y al cerrar cada fase.
- **Asignaturas**: todas.
- **Temas**: todos.
- **CETI**: ninguno.
- **RA/CE**: todos.
- **Frontend**: Playwright completo; capturas de referencia actualizadas; accesibilidad (axe)
  sin infracciones.
- **Backend**: `npm test` y `scripts/test-e2e.sh` completos.
- **Contenidos**: regenerar todos los datos de `docs/auditoria/` y comparar con la versión
  anterior.
- **Laboratorios**:
  - todas las especificaciones;
  - prueba de carga con 8 sesiones;
  - limpieza sin restos (`docker ps`, `docker network ls`).
- **Dependencias**: cada fase.
- **Pruebas**: todas.
- **Aceptación**:
  - Todo pasa en la pila aislada.
  - Despliegue con `scripts/deploy-homelab.sh` y comprobación de solo lectura del servicio
    publicado.
- **Prioridad**: alta (continua).
- **Complejidad**: baja por iteración.

### B13. Auditoría final independiente

- **Objetivo**: un agente distinto, sin el contexto del desarrollo, repite esta auditoría con
  los mismos scripts y comprueba la definición de «unidad terminada» en todas las unidades.
- **Asignaturas**: todas.
- **Temas**: todos.
- **CETI**: todos los documentos.
- **RA/CE**: los 178 CE.
- **Frontend**: revisión manual de una muestra de temas por asignatura.
- **Backend**: revisión de seguridad de la autenticación y del `lab-manager`.
- **Contenidos**: muestreo de exactitud técnica y normativa (fechas de normas).
- **Laboratorios**: ejecución de todas las especificaciones y una partida manual por
  asignatura.
- **Dependencias**: B1-B12.
- **Pruebas**: todas.
- **Aceptación**:
  - 0 CE sin cubrir.
  - Todas las preguntas de examen integradas o con exclusión justificada.
  - Todos los laboratorios validados.
  - Ningún riesgo crítico o alto abierto.
- **Prioridad**: final.
- **Complejidad**: media.

## 4. Estimación relativa

| Bloque | Complejidad | Volumen de trabajo |
|:--|:--|:--|
| B1 | Alta | Medio |
| B2 | Media | Medio |
| B3 | Alta | **Muy alto**: 22 unidades |
| B4 | Baja | Medio |
| B5 | Baja/Media | Alto: 113 fichas |
| B6 | Media | Alto: unas 760 preguntas |
| B7 | Media | Alto |
| B8 | Media | Medio: 36 tareas |
| B9 | Alta / muy alta (B9a) | **Muy alto**: 41 laboratorios |
| B10 | Media | Bajo |
| B11 | Media | Bajo |
| B12 | Baja | Continuo |
| B13 | Media | Medio |

Ritmo observado en esta fase: una unidad completa (tema, ejercicios, examen y laboratorio
validado) por sesión de trabajo larga. Las unidades de NDC y AFI no necesitan infraestructura
nueva y deberían ir más rápido.
