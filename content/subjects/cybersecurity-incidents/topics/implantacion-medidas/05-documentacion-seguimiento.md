## Documentación y seguimiento

### La reflexión tras el incidente

Tras un incidente conviene pararse a reflexionar:
- las **causas** del problema;
- cómo se desarrolló la actividad durante la gestión;
- los **problemas** que surgieron en la propia respuesta.

El objetivo es aprender, evitar que se repita y **mejorar los
procedimientos**. No interesan aquí los planes productivos del año
siguiente, sino lo que pasó.

### Qué se documenta

La última tarea de la gestión es documentar el ciberincidente con:
1. su **causa**;
2. su **coste**, por compromiso de información o por impacto en los
   servicios;
3. las **medidas** para prevenir incidentes similares.

### Lecciones aprendidas

La **creación de políticas de lecciones aprendidas** viene de *Lean
Manufacturing* y ha probado su eficacia en producción y servicios. En
ciberseguridad, cuyo ámbito no está acotado, **no es opcional**: toda la
información sirve para no **tropezar dos veces en la misma piedra**.
Ignorarla puede acarrear incluso responsabilidades disciplinarias por
dejación de funciones u omisión de deberes.

La **clave** de las lecciones aprendidas es la **documentación** del
incidente.

### Calcular el coste

Un coste visible es lo que mueve a la dirección a invertir. Componentes
habituales:

| Partida | Cómo se estima |
|---|---|
| Parada | Horas sin servicio × coste por hora (ventas perdidas, personal parado) |
| Respuesta | Horas de técnicos internos y externos × tarifa |
| Recuperación | Trabajo que se rehace, hardware, licencias |
| Legal y reputación | Sanciones, abogados, comunicación, clientes perdidos |

Ejemplo: 9 h de parada a 1.500 €/h (13.500 €), más 3 técnicos × 12 h ×
40 €/h (1.440 €), más 2 días de 4 comerciales × 8 h × 30 €/h (1.920 €), dan
**16.860 €** sin contar sanciones ni clientes perdidos.

### Seguimiento: la cuarentena

Tras la nueva puesta en producción, el sistema atacado pasa un **periodo
con monitorización adicional**: la **cuarentena**. Se busca cualquier signo
de actividad sospechosa:
- reaparición de la muestra, buscada por **hash**;
- inicios de sesión desde los orígenes del ataque;
- conexiones a los dominios o IP de mando y control;
- cambios en cuentas, tareas programadas o servicios.

Hacen falta medios **humanos** (analistas) y **técnicos** (detección de
intrusiones). Un IDS solo no basta: lo adecuado es un **SOC**, que
centraliza la detección, el combate, el almacenamiento de datos y su
análisis posterior. En las unidades 6 y 7 se monta un SOC básico con
**Snort** y **ELK**.
