La tienda en línea de la empresa (gestión de stock de almacenes) se publica
desde **web-dmz-01**, el servidor web de la **DMZ**. Su cortafuegos es «de
primera generación», como el del caso de Cárnicas Celada de la unidad:
**acepta todo** y solo bloquea un par de IP que un proveedor externo añade a
mano. Además del servidor web (80 y 443) escuchan en todas las interfaces el
SSH (22), el panel de administración del gestor de contenidos (8080) y una
base de datos heredada (3306). Y no hay ningún control de lo que el servidor
**envía**: si alguien comprometiera la web, podría sacar datos por DNS o
saltar a la red interna.

Tu misión (criterios a y d del RA5 y requisito de perímetro seguro del ENS,
mp.com.1): convertirlo en un cortafuegos con **denegación por defecto** en
ambos sentidos, que solo deje pasar los flujos de la matriz, bloquee los
**indicadores de compromiso** del proveedor tras revisarlos y **persista**
tras un reinicio.

En el laboratorio, el contenedor (`srv-intranet-01`) hace de web-dmz-01: su
dirección es la de `eth0`. La matriz de flujos y el plan de direccionamiento
están en `/root/LEEME.txt`; el feed de IOC, en `/root/iocs/feed-proveedor.txt`.
Hay una consola de gestión (la plataforma CyberForge, nombre `web`) que entra
por el puerto **7070/tcp**: si la dejas fuera, el cortafuegos vuelve solo al
estado anterior en unos 20 segundos (como el *commit confirmed* de los equipos
de red).

Cómo se comprueba: el tráfico de otras redes no puede generarse dentro de un
único contenedor, así que las comprobaciones **recorren tu ruleset activo**
(`nft -j list ruleset`) con paquetes de prueba (origen, destino, protocolo,
puerto y estado), cadena a cadena y por orden de reglas, igual que el núcleo.
La salida se confirma además con **tráfico UDP real**, y el acceso de la
consola, con las propias peticiones de la plataforma.

Consejo: cada orden admite hasta 1000 caracteres. Construye el cortafuegos
con varias órdenes `nft add …` y deja la **política drop para el final**,
cuando ya estén las reglas que mantienen tu acceso.
