## De una cuenta de servicio a `root`

Hasta aquí el reto te ha dado un primer acceso: ejecución de órdenes en la máquina con una **identidad sin privilegios**, la cuenta de servicio del servidor web. Es un pie dentro, no el control del sistema. Este tema cubre las dos últimas fases de la [metodología Boot2Root](#/asignaturas/ai-security/temas/boot2root-methodology): la **fase 4**, enumeración local y [post-explotación](#/biblioteca/conceptos/post-explotacion) —mirar el sistema desde dentro—, y la **fase 5**, la [elevación de privilegios](#/biblioteca/conceptos/elevacion-privilegios), su corrección y el cierre.

El hilo conductor es una pregunta sencilla y una regla de oro:

- **La pregunta:** desde esta cuenta limitada, ¿qué puedo leer, qué puedo ejecutar y qué de todo eso me permite actuar como otro usuario, en particular como `root`?
- **La regla:** nada se da por bueno sin **evidencia**. No se asume el mecanismo de escalada «porque suele ser ese»; se demuestra con la salida real de las herramientas del sistema.

### Qué vas a aprender

1. A **enumerar** un sistema desde dentro: quién eres (`id`, `whoami`), qué cuentas y grupos hay, qué ficheros de configuración puedes leer y qué credenciales quedaron a la vista.
2. A leer los **permisos POSIX** con precisión: usuario, grupo y otros; lectura, escritura y ejecución; y las dos notaciones (octal y simbólica) con las que se expresan.
3. A entender qué son **SUID** y **SGID**, por qué un binario SUID de `root` que ejecuta programas externos abre la puerta a `root`, y cómo reunir la evidencia que lo confirma.
4. A **determinar el mecanismo por la evidencia**, no por inercia, y a descartar otras hipótesis (tareas programadas, servicios, credenciales reutilizadas).
5. A **remediar**: quitar el privilegio sobrante, comprobar que la vía se cierra y convertirlo en una rutina de auditoría bajo el principio de [mínimo privilegio](#/biblioteca/conceptos/minimo-privilegio).

### Una advertencia de honestidad desde el principio

El reto se ejecuta sobre la **DC-1 real** que montas en **tu** VirtualBox: allí el SUID eleva de verdad y obtienes `root`. CyberForge **no ejecuta DC-1 ni la explota por ti**; guía el método, recoge las **evidencias** que produces con tus propias órdenes y las evalúa. La última sección explica esta frontera en detalle, porque confundir una simulación con una ejecución real —o afirmar sin evidencia— es un error grave en seguridad. Aquí no se finge.

:::laboratorio Lo trabajas en el laboratorio
El [laboratorio de escalada](#/laboratorios/boot2root-privesc) te guía por las actividades —localizar el binario anómalo, obtener la evidencia con tus propias órdenes, razonar la cadena a `root`, capturar el `id` con `euid=0` y aplicar la corrección— y evalúa lo que entregas de tu DC-1. Este tema es la teoría que sostiene cada una de esas actividades.
:::
