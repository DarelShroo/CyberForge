---
paths:
  - "content/subjects/**"
  - "content/concepts/**"
  - "content/*.json"
  - "docs/curso/**"
---

# Contenido educativo

- `../CETI` es de solo lectura. La procedencia se anota en `docs/curso/`, no en el contenido visible: sin apartados de «Fuentes».
- No se inventa ni se pierde contenido original. Una transformación se comprueba contra la fuente.
- Los identificadores publicados son estables: el progreso y los enlaces dependen de ellos. Un traslado se declara en `content/moves.json`.
- La terminología vive en `content/concepts/`; un tema la enlaza, no la redefine.
- Todo cambio pasa `node .claude/hooks/quality-gate.mjs contenido`.
- `docs/curso/REGISTRO.md` es el registro de trabajo: léelo al empezar y actualízalo al terminar.
