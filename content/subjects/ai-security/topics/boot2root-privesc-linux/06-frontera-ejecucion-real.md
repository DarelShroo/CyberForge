## La frontera: dónde se ejecuta el root real

Esta sección es una cuestión de honestidad técnica, y por eso va aparte. En seguridad, **nunca se presenta una simulación como si fuera una ejecución real**, ni se da por bueno un resultado sin evidencia. Conviene que tengas claro qué hace CyberForge en este reto y qué haces tú.

### CyberForge no reinventa la máquina que enseña

El reto Boot2Root se resuelve sobre la **DC-1 original de VulnHub**, la misma imagen que descarga cualquiera, corriendo en **tu** VirtualBox dentro de la red aislada que montaste en la práctica de preparación. CyberForge **no ejecuta DC-1, no la explota por ti y no ve tu red**: recrearla sería reinventar —y peor— una herramienta que ya existe y que debes aprender a usar de verdad.

Lo que CyberForge hace es lo que hace un buen instructor: te da el **método** por fases, te plantea las **actividades**, te ofrece **pistas** cuando te atascas y **evalúa las evidencias** que produces. Así practicas sobre un sistema real, con las órdenes reales, y la plataforma comprueba tu trabajo.

### Reparto de responsabilidades

**En tu DC-1 (VirtualBox):**

- Ejecutas la cadena de escalada y obtienes `root` real (`euid=0`).
- Capturas la salida de tus propias órdenes: `find / -perm -4000`, `ls -l`, `stat`, `id`, y las banderas que esa cuenta privilegiada alcanza.
- Aplicas la remediación (`chmod u-s`) y verificas que el bit SUID desaparece.

**En CyberForge:**

- Se evalúan tu método, tus evidencias y tu razonamiento con reglas deterministas.
- Se validan la teoría, las pistas, la evaluación del tema y tu informe final.

En tu DC-1 el SUID **sí** eleva: el binario anómalo que identifiques abre una shell con `euid=0`, y desde ella lees ficheros que una cuenta sin privilegios no alcanzaría. Ese es el trabajo real; CyberForge lo guía y lo comprueba, no lo sustituye.

### Cómo se evalúan las evidencias

Las evidencias que entregas se comprueban con **reglas deterministas en el servidor**, no con una IA: es reproducible, no se deja convencer por un texto bien redactado y no filtra datos. Cada fase pide la **salida real** de la herramienta, un **código personal** del laboratorio dentro de la captura y coherencia con las fases anteriores (por ejemplo, la misma IP del objetivo).

No es infalsificable: quien fabrique una salida coherente puede engañar al sistema, igual que quien inventa un informe en papel. Se te dice con claridad, porque la honestidad es parte del oficio: el valor de tu trabajo está en que las evidencias sean **reales**, reproducibles y tuyas.

### La regla de oro

No afirmes lo que no puedas demostrar. «He conseguido `root`» no es una evidencia; la salida de `id` con `euid=0`, junto a la orden que la produjo, sí lo es. Esta unidad te enseña tanto a **escalar** como a **probar** que lo hiciste —y a no cometer el error, tan común, de presentar una suposición como un hecho.
