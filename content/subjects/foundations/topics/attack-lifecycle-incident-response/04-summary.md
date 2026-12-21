## Resumen y errores habituales

### Resumen

- Un ataque recorre fases: **reconocimiento, armamentización, entrega,
  explotación, instalación, mando y control, movimiento lateral y acciones
  sobre el objetivo**. Cortarlo pronto reduce el daño.
- **MITRE ATT&CK** detalla los ataques en **tácticas** (por qué),
  **técnicas** (cómo) y **procedimientos** (cómo exactamente): las **TTP**.
- Ciclo de respuesta (NIST, INCIBE): **preparación → detección y análisis →
  contención → erradicación y recuperación → lecciones aprendidas**, con
  triaje, IOC, preservación de evidencias, aislamiento, recuperación desde
  copias limpias e informe post-incidente.
- ATT&CK Enterprise tiene **14 tácticas**, de *Reconnaissance* a *Impact*;
  las técnicas se identifican como T1566 y sus subtécnicas como T1566.001.
- Las evidencias se recogen por **orden de volatilidad** (memoria antes que
  disco) y se protegen con su *hash*.
- Glosario SOC: **SOC, SIEM, EDR, XDR, IOC, Zero-Day, RoE, RTO, RPO, C2, TTP,
  CVE, CWE, CVSS, EPSS, KEV, SBOM**.

### Errores habituales

| Error | Corrección |
|:--|:--|
| Apagar o formatear el equipo infectado en cuanto se detecta | Se pierden las evidencias en memoria: primero se aísla y se preservan |
| Restaurar la copia más reciente sin comprobarla | Puede contener ya el *malware*: se restaura desde una copia **limpia** verificada |
| Dar el incidente por cerrado al eliminar el *malware* | Falta corregir la causa (la vulnerabilidad o la credencial robada) y las lecciones aprendidas |
| Saltarse la preparación «porque nunca nos ha pasado» | Sin plan, contactos ni registros, la detección y la contención llegan tarde |
| Confundir SIEM y EDR | El SIEM reúne registros de toda la red; el EDR vigila y actúa en cada equipo |
| Copiar el disco antes que la memoria | La memoria se pierde antes: orden de volatilidad |
| Guardar evidencias sin su *hash* | No se podrá demostrar que no se alteraron |
| Basar la detección solo en IOC (IP, *hash*) | El atacante los cambia con facilidad; las TTP son más estables |
| Un informe postincidente sin responsables ni fechas | Las lecciones no se convierten en mejoras |

### Relación con otros temas

- Familias de *malware* e ingeniería social (las armas y la entrega):
  [ingeniería social y malware](#/asignaturas/foundations/temas/social-engineering-malware).
- Equipos (Red, Blue, Purple, SOC) y notificación de brechas:
  [roles y marco legal](#/asignaturas/foundations/temas/roles-legal-framework).
- Copias limpias, inmutables y verificadas:
  [riesgo y resiliencia](#/asignaturas/foundations/temas/risk-resilience).
