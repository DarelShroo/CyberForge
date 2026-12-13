El departamento de **I+D** ha conseguido un nuevo sistema de propulsión
eléctrica y hay competidores interesados en llevárselo. El **CISO** quiere
saber si el servidor donde se guarda, `idi-srv-01`, es seguro, y ha pedido
la revisión de la **tarea de la unidad**:

- directorios con permisos de **escritura** y de **ejecución**;
- ficheros con **SUID o SGID** que permitan ejecutar como root, en especial
  los de la lista de **GTFOBins**;
- los directorios del **PATH** y quién puede escribir en ellos;
- **carpetas compartidas** mal configuradas;
- **particiones** con opciones que afectan a la seguridad (ejecución,
  SUID, dispositivos);
- **borrado seguro** de ficheros.

El contenedor hace de `idi-srv-01`. Hay dos usuarios sin privilegios:

- `investigadora`, del grupo `idi`;
- `becario`, de marketing, que no debería ver nada de I+D.

Pruebas como ellos con `su usuario -c '…'`.

Tu misión es **encontrar** cada problema, **demostrar** su impacto cuando
se pueda (por ejemplo, una shell de root a partir de un SUID de GTFOBins) y
**corregirlo** sin romper lo que sí debe funcionar.

**Cómo se comprueba.** Las comprobaciones miran el estado real del sistema
(permisos, ACL, PATH de inicio de sesión, `/etc/fstab`, contenido de la
imagen del USB) y prueban el acceso como `becario` y como `investigadora`.
Montar particiones no es posible dentro del contenedor, así que
`/etc/fstab` se revisa como fichero.
