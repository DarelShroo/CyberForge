---
name: revisar-cambio
description: "Revisión independiente de un cambio de CyberForge con un modelo distinto del que lo escribió y, si es sensible, con el ingeniero de seguridad. Úsalo antes de dar por terminado un cambio de riesgo medio o alto."
argument-hint: "[ficheros o referencia de git]"
---

# Revisión independiente

Alcance: $ARGUMENTS (sin argumentos, los ficheros que ha cambiado esta sesión).

1. **Delimita.** Lista los ficheros del cambio. El árbol suele tener trabajo ajeno sin confirmar: no lo incluyas.
2. **Elige el modelo.** `code-reviewer` es Opus. Si el código lo escribió Opus, lánzalo con `model: sonnet`. En riesgo alto, los dos: uno con cada modelo.
3. **Encarga** a `code-reviewer` los requisitos literales, los criterios de aceptación y los ficheros. No incluyas tus conclusiones ni las del implementador.
4. **Añade `security-engineer`** en paralelo si el cambio toca `auth/`, `common/guards/`, `laboratories/`, `admin/`, `lab-runner/`, `lab-env/`, secretos, `v-html` o la exposición de red.
5. **Contrasta.** Comprueba cada hallazgo bloqueante en el código antes de aceptarlo, y repite tú la prueba decisiva. Si dos revisores discrepan, decide con una prueba, no por mayoría.
6. **Resuelve.** Cada hallazgo queda corregido (con prueba), descartado (con motivo) o pendiente (dicho a la persona).
