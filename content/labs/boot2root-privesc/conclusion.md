Has completado la **escalada de privilegios** del reto DC-1 de la forma que
importa en una auditoría: no solo "capturando banderas", sino **razonando el
vector, aportando evidencia, explicando la causa técnica y remediándola**.

- **SUID y el salto a root.** Un binario SUID se ejecuta con la identidad de su
  propietario. Un programa de `root` capaz de ejecutar órdenes externas (como
  `find -exec`, un caso clásico de **GTFOBins**) con SUID equivale a regalar una
  shell de `root`. La diferencia entre el **uid** (identidad real) y el **euid**
  (identidad efectiva, la que decide los permisos) es la esencia del ataque:
  tras escalar, `euid=0(root)` concede lo que a `www-data` se le negaba.

- **Root real y evidencia antes que afirmación.** En la DC-1 de VulnHub la
  escalada da **root auténtico**: lo demuestras con `id` mostrando `uid=0` o
  `euid=0`, y con la lectura de banderas que `www-data` no podía alcanzar. El
  mecanismo no se asume por inercia: se confirma con la realidad del objetivo
  (`find / -perm -4000`, `ls -l`, `stat`). En DC-1 el vector es un binario SUID
  de `root`; en otra máquina podría ser otro binario u otra vía (servicios,
  cron, credenciales reutilizadas), que se confirman o descartan **con
  evidencia**.

- **Caja negra.** El reto se orienta, no se resuelve: tú localizas las banderas,
  razonas la técnica de escalada y la ejecutas. CyberForge no ve tu DC-1 ni su
  red; evalúa de forma determinista la **forma** de lo que entregas (estado del
  binario, identidad tras elevar, lectura desde el sitio correcto) y tu
  comprensión, sin guardar el valor de las banderas.

- **Remediación y mínimo privilegio.** Quitar el bit SUID (`chmod u-s`) cierra el
  vector sin romper la herramienta; se verifica con `ls -l`/`stat`. El bastionado
  pasa por **auditar periódicamente** los SUID/SGID del sistema, mantener solo
  los imprescindibles (`passwd`, `su`, `mount`…) y dar a servicios como
  `www-data` el **mínimo privilegio**: así, aunque la aplicación se comprometa, el
  salto a `root` deja de ser trivial.
