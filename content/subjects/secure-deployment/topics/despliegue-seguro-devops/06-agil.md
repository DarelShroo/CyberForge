## Desarrollo ágil y bucles de retroalimentación

Para adaptarse con facilidad a los cambios del cliente surgieron las
**metodologías ágiles**. Su referencia es el **Manifiesto Ágil** (2001), que
no dice **cómo** trabajar, sino qué valorar:

- **Individuos e interacciones** sobre procesos y herramientas.
- **Software funcionando** sobre documentación extensiva.
- **Colaboración con el cliente** sobre negociación contractual.
- **Respuesta ante el cambio** sobre seguir un plan.

(«Aunque valoramos los elementos de la derecha, valoramos más los de la
izquierda».)

El manifiesto tiene **12 principios**. La unidad resume ocho de ellos:

1. Satisfacer al cliente con la entrega temprana y continua de software de
   valor.
2. Aceptar cambios en los requisitos, incluso tarde.
3. Entregar software funcional con frecuencia (el manifiesto dice «de un par
   de semanas a un par de meses», preferiblemente lo más corto posible).
4. Negocio y desarrolladores trabajan juntos a diario.
5. Proyectos en torno a personas motivadas, con el entorno y el apoyo que
   necesitan.
6. La conversación cara a cara como forma más eficaz de comunicarse.
7. Equipos autoorganizados.
8. Reflexionar a intervalos regulares para ser más efectivos y ajustar el
   comportamiento.

Los que faltan: el software funcionando es la medida principal del progreso;
ritmo sostenible; atención continua a la excelencia técnica y al buen diseño;
y simplicidad (maximizar el trabajo que **no** se hace).

### Agile y DevOps

Son complementarios: lo ágil organiza **cómo** el equipo decide y entrega en
ciclos cortos con el cliente; DevOps se ocupa de que esas entregas lleguen a
producción de forma **rápida, fiable y segura**, uniendo desarrollo y
operaciones. Sin automatización, los ciclos cortos se atascan en el
despliegue; sin agilidad, la automatización entrega deprisa lo que nadie
pidió.

### Scrum

**Scrum** es el marco ágil más extendido. El trabajo se organiza en
**sprints**: periodos cortos y de duración fija (**como máximo un mes**,
habitualmente dos semanas) al final de los cuales hay un incremento de
producto utilizable.

| Elemento | Descripción |
|:--|:--|
| **Roles** | *Product Owner* (prioriza qué se hace), *Scrum Master* (facilita y elimina obstáculos), *Developers* (el equipo que lo construye) |
| **Artefactos** | *Product Backlog* (lista priorizada de todo lo pendiente), *Sprint Backlog* (lo elegido para el sprint), Incremento |
| **Eventos** | *Sprint Planning*, ***Daily Scrum*** (15 minutos diarios), ***Sprint Review*** (se enseña el incremento al cliente), ***Sprint Retrospective*** (cómo mejorar el equipo) |

Otros enfoques: **Kanban** (flujo continuo con límites de trabajo en curso),
XP (*Extreme Programming*: programación en pareja, TDD, integración continua).

### Bucles de retroalimentación

Lo que hace ágil a un equipo no son las reuniones, sino los **bucles de
retroalimentación** cortos: hacer algo, ver el resultado, aprender y ajustar.
En un equipo DevOps hay bucles a todas las escalas:

| Bucle | Tiempo | Retroalimentación |
|:--|:--|:--|
| Pruebas locales y CI | Minutos | ¿El cambio rompe algo? |
| Revisión de código | Horas | ¿Es correcto, seguro y mantenible? |
| *Daily* | Un día | ¿Qué bloquea al equipo? |
| *Review* con el cliente | Un sprint | ¿Es lo que necesita? |
| *Retrospectiva* | Un sprint | ¿Cómo trabajamos mejor? |
| Monitorización y alertas | Continuo | ¿Funciona en producción? |
| Análisis posterior a un incidente (*postmortem* sin culpables) | Tras cada incidente | ¿Qué cambiamos para que no se repita? |

### El ciclo de Deming (PDCA)

El ciclo **PDCA** (*Plan-Do-Check-Act*: planificar, hacer, verificar,
actuar), difundido por W. Edwards Deming y asociado al sistema de producción
de Toyota, es el modelo de **mejora continua** que hay detrás de todos estos
bucles, y también de las normas de gestión como la ISO 27001. Un sprint es un
PDCA: se planifica (*planning*), se hace, se verifica (*review* y pruebas) y
se actúa sobre lo aprendido (*retrospectiva*).
