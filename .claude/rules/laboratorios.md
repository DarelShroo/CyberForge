---
paths:
  - "content/labs/**"
  - "lab-env/**"
  - "lab-runner/**"
  - "backend/src/laboratories/**"
---

# Laboratorios

- Hay dos tipos: **con máquina** (`runtime/`, una microVM de Kata por alumno) y **externos** (`external`, el alumno trabaja en su equipo y entrega evidencias). Formato de los externos: `docs/curso/laboratorios-reales/README.md`.
- No se simula una herramienta real sin autorización. Si algo es ficticio, el escenario lo dice.
- La comprobación mira el estado real y que el servicio siga funcionando. Un fichero escrito a mano, un comentario o un relleno no deben superarla: añade ese intento como negativo en `tests/e2e/labs/<id>.json`.
- `setup.sh` es idempotente y deja siempre el mismo estado. Cada inicio crea una máquina nueva: nada pasa de un alumno a otro.
- El alumno es root en su máquina: todo lo que devuelve es hostil.
- Capacidades de red, solo en `lab-runner/internal/lab/policy.go`, con motivo y revisión de `security-engineer`.
- Límites que sorprenden: 15 s por orden (`/exec`), 60 s por comprobación, el agente escucha en el 7070 y el núcleo de Kata no tiene interfaces `dummy`.
- Un laboratorio no está validado hasta ejecutarlo en Kata: `CYBERFORGE_LABS=<id> scripts/kata/test-vm.sh test tests/e2e/10-labs.test.js`. Si no se ha hecho, se dice.
