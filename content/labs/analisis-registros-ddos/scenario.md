Desde hace unos días el **SOC de ACME SL** no para de recibir incidentes, y
hay dos urgentes, los mismos de la **tarea de la unidad**:

1. Una **denegación de servicio distribuida por UDP** contra el servidor
   `192.0.2.80`. Hay que ordenar la información de la captura para saber
   **desde qué IP e ISP** llega el ataque, avisar a esos ISP y aplicar
   contramedidas.
2. Un **ataque a la web** (y a los servicios SSH y FTP del mismo servidor).
   Hay que identificar las **herramientas ofensivas**, las **páginas
   atacadas**, los **usuarios** probados en cada servicio y los **ficheros
   descargados**.

Eres el analista de guardia. Trabajas con las herramientas que propone la
tarea —`cat`, `grep`, `head`, `tail`, `sort`, `cut`, `awk`… y `tcpdump` para
la captura— sobre ficheros reales del contenedor, en `/srv/incidentes`. Cada
respuesta se entrega en un fichero de `/root/informe/`. Por último, como
contramedida (criterios c y d del RA5), **bloqueas los orígenes** en el
cortafuegos con nftables.

**Sobre los datos.** Los ficheros originales de la tarea (la captura `.dat`
y `logs.zip`) no forman parte de los materiales del curso. El laboratorio
genera unos con la **misma estructura**:

- `conexiones.pcap` es una captura de paquetes de verdad y `conexiones.dat`,
  su exportación en texto con `tcpdump -nn -tttt`.
- Los registros siguen los formatos reales de Apache, OpenSSH y vsftpd.
- Todas las direcciones IP y los sistemas autónomos son de **rangos
  reservados para documentación** (RFC 5737 y RFC 5398). Por eso, y porque el
  laboratorio no tiene Internet, la geolocalización se hace con
  `whois-offline`, una consulta **simulada** que imita la salida del
  servicio de Team Cymru que recomienda la tarea.

Lee primero `/root/LEEME.txt`.

**Cómo se comprueba.** Cada actividad compara tu fichero con lo que hay
realmente en los registros: no basta con que exista, tiene que estar
**completo** y **sin falsos positivos**, porque la información que se pasa
a un ISP o a la dirección tiene que ser exacta. La contramedida se evalúa
recorriendo tu **ruleset activo** (`nft -j list ruleset`) con paquetes de
prueba de cada atacante, de clientes legítimos y de la administración.
