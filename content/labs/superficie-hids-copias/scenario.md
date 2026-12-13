`srv-intranet-01` es el servidor de ficheros de la oficina. Una auditoría ha detectado que **ofrece servicios que nadie usa** (telnet, tftp y echo a través de `inetd`) y que **responde a cualquier ping**, lo que facilita el descubrimiento de la red.

Además, el equipo de seguridad **sospecha de una intrusión**. Por suerte, hace una semana se instaló **AIDE**, un HIDS que guarda una «fotografía» (hashes, permisos, dueños, fechas) de los ficheros críticos de `/etc`, `/usr/local` y `/root/.ssh`. Toca comparar el sistema con esa referencia, entender qué hizo el intruso, deshacerlo y renovar la referencia.

Por último, los datos de la oficina (`/srv/datos`) **no tienen ninguna copia de seguridad**. El responsable quiere aplicar la regla **3-2-1** antes de que un ransomware lo haga necesario.

Las cinco tareas están en `/root/LEEME.txt`. Conserva **SSH** disponible en todo momento: es la vía de administración.
