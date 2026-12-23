---
paths:
  - "backend/src/**"
---

# Backend

- Controlador: HTTP y DTO. Servicio: decisiones. Repositorio: datos. Un módulo usa de otro solo lo que exporta, sin ciclos nuevos.
- Cada ruta exige sesión. `@Public()` se añade también a la lista de `backend/test/integration/security.spec.ts`; lo que no es para cualquier alumno lleva `@RequirePermission`: sin él, la ruta queda abierta a todos.
- El usuario sale de `@CurrentUser()`, nunca de la petición. Lo ajeno responde igual que lo inexistente.
- Lo que viene de fuera es `unknown` hasta validarlo. Sin `any`.
- Error previsto: `AppError` con código estable. Lo demás llega al filtro global. Un `catch` que ignora algo explica por qué.
- Una ruta costosa o que escribe tiene límite de peticiones. Ninguna acción repetible crea filas sin tope.
- Si cambia una respuesta: prueba de integración de su forma y `web/src/api/types.ts` en el mismo cambio.
- `src/generated/` y `dist/` son generados. Las pruebas de integración usan `dist/`: compila antes.
