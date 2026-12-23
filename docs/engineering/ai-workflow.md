# Flujo de trabajo con IA

Quién hace cada cosa está en [multi-agent-architecture.md](multi-agent-architecture.md); con
qué modelo, en [model-selection.md](model-selection.md). El proceso se ejecuta con los
skills `/desarrollar-cambio`, `/revisar-cambio` y `/verificar`.

```
petición ─► investigar ─► especificar ─► ¿riesgo? ─ bajo ─► hacer ─► verificar ─► informar
                                             └ medio/alto ─► diseño ─► rojo ─► verde ─► verificar ─► revisar ─► informar
                                                                         ▲                               │
                                                                         └───────── hallazgo bloqueante ─┘
```

## Investigar

Código, pruebas, documentación e historia (`git log -p`) de lo que se va a tocar. `git
status` siempre: puede haber trabajo de otra sesión. Lo que se puede comprobar no se
pregunta; lo que cambia el resultado y no se deduce, sí.

## Gestionar los requisitos

Se copian literales. De cada uno sale un criterio comprobable y de cada criterio, una
prueba. Si durante el trabajo aparece un requisito nuevo, se añade a la lista, no se da
por supuesto. Interpretar un requisito es una decisión: se dice.

## Clasificar el riesgo

| Riesgo | Ejemplos | Proceso |
|:--|:--|:--|
| Bajo | Texto, estilo, ajuste local con pruebas | Sesión principal y control de cierre |
| Medio | Funcionalidad acotada, error con regresión | TDD y revisión independiente |
| Alto | Evaluación, identidad, progreso, aislamiento, infraestructura en uso | Diseño, QA independiente, TDD, revisión con dos modelos y seguridad si aplica |

En la duda, el nivel superior.

## Delegar

El agente no ve la conversación. Un encargo completo tiene: objetivo y requisitos literales;
ficheros asignados y ficheros que no se tocan; comportamiento actual con `ruta:línea`;
criterios de aceptación; comprobaciones esperadas; y el estado del árbol si hay trabajo ajeno.

## Verificar

Un informe describe lo que el agente cree que ha pasado. La sesión principal mira el diff y
repite la prueba decisiva. Si un resultado no se puede reproducir, no cuenta.

## Revisar

Siempre quien no lo escribió, con los requisitos y el diff delante. El detalle está en el
skill `revisar-cambio`.

## Recordar

Al cerrar, la sesión principal se pregunta si ha aparecido una decisión, una restricción o un
problema que volverá. Los agentes lo **proponen** en su informe; no editan normas.

1. ¿Lo dice ya el código, una prueba o git? Entonces no se documenta.
2. Elige el sitio con la tabla de abajo y busca antes si ya está: se corrige, no se repite.
3. Comprueba que no contradice AGENTS.md, los estándares ni una regla de zona.
4. Si cambia una **norma**, la aprueba la persona. Un dato comprobado (una trampa, un
   defecto) se añade directamente y se dice en el informe.
5. Llega a los demás por la capa que se carga: `.claude/rules/` si afecta a una zona, `AGENTS.md`
   si afecta a todos. Los agentes en marcha no lo ven: reciben la norma al lanzarse de nuevo.

## Trazabilidad

| Qué | Dónde |
|:--|:--|
| Requisitos, decisiones y resultados | Conversación y descripción del commit o la PR, si se piden |
| Decisiones difíciles de deshacer | «Decisiones» de `docs/architecture/TARGET_ARCHITECTURE.md`, con su motivo |
| Defectos abiertos y trampas conocidas | [known-issues.md](known-issues.md) |
| Integración del curso | `docs/curso/REGISTRO.md` |
| Auditorías con fecha | `docs/auditoria/`. No se reescriben |
| Riesgos de seguridad no resueltos | `docs/security/RESIDUAL_RISKS.md` |

## Cuando algo va mal

- **Una prueba falla:** lee el error, busca la causa y corrige la causa. Tras dos intentos fallidos con la misma idea, la hipótesis está mal: vuelve a investigar.
- **Un agente entrega algo incompleto:** reanúdalo con lo que falta. A la segunda, cambia el encargo o el modelo.
- **Un control bloquea:** es una señal, no un obstáculo. Si es un falso positivo, se arregla el control con una prueba, no se esquiva.
- **Un fallo ajeno al cambio:** se comunica, no se arregla.

## Comunicar

Primero el resultado. Después: qué cambió, qué se ejecutó con su resultado literal, qué se
supuso y qué queda pendiente. Sin «debería funcionar»: o se comprobó o no.
