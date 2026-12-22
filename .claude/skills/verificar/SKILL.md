---
name: verificar
description: "Ejecuta en CyberForge las comprobaciones que corresponden a los ficheros cambiados y resume los resultados reales. Úsalo antes de afirmar que algo funciona o de cerrar una tarea."
argument-hint: "[zonas]"
---

# Verificar

Lo que hay sin confirmar:

!`git status --short | head -60`

1. **Rápidas** (siempre): `node .claude/hooks/quality-gate.mjs <zonas>`. Zonas: `backend`, `interfaz`, `contenido`, `lab-runner`, `agentes`.
2. **Según lo que cambió**:

| Cambio | Además |
|:--|:--|
| API, worker, progreso, migraciones | `npm run build --prefix backend && npm run test:integration --prefix backend` (usa `dist/`: compila antes) |
| Evaluadores o validador | `node scripts/auditoria/mutacion-evaluadores.mjs` (~5 min, en segundo plano) |
| Interfaz | `npm run build` y Playwright en la VM de Kata |
| `lab-runner/` | `docker build -o lab-runner/dist lab-runner` (pasa `go vet` y las pruebas) |
| Laboratorio con máquina | `CYBERFORGE_LABS=<id> scripts/kata/test-vm.sh test tests/e2e/10-labs.test.js` |
| Compose o scripts | `docker compose config -q`, `bash -n <script>` |
| Fundamentos | `python3 scripts/fundamentos/cobertura.py --check` |

3. **Informa** con una tabla: orden, resultado literal (por ejemplo, «161/161») y lo que **no** se ha ejecutado con su motivo. Un fallo se dice, aunque sea anterior al cambio.

Nunca contra el puerto 8080.
