---
paths:
  - "backend/src/catalog/{grading,questions,question-view,content-validator,evidence-spec}.ts"
  - "backend/src/evaluations/**"
  - "backend/src/laboratories/evidence.ts"
  - "backend/src/subjects/subjects.service.ts"
---

# Evaluación

Una respuesta incorrecta nunca se acepta como correcta.

- La nota y el veredicto los calcula siempre el servidor. Al navegador no llegan respuestas, patrones ni reglas: `publicQuestion` se construye campo a campo.
- Una respuesta ausente, vacía, malformada o de otro tipo es incorrecta, no un error 500 ni un acierto.
- Las claves de la petición se leen con `Object.hasOwn`.
- Un tipo de pregunta o un campo nuevo exige: validador, vista pública, solución, prueba exhaustiva y mutante en `scripts/auditoria/mutacion-evaluadores.mjs`.
- Antes de terminar: `npm run test:unit --prefix backend`, integración (`anti-fraud.spec.ts`) y la mutación de evaluadores.
- `qa-engineer` diseña las pruebas y `code-reviewer` revisa. No es opcional.
