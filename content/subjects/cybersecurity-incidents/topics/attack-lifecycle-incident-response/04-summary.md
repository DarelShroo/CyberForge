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
- Glosario SOC: **SOC, SIEM, EDR, XDR, IOC, Zero-Day, RoE, RTO, RPO**.

### Errores habituales

| Error | Corrección |
|:--|:--|
| Apagar o formatear el equipo infectado en cuanto se detecta | Se pierden las evidencias en memoria: primero se aísla y se preservan |
| Restaurar la copia más reciente sin comprobarla | Puede contener ya el *malware*: se restaura desde una copia **limpia** verificada |
| Dar el incidente por cerrado al eliminar el *malware* | Falta corregir la causa (la vulnerabilidad o la credencial robada) y las lecciones aprendidas |
| Saltarse la preparación «porque nunca nos ha pasado» | Sin plan, contactos ni registros, la detección y la contención llegan tarde |
| Confundir SIEM y EDR | El SIEM reúne registros de toda la red; el EDR vigila y actúa en cada equipo |

### Relación con otros temas

- Familias de *malware* e ingeniería social (las armas y la entrega):
  [ingeniería social y malware](#/asignaturas/cybersecurity-incidents/temas/social-engineering-malware).
- Equipos (Red, Blue, Purple, SOC) y notificación de brechas:
  [roles y marco legal](#/asignaturas/ethical-hacking/temas/roles-legal-framework).
- Copias limpias, inmutables y verificadas:
  [riesgo y resiliencia](#/asignaturas/network-system-hardening/temas/risk-resilience).
