---
paths:
  - "web/**"
  - "tests/playwright/**"
---

# Interfaz

- La interfaz no decide nada: identidad, permisos, notas y estado vienen de la API. Ocultar un botón no es autorizar.
- `v-html` solo con `inline()`, `paragraphs()` o HTML que el servidor genera del Markdown del repositorio. Nunca texto de usuarios sin escapar.
- La CSP no admite `style` ni scripts en línea, ni recursos `data:` (salvo imágenes).
- Colores y tipografía, de `web/src/styles/main.css`; componentes, de `web/src/components/ui/`. El estado no se transmite solo con color.
- Si cambia un DTO del backend, cambia `web/src/api/types.ts`: nada comprueba automáticamente que coincidan.
- Un veredicto deja de mostrarse cuando el alumno cambia la respuesta.
