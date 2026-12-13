## Seguridad del puesto de trabajo y del *endpoint*

El caso de la unidad (ACME SL) arranca en el **SOC**, con dos incidentes
urgentes: una **denegación de servicio distribuida** y un **ataque a la web**.
Antes de llegar ahí, la unidad recuerda dónde empiezan casi todos los
ataques: en el **puesto de trabajo**.

### Por qué el *endpoint* es el eslabón débil

- Lo manejan **usuarios**: navegan, descargan, abren adjuntos, introducen
  credenciales. Muchos ataques necesitan una **acción del usuario**, aunque
  no sea consciente de ella; ahí entra la **ingeniería social**.
- Durante años se protegieron solo los **servidores** (donde estaban los
  datos). El aumento de incidentes demostró que el **acceso inicial** llega
  casi siempre por los equipos de usuario y que, desde ahí, el atacante
  **escala privilegios** y se mueve hacia lo crítico.
- Cambio de paradigma: proteger los **puntos finales** (*endpoints*: PC,
  portátiles, móviles), no solo el perímetro y los servidores.

**Caso de la unidad: «cuidado, administrador».** Los atacantes perfilan a
los administradores del sistema e infectan páginas de descarga de
herramientas de administración (MobaXterm, PuTTY, VNC…). Si comprometen el
equipo de un administrador **no necesitan escalar privilegios**: ya los
tienen. Por eso los puestos con **privilegios** deben estar **más vigilados**
(más reglas de detección, aplicaciones permitidas, descargas solo de fuentes
verificadas con su *hash* o firma, cuenta de administración separada de la
de uso diario).

### Herramientas de protección del puesto

| Herramienta | Qué aporta |
|:--|:--|
| **Antimalware** (antivirus) | Detección por firmas y heurística de ficheros y procesos maliciosos |
| **EDR** (*Endpoint Detection and Response*) | Registra la actividad del equipo (procesos, red, ficheros, registro), aplica **reglas de detección**, envía la telemetría a un servidor central/SOC y permite **responder** (aislar el equipo, matar procesos) |
| **Agente de consulta** (p. ej. **osquery**) | Permite **preguntar** a los equipos su estado actual con consultas tipo SQL; muy útil durante un incidente para obtener información que no se estaba enviando al SOC |
| **AntiAPT** | Orientado a **reaccionar de forma autónoma** ante un incidente o ante ciertos **IOC**, para reducir el *dwell time* |

```sql
-- osquery: procesos que escuchan en la red y su ejecutable
SELECT p.pid, p.name, p.path, l.port
FROM listening_ports l JOIN processes p USING (pid)
WHERE l.port <> 0;
```

### *Dwell time* e inteligencia de amenazas

- El ***dwell time*** (tiempo de permanencia) es el tiempo que pasa el
  atacante dentro del sistema sin ser detectado. Cuanto mayor, más daño
  (más reconocimiento, más movimiento lateral, más datos robados).
- Por muchas medidas preventivas que haya, hace falta un **mecanismo de
  reacción eficiente**: las herramientas antiAPT/EDR responden en segundos.
- Esas herramientas **se actualizan** con la información del equipo de
  ***threat intelligence*** (IOC, tácticas y técnicas de los grupos
  atacantes). Una herramienta antiAPT **sin actualizar** pierde capacidad de
  detección de las amenazas nuevas.
- La telemetría que envían los *endpoints* al SOC la aprovechan también los
  equipos de **respuesta a incidentes** y de ***threat hunting*** (búsqueda
  proactiva de amenazas que no han generado alerta).

### Buenas prácticas

- EDR/antimalware en **todos** los puestos, con la consola central vigilada
  por el SOC y alertas si un agente **deja de informar** (el atacante intenta
  desactivarlo).
- Más control y más detección en los puestos de **administración**.
- Concienciación de los usuarios: la técnica sola no basta.
- Mínimo privilegio en el puesto: el usuario no es administrador local.

### Errores frecuentes

- Pensar que el antivirus tradicional «es un EDR»: no registra la actividad
  ni permite investigar ni responder.
- Proteger solo los servidores «porque ahí están los datos».
- Desplegar herramientas sin que nadie revise sus alertas.

> **Resumen.** El *endpoint* es el principal vector de entrada. Se protege
> con antimalware, EDR y agentes de consulta como osquery, se vigila más el
> puesto del administrador y se busca reducir el *dwell time* con detección
> y respuesta rápidas alimentadas por la inteligencia de amenazas.
