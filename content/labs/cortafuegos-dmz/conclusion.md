Has llevado un cortafuegos de host de «primera generación» a un control de
flujos completo, que es lo que pide el ENS (mp.com.1): por el perímetro solo
pasan los flujos autorizados que se han definido antes.

- **Denegación por defecto en los dos sentidos.** La última palabra la tiene
  la política (o una regla final *deny-any*). El filtrado de **salida** es el
  que frena la exfiltración y el salto a la red interna desde un servidor de
  la DMZ comprometido; el de **DNS** es el más importante, porque es la vía
  más usada para sacar datos.
- **Reglas por origen, destino, protocolo y puerto**, no solo por IP de
  origen. La administración (SSH, panel del CMS) queda limitada a la VLAN de
  administración, y la base de datos no se publica.
- **Estado de la conexión (stateful).** `ct state established,related` acepta
  las respuestas y los errores ICMP de las conexiones ya autorizadas; los
  paquetes `invalid` se descartan. Por eso no hace falta abrir puertos de
  vuelta ni bloquear todo el ICMP (romperías el descubrimiento de MTU).
- **IOC con conjuntos.** Un conjunto con `flags interval` admite direcciones y
  redes y se actualiza sin tocar las reglas; la regla que lo usa va antes de
  las que aceptan servicios. Y los feeds de terceros se **revisan**: el
  proveedor marcaba como malicioso nuestro DNS corporativo. La gobernanza del
  cortafuegos es del propietario, aunque lo opere otra empresa.
- **Persistencia y procedimiento.** Un cortafuegos que se pierde al reiniciar
  no existe. El fichero `/etc/nftables.conf` (servicio `nftables` en un Debian
  con systemd) es además la documentación de las reglas: en un POS cada regla
  tendría su motivo, su responsable y su fecha de revisión.

En una DMZ real este control estaría también en los cortafuegos de red (el
externo y el interno, a ser posible de fabricantes distintos), con un WAF
delante de la web, un IDS que vigile los segmentos y los registros enviados al
SOC. El cortafuegos de host es una capa más de la defensa en profundidad, no
la única.
