Has seguido un análisis forense completo, de la escena al informe.

- **Volatilidad primero.** El malware borró su binario del disco: solo
  seguía en `/proc/<PID>/exe`. Si se hubiera apagado el servidor antes de
  capturarlo, se habría perdido junto con el puerto en escucha y la lista de
  procesos. Así se responde a «¿qué pasaría si se apagara?» en la tarea de
  la unidad. El proceso se camuflaba como un hilo del núcleo
  (`[kworkerd/0:1]`), pero los hilos reales no tienen ejecutable ni sockets.
- **Copia fiel y verificable.** El mismo SHA-256 en el original y en la copia,
  la copia en solo lectura y el original intacto. Cualquier otro perito puede
  reproducir el análisis desde la misma copia.
- **Cadena de custodia.** La identificación es unívoca (número de serie), con
  hash, fecha, responsable, ubicación y cada traspaso. Sin ella, la parte
  contraria podría impugnar la fiabilidad de la prueba.
- **Ficheros borrados.** Borrar un fichero libera su inodo, pero los datos
  siguen ahí hasta que se sobrescriben. `fls -rd` lista los borrados e
  `icat` los recupera. El servidor de mando y control (203.0.113.47) solo
  aparecía en el instalador borrado.
- **Línea temporal.** Ordena los hechos:
  1. fuerza bruta desde 198.51.100.23 (02:51);
  2. acceso como `soporte` (03:05:41);
  3. instalador (03:07);
  4. persistencia en cron (03:08);
  5. limpieza (03:21).

  Las marcas MACB (modificación, acceso, cambio de inodo, creación) y el
  tiempo de borrado son las piezas.

En un caso real faltarían la memoria completa (con LiME o AVML, y su
análisis con Volatility 3), el análisis del binario (`strings`, `file`,
sandbox), la revisión de los demás sistemas de la entidad y las medidas:
- cerrar el acceso por contraseña al SSH;
- desactivar o rotar la cuenta de soporte;
- bloquear la IP de origen y la del C2;
- y, por tratarse de una entidad financiera, valorar las notificaciones
  (DORA, AEPD si hay datos personales).
