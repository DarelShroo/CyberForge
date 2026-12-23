## SUID y SGID: cuando un programa cambia de identidad

Hay programas que, para hacer su trabajo, necesitan más privilegios que quien los lanza. El ejemplo clásico es `passwd`: un usuario normal cambia su contraseña, pero eso implica escribir en `/etc/shadow`, un fichero de `root`. La solución de Unix es el bit **SUID**.

### Qué son

- **[SUID](#/biblioteca/conceptos/suid)** (*Set User ID*, octal `4000`, símbolo `u+s`): al ejecutar el programa, el proceso toma como **euid** el del **propietario del fichero**, no el de quien lo lanza. Si el propietario es `root`, el programa corre con `euid=0`.
- **[SGID](#/biblioteca/conceptos/sgid)** (*Set Group ID*, octal `2000`, símbolo `g+s`): lo mismo con el **grupo**. En un **directorio** tiene otro efecto útil: los ficheros creados dentro heredan el grupo del directorio, no el del usuario.

El bit no es malo en sí: `passwd`, `su`, `mount` o `sudo` lo llevan y el sistema no funcionaría sin ellos. El problema aparece cuando un binario SUID de `root` **puede hacer más de lo que debería**.

### Por qué un SUID de root que ejecuta programas externos lo rompe todo

La clave es esta: si un binario SUID de `root` ofrece una forma de **ejecutar otro programa o un intérprete de órdenes**, ese programa hijo hereda el `euid=0`. Has convertido una utilidad concreta en una shell de `root`.

Muchas herramientas legítimas tienen esa capacidad como función secundaria. El catálogo de referencia es **[GTFOBins](#/biblioteca/conceptos/gtfobins)**: un listado de binarios de Unix y de cómo abusar de ellos cuando tienen SUID (o se pueden ejecutar vía `sudo`). Un caso sencillo de leer es `env`, que ejecuta el programa que le indiques:

```bash
# Si env fuese SUID root, esto abriría una shell con euid 0:
env /bin/sh -p
```

`env` arrancaría con `euid=0` por el bit SUID y lanza `/bin/sh`, que **hereda** ese `euid`; `-p` evita que la shell baje privilegios. Esto es [elevación local de privilegios](#/biblioteca/conceptos/lpe): de una cuenta de servicio a `root` en una línea. El mismo patrón sirve con otros binarios de GTFOBins ([`find -exec`](#/biblioteca/conceptos/find-exec), `vim`, `less`, `nmap` antiguo…); cambia la sintaxis, no la idea. Qué binario concreto es el vector en un sistema dado **no se da por supuesto**: se determina con la evidencia (sección siguiente).

### La evidencia: cómo se demuestra

No basta con sospecharlo. La escalada por SUID se **documenta** con salidas reales:

- **Listar los binarios SUID del sistema:**

```bash
find / -perm -4000 -type f 2>/dev/null
```

`-perm -4000` selecciona los que tienen el bit SUID puesto (el `-` pide «al menos estos bits»); para SUID y SGID a la vez se usa `-perm /6000`.

- **Ver un candidato con detalle** (`ls -l` y `stat`):

```text
$ ls -l /usr/bin/<binario>
-rwsr-xr-x 1 root root 237072 ... /usr/bin/<binario>

$ stat -c '%A %a %U' /usr/bin/<binario>
-rwsr-xr-x 4755 root
```

La `s` en el trío del propietario y el `4` inicial del octal confirman el SUID; `root` como propietario confirma a quién suplanta.

- **La prueba final, la identidad efectiva** (`id` desde la shell obtenida):

```text
uid=33(www-data) gid=33(www-data) euid=0(root)
```

Esa línea es la evidencia que cierra el caso: el usuario **real** sigue siendo la cuenta de servicio (`uid=33`), pero el `euid=0` demuestra que el proceso actúa **como `root`**. Saber leer esa diferencia entre `uid` y `euid` es lo que distingue capturar una bandera de **entender** por qué funcionó.

:::avanzado El SUID no afecta a los scripts
En Linux el bit SUID se ignora en los *scripts* interpretados (los que empiezan por `#!`): el núcleo no eleva el privilegio del intérprete al ejecutarlos. Por eso las escaladas por SUID se apoyan en **binarios compilados**, no en un `.sh` con el bit puesto.
:::
