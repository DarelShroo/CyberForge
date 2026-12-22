---
paths:
  - "backend/prisma/**"
  - "backend/src/progress/**"
  - "backend/src/database/**"
  - "backend/src/legacy-import/**"
---

# Persistencia

- Ningún cambio puede perder ni duplicar progreso. Piensa en las filas que ya existen.
- El usuario sale de la sesión. Toda consulta de progreso filtra por `userId`; un identificador del navegador nunca decide de quién son los datos.
- Cada acción del alumno es una sentencia atómica o una transacción. Leer, calcular en JavaScript y escribir pierde datos con dos pestañas.
- Repetir una operación no la aplica dos veces.
- Las migraciones confirmadas no se editan. Las destructivas se dividen en pasos y llevan su vuelta atrás.
- El contenido que desaparece se archiva (`archivedAt`), no se borra.
- Prueba de integración con dos peticiones simultáneas para cualquier escritura nueva.
