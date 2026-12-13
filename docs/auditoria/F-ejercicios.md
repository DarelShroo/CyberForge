# F. Inventario de ejercicios (análisis)

Fecha: 2026-12-11. Las tablas por unidad están en `F-ejercicios-datos.md` (generado). La
coincidencia automática de preguntas de examen está en `datos/cobertura-examenes.json`;
**subestima** las preguntas reformuladas, así que los recuentos de abajo se basan en el campo
`origin` de los `topic.json`.

## 1. Material original de CETI

| Tipo | Cantidad | Dónde |
|:--|--:|:--|
| Preguntas de modelo de examen (todos los intentos) | ≈ 882 | `Examen para *.pdf` (36 ficheros) |
| Autoevaluaciones dentro de los PDF de contenidos | ≈ 119 | recuentos por unidad en `datos/ceti-actividades.json` |
| Casos prácticos dentro de los PDF | ≈ 110 | ídem |
| Tareas oficiales con rúbrica | 36 | `Enunciado_*_Tarea.pdf` |

Los recuentos de autoevaluaciones y casos son aproximados (se cuentan encabezados).

## 2. Ya incorporado

- Preguntas de examen con `origin: examen`: **138**, en BRS07 (33), BRS08 (29), BRS09 (30),
  PPS01 (20) y PPS02 (26). Son todas las de esas 5 unidades: 134 en CETI; algunas
  preguntas de varias partes se dividieron.
- Ejercicios con `origin`: autoevaluación 29, caso 11, tarea 6, propios (`cyberforge`) 45.
- Sin `origin`: **124 ejercicios y 162 preguntas de evaluación** (BRS01-06, el tema de bastionado
  Linux y los cuatro temas de la clase). Son de redacción propia; en BRS05 se comprobó a mano que
  no reproducen el examen original.

## 3. Pendiente

| Unidad | Pendiente |
|:--|:--|
| BRS01-06 | Las ≈ 124 preguntas de examen originales; autoevaluaciones y casos del material; adaptar las 6 tareas; marcar `origin` en lo existente |
| IC01, IC05, HE01 | Examen original (20, 25, 20), autoevaluaciones (5, 5, 11), tareas |
| PPS03-05, IC02-04, IC06-07, HE02-05, AFI01-05, NDC01-05 | Todo: ≈ 620 preguntas de examen, autoevaluaciones, casos y tareas |

Total pendiente: **≈ 750 preguntas de examen** y 31 tareas.

## 4. Tipos y adaptación

- Distribución actual: opción única 115 (53 %), caso 54, respuesta escrita 19, emparejar 14,
  opción múltiple 7, ordenar 6. Demasiada opción única: los ejercicios propios deben priorizar
  `input` (órdenes, valores, cálculos), `order` (procedimientos) y `case`.
- Las preguntas de examen de CETI son casi todas de opción única o V/F; entran tal cual en la
  evaluación (o en el banco de B10).
- **Las autoevaluaciones V/F** se convierten en `choice` de dos opciones con explicación.
- **Las tareas**: las técnicas pasan a laboratorio (BRS, PPS, HE, AFI, IC03, IC06-07); las
  documentales, a casos estructurados con criterios cerrados (NDC, IC01-02, IC04-05, AFI05).
  Las que dependen de recursos externos se adaptan según `B-inventario-ceti.md` §4.
- **Necesidades por tema**: la columna `ejercicios_necesarios` de
  `datos/matriz-curricular.json` dice, por CE, qué tipo de ejercicio falta (cálculo de subredes,
  matriz de riesgo, plazos de notificación, orden de volatilidad…).
- Las preguntas sin solucionario oficial se resuelven a partir del contenido de la unidad y
  se justifican en `explanation`. En el texto extraído de los 36 modelos de examen no
  aparecen las respuestas marcadas (búsqueda de «respuesta correcta» y «retroalimentación»).
  No se ha comprobado si los PDF marcan la respuesta con formato visual.
