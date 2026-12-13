Has repasado los caminos clásicos de **escalada de privilegios** en Linux y
cómo cerrarlos:

- **SUID/SGID.** Una copia de `find` o de `env` con SUID root equivale a dar
  una shell de root a cualquiera (`find . -exec /bin/sh -p \; -quit`).
  Conviene inventariar los SUID periódicamente: AIDE (BRS09) avisa cuando
  aparece uno nuevo.
- **Escritura para todos.** Un script que ejecuta root en un directorio con
  escritura para todos es una puerta abierta. Los directorios compartidos
  llevan el bit *sticky* (como `/tmp`) o se limitan a un grupo.
- **PATH.** Ni `.` ni directorios que puedan modificar otros usuarios. Si
  hay que añadir uno, va **al final** del PATH.
- **ACL.** Los permisos clásicos no lo cuentan todo: el `+` de `ls -l`
  avisa de que hay una ACL, y la ACL **por defecto** decide los permisos de
  los ficheros nuevos.
- **Particiones.** `nodev`, `nosuid` y `noexec` en datos y temporales
  impiden que un fichero dejado allí se ejecute o eleve privilegios.
  Separar particiones (unidad 8) es lo que permite aplicarlo.
- **Borrado.** `rm` no borra los datos, solo libera los bloques: has visto
  el texto con `grep -a`. Para reutilizar un soporte se sobrescribe entero
  (`shred`, o las herramientas de borrado seguro de INCIBE o del CCN). En un
  SSD, el borrado seguro del fabricante o el **cifrado desde el principio**
  (LUKS, BitLocker) son la vía fiable, porque las celdas se reasignan.

Lo que no se puede hacer en un contenedor también es parte del bastionado
del equipo: contraseña de la BIOS/UEFI, arranque seguro, orden de arranque
bloqueado, puertos USB deshabilitados y contraseña de GRUB. Lo tienes en la
teoría del tema.
