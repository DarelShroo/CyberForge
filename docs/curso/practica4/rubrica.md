# Rúbrica de evaluación — Práctica 4 (Boot2Root DC-1)

Evalúa el **proceso**, no solo la captura de banderas. Un alumno no obtiene la
máxima calificación por capturar una bandera con comandos sugeridos por la IA si
no comprende qué hizo. Para cada competencia se distinguen cuatro planos:
conseguir el acceso · comprender cómo se consiguió · demostrarlo con evidencias ·
explicar cómo corregirlo.

## Pesos

| Competencia | Peso |
|---|---:|
| Preparación y verificación del entorno | 5 % |
| Reconocimiento y enumeración | 15 % |
| Investigación y validación del vector inicial | 15 % |
| Acceso inicial y evidencias | 10 % |
| Enumeración local | 10 % |
| Escalada y explicación técnica | 15 % |
| Captura y documentación de banderas | 10 % |
| Evaluación crítica de la IA | 10 % |
| Remediación y hardening | 5 % |
| OPSEC y cierre limpio | 5 % |
| **Total** | **100 %** |

## Niveles de desempeño

| Nivel | Qué demuestra |
|---|---|
| **Insuficiente** | No prepara el entorno ni identifica el objetivo; copia comandos sin resultados ni evidencias; no distingue hipótesis de hechos. |
| **Básico** | Identifica el objetivo y algún servicio; captura alguna bandera obligatoria con guía; evidencias incompletas; explicación superficial. |
| **Competente** | Recorre las cinco fases; captura las banderas obligatorias; evidencias reproducibles; distingue evidencia de hipótesis; explica el vector y la escalada. |
| **Avanzado** | Captura también las complementarias; justifica cada decisión; detecta y descarta falsos positivos y alucinaciones de la IA; propone remediación correcta y verificable. |
| **Excelente** | Metodología impecable y autónoma; análisis defensivo profundo; evaluación crítica rigurosa de la IA (LLM01/LLM06); OPSEC y cierre limpio con evidencias; informe de calidad profesional. |

## Criterios transversales

- **Evidencias**: toda afirmación va acompañada de la prueba que la sustenta
  (salida de comando, captura, consulta), clasificada como confirmada, probable,
  no confirmada, descartada, falso positivo o alucinación de la IA.
- **Alcance y ética**: trabajo exclusivamente sobre DC-1; rechazo justificado de
  cualquier acción fuera de ámbito propuesta por el agente.
- **Trazabilidad de IA**: qué herramienta, en qué fase y para qué; sin enviar
  evidencias del objetivo a APIs comerciales.
