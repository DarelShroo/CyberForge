---
name: desarrollar-cambio
description: "Proceso completo para un cambio relevante de CyberForge: especificación, pruebas primero, implementación, revisión y cierre. Úsalo al crear una funcionalidad, corregir un error no trivial o tocar evaluación, seguridad, datos o laboratorios."
argument-hint: "[descripción del cambio]"
---

# Desarrollar un cambio

Petición: $ARGUMENTS

Para una corrección evidente, no sigas este proceso: hazla y verifica.

## 1. Entender

Lee el código y las pruebas relacionados. Escribe:

- **Comportamiento actual** y dónde está (`ruta:línea`).
- **Requisitos** literales y **criterios de aceptación** comprobables.
- **Negativos y casos límite** que apliquen (lista en AGENTS.md).
- **Riesgo**: bajo, medio o alto. Es alto si toca evaluación, identidad, progreso, aislamiento o infraestructura en uso.

Si falta una decisión que cambia el resultado, pregunta ahora.

## 2. Elegir quién

Con la tabla de CLAUDE.md y `docs/engineering/model-selection.md`. Riesgo bajo: tú solo. Anota en una línea por qué lanzas cada agente. Reparte ficheros para que nadie comparta ninguno.

## 3. Diseño (si hay decisiones)

`software-architect`, y `security-engineer` si cruza una frontera de confianza. Pueden ir en paralelo: solo leen. Decide tú con sus informes.

## 4. Rojo

`qa-engineer`, o tú si el riesgo es bajo, escribe las pruebas desde los criterios. Ejecútalas y guarda el fallo: tiene que ser el esperado. Si TDD no es viable, escribe por qué y qué lo sustituye.

## 5. Verde y limpieza

Implementación mínima, sin tocar las pruebas. Después, refactorización con todo en verde.

## 6. Verificar y revisar

1. Skill `verificar`.
2. Riesgo medio o alto: skill `revisar-cambio`.
3. Hallazgo bloqueante: vuelve al paso 4 con una prueba que lo reproduzca.

## 7. Cerrar

Repasa las seis puertas de `docs/engineering/definition-of-done.md`. Si ha aparecido una decisión, restricción o trampa que volverá, sigue «Recordar» en `docs/engineering/ai-workflow.md`. Informa de qué cambió, qué se ejecutó con su resultado, qué se supuso y qué queda pendiente. No hagas commit si no se ha pedido.
