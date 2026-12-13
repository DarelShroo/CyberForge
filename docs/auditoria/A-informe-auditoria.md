# A. Informe general de auditoría del repositorio

Fecha: 2026-12-11. Rama `master`, con cambios sin confirmar: todo el trabajo desde el segundo
commit (BRS01-09, PPS01-02, aislamiento de laboratorios, biblioteca, nueva interfaz) está en el
árbol de trabajo y **no tiene commit**. Las afirmaciones de «funciona» se basan en pruebas
ejecutadas en esta auditoría sobre la pila aislada (`cyberforge-e2e`, puerto 18080), nunca
sobre la instancia real. Las pruebas que no se han vuelto a ejecutar se indican.

## 1. Arquitectura

| Pieza | Tecnología | Función |
|:--|:--|:--|
| `web` | Node.js 22, Express 5, `marked` (~2100 líneas en `server/`) | API REST y SPA; lee `content/` (montado de solo lectura) y guarda el progreso en `DATA_DIR/progress.json` |
| SPA | Vue 3, Vite, TypeScript, Tailwind, reka-ui, xterm.js (~4400 líneas en `web/src`) | 12 vistas: inicio, asignaturas, asignatura, tema, laboratorios, laboratorio, biblioteca, categoría, concepto, favoritos, progreso, 404 |
| `lab-manager` | `server/labmgr.js` | Único servicio con el socket de Docker. Crea **una máquina por navegador** (cookie `cf_sid`) en su propia red interna sin Internet; la destruye tras 30 min sin uso o 4 h; máx. 8 activas |
| Máquina de laboratorio | Debian 12 (`lab-env/`), tini, sshd, agente HTTP | Escenario por `setup.sh`; comprobaciones `checks/*.sh` que leen el estado real; terminal PTY por WebSocket; nano y vim |
| Contenido | JSON + Markdown en `content/` | 6 asignaturas, 18 temas publicados, 12 laboratorios, 205 conceptos |
| Despliegue | `docker compose`; homelab (VM 101, detrás de proxy inverso con TLS) | Solo mediante `scripts/deploy-homelab.sh` |

Medidas de seguridad de las máquinas: `cap_drop: ALL` más las capacidades mínimas, sin
Internet, una red por sesión, la API rechaza peticiones que vengan del bloque de laboratorio,
`no-new-privileges` y límites por máquina (256 MB de memoria sin swap, 0,5 CPU, 256 procesos). El `lab-manager` tiene el socket de Docker
(equivale a root en el host); se mitiga con sistema de ficheros de solo lectura, sin
capacidades y escuchando solo en la red interna `ctl`.

## 2. Funcionalidades y verificación

| Funcionalidad | Estado | Evidencia |
|:--|:--|:--|
| Navegación asignaturas → unidades → temas | Funciona | Playwright `01-navigation` (75/75 en esta auditoría) |
| Teoría en secciones Markdown | Funciona | `content.test.js` (estructura) y Playwright `02-learning` |
| Ejercicios (6 tipos) corregidos en el servidor | Funciona | `grading.test.js`, `tests/e2e/01-progress` |
| Evaluación por tema con nota de corte | Funciona (con problemas de diseño, ver I) | `grading.test.js`, `01-progress` |
| Laboratorios con terminal real y comprobaciones del estado | Funciona: 12/12 laboratorios | `tests/e2e/10-labs` (estado inicial, fallos esperados, solución por API y tecleada en el terminal, reinicio), ver H |
| Aislamiento de máquinas por usuario y limpieza | Funciona | `tests/e2e/11-isolation` |
| Persistencia del progreso tras reinicio | Funciona | `tests/e2e/03-persistence` |
| Biblioteca de conceptos | Funciona (205 fichas, limitada a la clase del 10-12) | `concepts.test.js`, `06-concepts`, Playwright `03-library` |
| Accesibilidad y diseño adaptable | Funciona en las vistas probadas | Playwright `06-responsive`, `07-accessibility` (axe), `08-visual` |
| Usuarios / autenticación | **No existe** | Un único perfil por instalación (ver I, P1) |
| Progreso por RA/CE | **No existe** | ver I, P10 |
| Banco de preguntas aleatorio | **No existe** | ver F |

Resultado de las pruebas en esta auditoría:

- `npm test` (unitarias y de contenido): **44/44**.
- `scripts/test-e2e.sh` completo en la pila aislada: **109/109** (`datos/e2e-auditoria.txt`).
- Playwright (`scripts/test-ui.sh`) en la pila aislada: **75/75**.

## 3. Estado del contenido (resumen; detalle en D, E, F y H)

| Asignatura | Unidades CETI | Unidades con tema | Temas | Palabras | Ejercicios | Preguntas eval. | Labs |
|:--|--:|--:|--:|--:|--:|--:|--:|
| Bastionado de redes y sistemas (BRS) | 9 | 9 | 13 | 38 999 | 165 | 213 | 9 |
| Puesta en producción segura (PPS) | 5 | 2 | 3 | 6 055 | 34 | 57 | 2 |
| Incidentes de ciberseguridad (IC) | 7 | 2 | 2 | 3 617 | 10 | 20 | 0 |
| Hacking ético (HE) | 5 | 1 | 1 | 1 181 | 6 | 10 | 0 |
| Análisis forense informático (AFI) | 5 | 0 | 0 | 0 | 0 | 0 | 0 |0
| Normativa de ciberseguridad (NDC) | 5 | 0 | 0 | 0 | 0 | 0 | 0 |
| **Total** | **36** | **14** | **19**\* | | **215** | **300** | **12**\*\* |

\* Contando el tema `vulnerability-management` de PPS, que procede de la clase y no de una
unidad. \*\* El laboratorio `linux-service-hardening` es anterior y transversal.

Cobertura curricular (RD 479/2020, 178 CE): **23 cubiertos, 31 parciales, 11 solo teóricos y 113
sin cubrir**. Los módulos 5024 (Análisis forense) y 5026 (Normativa) están al 0 %. Detalle en
`D-cobertura-curricular.md`.

## 4. Problemas y riesgos

| # | Hallazgo | Gravedad |
|:--|:--|:--|
| R1 | Instancia pública sin autenticación y con un único progreso compartido por todos los visitantes; cualquiera puede llamar a `POST /api/progress/reset` | Crítica |
| R2 | Trabajo sin commit: meses de contenido y código solo en el árbol de trabajo de un equipo | Alta |
| R3 | Porcentajes de asignatura y global calculados solo sobre lo publicado (una asignatura al 29 % de su temario puede mostrarse «completada») | Alta |
| R4 | Evaluaciones superables por ensayo y error (preguntas fijas, corrección detallada, intentos ilimitados) | Media |
| R5 | Los temas BRS01-06 y los de la clase no incorporan las preguntas originales de examen de CETI ni marcan `origin`; la trazabilidad pregunta→CETI es incompleta (ver C y F) | Media |
| R6 | La biblioteca de conceptos solo admite conceptos de la clase del 10-12: las unidades nuevas no pueden añadir fichas sin cambiar la prueba de procedencia | Media |
| R7 | Las máquinas de laboratorio son de un solo contenedor: no hay topologías de varias máquinas (atacante, víctima, IDS), necesarias para HE, IC06/07 y BRS RA4 | Media (bloquea módulos enteros) |
| R8 | Herramientas de CETI no disponibles en Debian 12 (Snort, Suricata, Zeek, ELK, Metasploit, Volatility 3, jadx) y límite de 256 MB por máquina | Media |
| R9 | El `lab-manager` tiene el socket de Docker (equivale a root en el host) | Baja (mitigado y documentado) |
| R10 | PPS01 y PPS02 no están desplegados en el homelab | Baja |

## 5. Qué no se ha podido verificar

- El estado del homelab (no se ha tocado en esta auditoría; solo consultas de lectura en
  sesiones anteriores).
- La disponibilidad actual de los recursos externos de las tareas (ver B §4).
- La validez pedagógica de las respuestas de examen deducidas en PPS02 (no hay solucionario
  oficial; se dedujeron del contenido).
- El rendimiento con varios alumnos simultáneos más allá de las pruebas de aislamiento
  (límite de 8 máquinas activas).
