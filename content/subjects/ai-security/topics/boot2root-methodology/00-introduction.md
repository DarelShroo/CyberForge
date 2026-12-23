## Qué es un Boot2Root

Un **[Boot2Root](#/biblioteca/conceptos/boot2root)** es una máquina vulnerable preparada a propósito para que quien la ataca parta de cero y llegue hasta el usuario administrador (`root`). El nombre lo dice todo: *boot to root*, «del arranque al root». Forma parte de la familia de los **[CTF](#/biblioteca/conceptos/ctf)** (*Capture The Flag*), retos en los que el avance se jalona con **[banderas](#/biblioteca/conceptos/bandera-ctf)**: cadenas de texto escondidas en el sistema que demuestran que has llegado a un punto concreto (un fichero de la web, una base de datos, el directorio de otro usuario, el de `root`).

Lo importante es lo que **no** es: no es una carrera por lanzar herramientas. Una máquina Boot2Root es un laboratorio legal y controlado donde se practica, con todas las consecuencias a la vista, el razonamiento que haría falta en una auditoría real: ver qué hay, plantear qué podría fallar, comprobarlo, entender por qué falla y explicarlo a quien tiene que arreglarlo.

### Qué vas a hacer en esta unidad

En la Práctica 4 atacarás una máquina de este tipo (DC-1, una distribución pública pensada para aprender) con la ayuda de un asistente de IA local. Este primer tema no toca ninguna herramienta. Te da el **mapa**:

- desde qué punto de partida se trabaja (caja negra, gris o blanca);
- las **cinco fases** que ordenan todo el reto;
- el **principio didáctico** que distingue un análisis de un simple ataque;
- cómo **clasificar** cada resultado con honestidad, incluidos los errores de la IA;
- qué has de traer de la Práctica 3 para empezar.

### Marco ético y legal

Atacar un sistema sin autorización es un delito. Aquí el objetivo es una máquina tuya, aislada en una red de laboratorio, y las **reglas de enfrentamiento** ([RoE](#/biblioteca/conceptos/roe)) son simples: solo ese objetivo, solo esa red, nada hacia fuera. En un encargo real, esas reglas se firman antes de tocar nada; la costumbre de definirlas primero empieza aquí. Del mismo modo, cuida tu huella ([OPSEC](#/biblioteca/conceptos/opsec)): sabe qué datos genera tu actividad y a dónde van, especialmente cuando intervienen modelos de IA.

:::ampliacion Por qué un reto y no una auditoría real
En una auditoría real hay contrato, alcance, ventanas de trabajo y un cliente que decide qué se puede romper. Un Boot2Root elimina el riesgo legal y deja el reto técnico, pero conserva lo esencial: el informe final. Un reto resuelto sin documentar es una anécdota; documentado, es una competencia demostrable.
:::
