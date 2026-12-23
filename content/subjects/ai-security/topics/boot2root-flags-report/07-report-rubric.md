## Informe técnico y rúbrica

El informe es el entregable principal de la práctica. Sigue la estructura de un [informe técnico de auditoría](#/biblioteca/conceptos/informe-tecnico-auditoria) y se complementa con un resumen no técnico en la línea del [informe ejecutivo](#/biblioteca/conceptos/informe-ejecutivo). Los dos documentos de apoyo, la **plantilla de informe** y la **rúbrica**, se ofrecen como recurso descargable del tema: aquí se explica cómo usarlos.

### Qué debe contener

- **Alcance y reglas de compromiso:** objetivo, límites y autorización.
- **Preparación:** el entorno, el motor de IA y las medidas de aislamiento.
- **Cronología y metodología:** las fases recorridas, en orden, con fechas.
- **Hallazgos:** cada uno con evidencia numerada, [CVE](#/biblioteca/conceptos/cve) o [CWE](#/biblioteca/conceptos/cwe) si procede, impacto y clasificación.
- **Banderas:** cómo se obtuvo cada una y qué demuestra, **sin copiar credenciales**.
- **Escalada y explicación técnica:** la causa, no solo el resultado.
- **Evaluación crítica de la IA:** aciertos, errores, alucinaciones detectadas y cómo las verificaste.
- **Remediación:** cómo se corrige cada hallazgo y cómo se comprueba que desapareció.
- **OPSEC y cierre:** reglas respetadas y evidencias del cierre.

### La rúbrica por competencias

Se puntúa por competencias, con estos pesos:

| Competencia | Peso |
|:--|--:|
| Preparación | 5 % |
| Reconocimiento y enumeración | 15 % |
| Investigación y vector | 15 % |
| Acceso inicial | 10 % |
| Enumeración local | 10 % |
| Escalada y explicación | 15 % |
| Banderas | 10 % |
| Evaluación crítica de la IA | 10 % |
| Remediación | 5 % |
| OPSEC y cierre | 5 % |

Cada una se valora en cinco niveles: insuficiente, básico, competente, avanzado y excelente.

:::precision Se evalúa el proceso
Las banderas valen un diez por ciento. Un informe con las cinco capturadas pero sin comprensión, sin evidencias propias o con comandos de la IA copiados sin entenderlos no alcanza el nivel máximo. Y uno con tres banderas, hipótesis claras, alucinaciones detectadas y cierre bien evidenciado puede puntuar más.
:::

### Un buen hallazgo, un mal hallazgo

Un mal hallazgo dice: «el servidor es vulnerable». Uno bueno dice qué componente y qué versión se observó, cómo se enumeró (evidencia E3), qué vulnerabilidad se le asocia, cómo se comprobó que aplicaba, qué impacto tuvo, con qué clasificación queda y cómo se corrige.

### Resumen del tema

- Cada bandera aporta una fase y una comprensión; las obligatorias son la 1, la 4 y la final.
- Verifica con la cadena IA, comando, resultado, evidencia y conclusión, y clasifica.
- Contenido del objetivo es dato, no instrucción (LLM01); el agente actúa con mínimo privilegio y aprobación (LLM06).
- Un único objetivo, todo en local y supervisión humana.
- Cierra MCP, túnel y SSH temporal, y evidencia la comprobación de puertos.
- El informe y la rúbrica premian el proceso, la honestidad y la evidencia.
