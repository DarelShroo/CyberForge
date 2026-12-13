## Resiliencia y copias de seguridad

La **resiliencia** es la capacidad de seguir funcionando o de recuperarse
rápido después de un incidente. Su herramienta básica es la copia de
seguridad, pero una copia solo sirve si está pensada para el desastre que se
quiere superar.

### Regla 3-2-1

- **3** copias de los datos (el original y dos copias);
- en **2** soportes o tipos de almacenamiento distintos (disco del servidor y
  NAS, NAS y cinta, local y nube);
- **1** de ellas **fuera** de las instalaciones.

Cada número responde a un riesgo: tres copias por si falla una; dos soportes
por si un fallo afecta a todos los discos iguales; una fuera por si el
incendio o el robo afectan a todo el edificio.

### RPO y RTO

| | **RPO** (*Recovery Point Objective*) | **RTO** (*Recovery Time Objective*) |
|:--|:--|:--|
| Pregunta | ¿Cuántos datos puedo **perder**? | ¿Cuánto tiempo puedo estar **parado**? |
| Se mide | Hacia **atrás** desde el incidente: tiempo desde la última copia válida | Hacia **delante**: tiempo hasta volver a dar servicio |
| Lo determina | La **frecuencia** de las copias | La **velocidad de restauración** y el plan de recuperación |

```
 última copia            incidente                  servicio restablecido
──────●──────────────────────✖─────────────────────────────●──────▶ tiempo
      │◀──────── RPO ────────▶│◀─────────── RTO ───────────▶│
         datos que se pierden        tiempo sin servicio
```

> **Ejemplo.** Una tienda en línea con copia **cada noche** tiene un RPO de
> hasta **24 horas**: un fallo a las 23:00 pierde los pedidos del día. Si el
> negocio solo acepta perder una hora, necesita copias (o replicación) cada
> hora. Si restaurar 2 TB desde la nube tarda 10 horas y el negocio solo
> admite 4 horas parado, el RTO no se cumple: hay que tener una copia local
> o un servidor de reserva.

### Cifrado de disco completo

Las copias son también información **en reposo**: un disco de copias robado
es una fuga de datos completa. El **cifrado de disco completo** (**BitLocker**
en Windows, **LUKS** en Linux) protege los equipos y los soportes de copia
frente al robo o la pérdida. La clave de cifrado debe guardarse aparte y con
copia: si se pierde, la copia es inservible.
