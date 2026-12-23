## Determinar el mecanismo por la evidencia, no por inercia

Es tentador asumir que la escalada «será por SUID», porque es la que más se practica. Ese atajo es justo lo que hay que evitar. En una auditoría —y en este reto— el mecanismo de elevación se **determina con la evidencia del sistema concreto**, no por costumbre ni porque lo diga una herramienta de IA.

### El método: hipótesis y descarte

La enumeración local te deja varias hipótesis sobre la mesa. El trabajo es confirmar una y **descartar las demás con evidencia**, no por intuición:

| Vector | Qué buscar | Evidencia que lo confirma o lo descarta |
|:--|:--|:--|
| **Binario SUID/SGID** | Binarios con el bit puesto, sobre todo fuera de `/usr/bin` y de `/usr/sbin`, o utilidades de [GTFOBins](#/biblioteca/conceptos/gtfobins) | `find / -perm -4000`, `ls -l`, `stat`; y `euid=0` tras explotarlo |
| **Tareas programadas (cron)** | Tareas de `root` que ejecutan scripts modificables por tu usuario | `cat /etc/crontab`, `ls -l /etc/cron.*`; ¿puedes escribir el script que corre `root`? |
| **Servicios mal configurados** | Demonios de `root` con ficheros o sockets escribibles | `ps aux`, `ss -tlnp`, permisos de sus binarios y configuraciones |
| **Credenciales reutilizadas** | Una contraseña hallada que también sea válida para otro usuario o para `root` | Probar la credencial con `su`; registros de que funciona |
| **`sudo` permisivo** | Órdenes que tu usuario puede ejecutar como `root` sin contraseña | `sudo -l` |

Una hipótesis no se descarta «porque no parece»; se descarta porque **miraste y no estaba**. Y no se confirma «porque la IA lo dijo»; se confirma porque la salida real lo muestra.

### El caso de este reto

En la máquina del reto, la evidencia señala un mecanismo concreto: el bit **SUID sobre `/usr/bin/find`**, propiedad de `root`. No se asume: se comprueba. `find / -perm -4000` lo lista; `ls -l` y `stat` muestran la `s` y el propietario `root`; y la cadena `find … -exec …` produciría un proceso con `euid=0`. Ese es el vector **confirmado** para este objetivo.

Los demás vectores de la tabla se **citan y se descartan** como parte del método: comprobar que no hay tareas de `root` escribibles, que ningún servicio deja un fichero abierto, que las credenciales de la base de datos no valen para iniciar sesión como otro usuario. Documentar los descartes es tan importante como documentar el hallazgo: demuestra que la conclusión es fruto de la evidencia y no de la suerte.

:::precision «Probable» no es «confirmado»
Si `find` aparece con SUID pero aún no lo has evidenciado en acción, el mecanismo es **probable**, no confirmado. La diferencia importa en el informe: solo se marca como confirmado lo que se ha podido demostrar. Un SUID que la IA «cree» ver en una salida que no has verificado es, de momento, una [alucinación](#/biblioteca/conceptos/alucinacion) a contrastar.
:::

Esta disciplina —confirmar, descartar, clasificar— es la misma que recorre toda la unidad y la que la [rúbrica](#/asignaturas/ai-security/temas/boot2root-flags-report) premia: se evalúa el razonamiento, no el trofeo.
