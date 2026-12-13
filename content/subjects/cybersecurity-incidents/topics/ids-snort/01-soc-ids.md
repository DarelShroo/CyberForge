## SOC, IDS e IPS

### Los tres principios pragmáticos

El material resume una buena política de ciberseguridad en tres reglas:

1. **Protegerse de todo lo conocido**: últimas versiones del software,
   antimalware y todos los escudos posibles.
2. **Alertar de lo desconocido**: un **sistema de alerta temprana** que
   avise de cualquier actividad fuera de lo común para analizarla rápido.
3. **Asumir la vulnerabilidad**: aun así habrá incidentes, así que hacen
   falta:
   - planes de respuesta y de acción;
   - análisis forense;
   - copias de seguridad consistentes;
   - en el caso extremo, **instalaciones gemelas** listas para entrar en
     servicio (*hot stand-by*).

Las unidades 6 y 7 se centran en el **segundo principio**: detectar y
analizar rápido los incidentes y aplicar las conclusiones a la prevención.
Es el trabajo de un **SOC**.

### Qué es un SOC

Un **centro de operaciones de seguridad** tiene tres componentes:
- una **plataforma** hardware;
- **software** de detección y análisis:
  - **agentes IDS** en las máquinas críticas o vulnerables;
  - un sistema **centralizado** de correlación (**SIEM**);
- un **equipo de expertos** que estudia cada caso y hace prevención activa.

El prototipo del módulo pone **Snort** (unidad 6) y el **stack ELK**
(unidad 7) en una sola máquina. En producción lo habitual es una **sonda en
cada zona**: DMZ, máquinas perimetrales y, en una fábrica, MES, SCADA o
PLC. Todas envían sus registros al SIEM.

### IDS frente a IPS

| | IDS | IPS |
|---|---|---|
| Qué hace | **Supervisa** el tráfico y **alerta** de amenazas conocidas, violaciones de política, malware o escaneos | **Bloquea** de forma proactiva el tráfico que coincide con sus reglas |
| Dónde | En cualquier punto: copia del tráfico (puerto espejo, TAP) o en el propio equipo | **En línea**, donde el cortafuegos: entre la red externa y la interna |
| Riesgo | Falsos negativos: el ataque pasa sin aviso | Falsos positivos: corta tráfico legítimo |

Un IPS necesita una máquina con **al menos dos interfaces** por las que pase
el tráfico. En Snort, el puente entre ellas se desactiva antes de arrancar
en modo *inline*. Las reglas de bloqueo usan la acción `drop`:

```
drop tcp 192.168.1.52 any -> $HOME_NET any (msg:"ATAQUE SSH"; sid:3000003;)
```

### Firmas y anomalías

- **Por firmas**: compara con patrones de ataques conocidos (reglas). Es
  preciso, pero no ve lo nuevo.
- **Por anomalías**: aprende lo normal y avisa de las desviaciones. Ve lo
  nuevo, pero da más falsos positivos.

Snort y Suricata trabajan sobre todo **por firmas**. El SIEM y el análisis
de comportamiento cubren las anomalías.
