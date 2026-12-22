# Pruebas

Una prueba vale por los errores que detecta. La cobertura de líneas dice qué código se
ejecutó, no qué se comprobó: sirve para encontrar huecos, no como objetivo.

## Qué hay y dónde

| Nivel | Dónde | Qué usa | Cómo |
|:--|:--|:--|:--|
| Unitarias del backend | `backend/test/unit/` | Jest, sin servicios | `npm run test:unit --prefix backend` |
| Integración y contrato HTTP | `backend/test/integration/` | Procesos compilados, PostgreSQL y Redis desechables (Testcontainers), laboratorios simulados (`backend/test/support/fake-lab.ts`) | `npm run build --prefix backend && npm run test:integration --prefix backend` |
| Unitarias de la interfaz | `tests/terminal-commands.test.js` | `node --test` | `npm test` |
| Gestor de laboratorios | `lab-runner/internal/` | `go vet`, `go test`, dentro de la construcción | `docker build -o lab-runner/dist lab-runner` |
| e2e con laboratorios reales | `tests/e2e/` | Kata, en una VM desechable | `scripts/kata/test-vm.sh test` |
| Interfaz | `tests/playwright/` | Playwright, axe, capturas | Ídem |
| Mutación de evaluadores | `scripts/auditoria/mutacion-evaluadores.mjs` | Copia temporal del backend | `node scripts/auditoria/mutacion-evaluadores.mjs` |
| Hooks de Claude Code | `.claude/hooks/hooks.test.mjs` | `node --test` | `node .claude/hooks/quality-gate.mjs agentes` |

Un solo fichero: `npm run test:unit --prefix backend -- --testPathPatterns=grading`. Con la
ruta suelta Jest no filtra y ejecuta todas.

El único sustituto admitido es el del borde que no se puede ejecutar (`fake-lab.ts`), con
el mismo protocolo que el real. La base de datos no se simula.

## Exigencia según el riesgo

| Criticidad | Qué es | Qué se exige |
|:--|:--|:--|
| **Crítica** | Evaluadores, validador, autenticación, permisos, progreso, aislamiento | Positivos, negativos y límites por requisito. Enumeración exhaustiva cuando el espacio es finito. Ningún mutante vivo sin explicar. Concurrencia si escribe. Revisión independiente |
| **Alta** | API, laboratorios, publicación de contenido, migraciones | Integración del caso normal, de cada error y de otro usuario. En laboratorios: solución, soluciones incompletas y trampas, en Kata |
| **Media** | Lógica de interfaz, scripts de operación | Unitarias de la lógica; Playwright del recorrido |
| **Baja** | Estilos, textos | Tipos, lint, capturas existentes |

No hay un porcentaje global. Si una zona crítica tiene ramas sin ejecutar, hay que
explicarlas o probarlas.

## Técnicas y cuándo usarlas

| Técnica | En CyberForge |
|:--|:--|
| **Particiones y valores límite** | Por defecto en toda entrada: un caso por clase y los bordes (0, 1, máximo, máximo + 1) |
| **Negativas** | Tantas como positivas o más. En evaluación, siempre |
| **Regresión** | Cada error corregido deja una prueba que falla sin la corrección |
| **Exhaustivas** | Preguntas: 2ⁿ selecciones, n! órdenes. Mejor que muestrear cuando cabe |
| **Basadas en propiedades** | Cuando hay un invariante: barajar y deshacer no cambia la respuesta; repetir una entrega no suma. No hay biblioteca instalada: basta un bucle con semilla fija que se imprima al fallar. Añadir `fast-check` necesita autorización |
| **Mutación** | Obligatoria al tocar evaluadores. Un cambio en ellos añade su mutante. No está generalizada a otros módulos |
| **Contrato** | API ↔ interfaz: `web/src/api/types.ts` se mantiene a mano, así que un cambio de DTO lleva prueba de integración de la forma de la respuesta. API ↔ `lab-runner`: cambia `fake-lab.ts` y las pruebas de Go a la vez |
| **Fuzzing** | Analizadores propios (evidencias, Markdown, patrones de `input`): entradas aleatorias con límite de tiempo, atentos a ReDoS |
| **Carga** | Solo en la pila aislada y con un objetivo escrito. Hoy no hay pruebas de carga |
| **Seguridad** | `security.spec.ts`, `anti-fraud.spec.ts`, `limits.spec.ts`; `docs/security/SECURITY_TESTING.md` |

## Evaluación: casos obligatorios

Correcta · incorrecta · parcial · superconjunto · vacía · ausente · duplicados · tipo
equivocado · índice negativo o fuera de rango · decimal · claves heredadas · orden y
parejas alterados · mayúsculas, acentos y espacios · límites de nota (justo por debajo,
justo en el mínimo) · intento ajeno, caducado o ya entregado · petición enviada sin la
interfaz · dos entregas a la vez.

## Calidad de una prueba

- El nombre dice el comportamiento, no la función.
- Comprueba el resultado observable: respuesta, fila, estado del sistema. No que se llamó a algo.
- Falla si se rompe lo que dice comprobar. Compruébalo al menos una vez.
- No depende del orden, del reloj ni de datos de otra prueba.
- Un fallo intermitente es un error: se investiga. No se reintenta hasta que pase.

## Prohibido

Probar contra la instancia real, quitar o saltarse una prueba para avanzar, relajar una
aserción sin explicar por qué era incorrecta y decir que pasa algo que no se ejecutó.
