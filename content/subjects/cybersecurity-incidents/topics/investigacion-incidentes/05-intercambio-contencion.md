## Intercambio de información y contención

### Intercambio de información

Notificar bien es una de las claves de la prevención:

- A los **organismos públicos**, según la obligación legal, por la
  **Ventanilla Única** de notificación. Se ve en la unidad 5.
- A la vez, a **proveedores, socios y empresas relacionadas** que puedan
  verse afectados. Este mecanismo también debe estar en el plan.
- El **plan de actuación** recoge la notificación a **todos** los
  destinatarios: públicos, privados, internos y externos.

Para compartir indicadores se usan formatos y plataformas comunes:
- **STIX/TAXII**;
- **MISP**, que usan muchos CSIRT, entre ellos INCIBE-CERT y CCN-CERT;
- la plataforma **REYES** del CCN-CERT.

Todo con su marcado **TLP**, que indica hasta dónde puede difundirse.

### Contención y triaje

Cuando se identifica un incidente, la prioridad máxima es **contener su
impacto**: evitar que se propague y que salga información.

En esta fase se hace el **triaje**:
- evaluar toda la información disponible;
- **clasificar** el incidente;
- **priorizarlo** de forma preliminar según su tipo y la criticidad de la
  información y los sistemas afectados.

También se identifican los impactos en el negocio y se decide con las áreas
responsables.

Durante la contención hay que:
- registrar y monitorizar los eventos de redes, sistemas y aplicaciones;
- recoger información de la situación para detectar anomalías;
- poder descubrir incidentes y comunicarlos a quien corresponda;
- **recoger y almacenar las evidencias de forma segura**;
- compartir información con equipos internos y externos, en los dos
  sentidos.

### Contener sin destruir

| Medida | Cuidado |
|---|---|
| Aislar el equipo de la red (VLAN de cuarentena, cortafuegos, EDR) | Mejor que apagarlo: se conserva la memoria |
| Detener procesos maliciosos | **Después** de recoger lo volátil y una copia de la muestra |
| Deshabilitar la persistencia (servicios, tareas, claves de inicio, cron) | Documentar qué se cambia y conservar copia del original |
| Bloquear IoC (IP, dominios, hashes) en cortafuegos, proxy y EDR | En **toda** la organización, no solo en el equipo afectado |
| Cambiar credenciales comprometidas | Especialmente si el usuario las tecleó en el malware |
| Pedir ayuda externa | Un ataque DDoS exige al proveedor; un ransomware puede exigir reinstalar y restaurar desde copias |

La **erradicación** (eliminar del todo la causa) y la **recuperación**
vienen después, con vigilancia reforzada.
