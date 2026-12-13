## Restablecer los servicios

La **recuperación** busca devolver el nivel de operación a la normalidad y
que el negocio retome su actividad cuanto antes. La clave del material:
**no precipitarse** al poner en producción sistemas implicados en el
incidente.

### Niveles de operación

La vuelta a la normalidad no siempre es completa e inmediata. Conviene
**definir y caracterizar niveles de operación**:
- qué servicio se presta en cada nivel;
- qué características se pierden total o parcialmente;
- cómo se pasa de uno a otro.

Esta definición debe estar en la **estrategia de ciberseguridad** de la
empresa, porque puede exigir desarrollos o configuraciones específicas,
no solo organización.

Ejemplo: un comercio electrónico puede volver primero en «solo catálogo»,
después con pedidos pero sin pago con tarjeta y, por último, al completo.

### Precauciones

- Restaurar desde una **copia comprobada**: analizada con los IoC y anterior
  a la intrusión, no solo al cifrado.
- **Corregir la causa** antes de volver a exponer el sistema: cambiar
  credenciales, parchear, cerrar el servicio.
- Vigilancia reforzada durante un periodo: la **cuarentena**.
- Mantener las **cuarentenas** acordadas aunque haya prisa.
- Tener un **plan de respuesta de emergencia** por si el incidente se
  reproduce a corto plazo.

La prisa por recuperar es la causa habitual de que un incidente contenido
**se reproduzca**:
- no se toman todas las precauciones;
- no se mantienen las cuarentenas;
- no hay plan de emergencia.

### Continuidad de negocio

INCIBE publica la guía **«Plan de contingencia y continuidad de negocio»**.
Sus conceptos ayudan a fijar objetivos:
- **RTO** (*Recovery Time Objective*): tiempo máximo hasta recuperar el
  servicio;
- **RPO** (*Recovery Point Objective*): cuántos datos se pueden perder,
  medido en tiempo desde la última copia válida.

Si las copias son diarias y la última limpia es de hace tres días, el RPO
real ha sido de tres días, no de uno: por eso se **analizan** las copias y
se guardan **desconectadas o inmutables**.

Cuando todo vuelve a la normalidad, toca el proceso al que menos importancia
se da: las **lecciones aprendidas**.
