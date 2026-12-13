## Procedimientos de actuación

La transformación digital no solo digitaliza a empresas y particulares:
también a los delincuentes. Para hacer frente a la avalancha de incidentes
hacen falta tres tipos de labores:
- **preventivas**;
- **operativas**, cuando el incidente se manifiesta;
- de **registro y documentación** de las lecciones aprendidas.

Las **medidas de ciberseguridad** que propone la unidad son cuatro:
**procedimientos, capacidades, flujos de decisión y mecanismos de
restablecimiento** de los servicios.

### «A más desconcierto, más afectación»

En los primeros momentos de un incidente suele haber desconcierto: qué
hacer, quién lo hace y en qué orden. **El daño crece con el desconcierto**,
y la mejor forma de evitarlo es tener **procedimientos de actuación**
escritos y ensayados antes.

### Recomendaciones de mitigación

Las medidas dependen del tipo de incidente, pero hay recomendaciones
comunes:

| Recomendación | Por qué |
|---|---|
| **Determinar causas y síntomas** | La **causa raíz** es el **80 %** del análisis posterior y suele revelar el motivo (malicia, burla, hurto, perjuicio). Los síntomas se conectan con el *modus operandi* |
| **Identificar y eliminar todo el software del atacante** | Recomendación ligada a la **filosofía *lean***: pulcritud y orden. Del malware nunca se conoce todo; si queda la mínima sospecha, se restaura una **imagen limpia** o se **reinstala** la máquina, aunque se pierdan las últimas transacciones |
| **Recuperar la última copia limpia** | Una copia reciente puede contener el malware, o uno dormido. Se analizan las copias antes de restaurar |
| **Identificar los servicios usados en el ataque** | Hay muchos más ataques por **servicios legítimos** mal protegidos (credenciales robadas o fuerza bruta) que por brechas del sistema |
| **Informe del incidente** | Con su **causa**, su **coste** y las **medidas** para que no se repita |

### El informe que no se escribe

La euforia de haber superado el ataque y la prisa por volver a producción
hacen que muchas veces **no se documente** bien ni se calcule el coste.
Consecuencias:
- muchos ataques con éxito son **repeticiones** de uno anterior que no se
  previno, a pesar de tener la información;
- o *branches* (variantes) de un malware que ya funcionó;
- **sin coste conocido, no se invierte**: el siguiente ataque llega pronto.
  Con un coste elevado y visible, las medidas se toman cuanto antes.

### Del procedimiento al *playbook*

El **plan de actuación** es de alto nivel. Se baja a tareas por área o a
**playbooks**: guías paso a paso para un tipo concreto de incidente
(phishing, ransomware, gusano, DDoS, malware en Windows). Cada uno indica:
- cómo se detecta y qué preguntas concretan el incidente;
- la **contención** inmediata;
- la **erradicación** y la **recuperación**;
- a quién se avisa en cada momento;
- qué se documenta.
