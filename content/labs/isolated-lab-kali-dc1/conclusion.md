En un laboratorio de hacking ético, la primera comprobación no es contra la
diana, sino sobre el propio laboratorio: qué máquina es cuál y por dónde
puede salir el tráfico.

### Solución comentada

1. **Descubrimiento.** VirtualBox muestra `macaddress1="080027E42D71"`;
   escrita como la muestra arp-scan es `08:00:27:e4:2d:71`, que está en
   `192.168.56.103`.

   ```
   IP_DIANA=192.168.56.103
   IP_ANFITRION=192.168.56.1
   IP_DHCP=192.168.56.100
   ```

   La `.104` también tiene el prefijo `08:00:27` de VirtualBox: el prefijo
   solo dice quién fabricó la tarjeta, no qué máquina es. Por eso se
   identifica la diana por su MAC completa y no por «la primera que
   aparece».

2. **Nombre y servicio.**

   ```bash
   echo '192.168.56.103 diana.lab.local diana' >> /etc/hosts
   getent hosts diana.lab.local       # 192.168.56.103  diana.lab.local diana
   curl -sI http://diana.lab.local    # HTTP/1.1 200 OK ... Server: Apache/2.2.22 (Debian)
   ```

   Un Apache de 2012 es justo lo que se espera de una diana vulnerable, y
   también lo que nunca debe alcanzar nadie de la red real.

3. **Rutas.**

   ```
   RUTA_GANADORA=eth1
   INTERFAZ_SALIDA=eth0
   PASARELA=10.0.2.2
   ORDEN=ip route del default via 192.168.56.1 dev eth1
   ```

   Con dos rutas `default`, gana la de **menor métrica** (50 frente a
   100): todo lo que no es de las redes locales va al anfitrión por la red
   del laboratorio en lugar de por NAT. Como el anfitrión además **reenvía**
   (`ip_forward = 1`), esos paquetes pueden llegar a salir a la red física
   con una dirección origen privada que no vuelve: Kali no tiene Internet y
   el aislamiento ya no depende solo de VirtualBox. La orden la quita en
   caliente; para que no vuelva tras reiniciar, hay que dejar el adaptador
   `eth1` **sin pasarela** en NetworkManager (por ejemplo, con
   `nmcli connection modify <conexión> ipv4.never-default yes`).

4. **OPSEC.**

   ```
   1=no
   2=no
   3=si
   4=no
   5=si
   ```

   | Control | Evidencia | Estado |
   |:--|:--|:--|
   | 1. Diana sin puente | `nic2="bridged"` en DC-1 | Falla: la diana está en la red física |
   | 2. Sin reenvío en el anfitrión | `net.ipv4.ip_forward = 1` en `99-compartir-conexion.conf` | Falla |
   | 3. Promiscuo solo en el adaptador 2 de Kali | Kali: `deny` / `allow-all`; DC-1: `deny` | Correcto |
   | 4. Sin arrastrar y soltar | `draganddrop="bidirectional"` en DC-1 | Falla |
   | 5. Instantáneas | `Base_Red_Aislada` en las dos | Existen |

   El control 5 se cumple en el papel, pero esas instantáneas se tomaron
   con tres fallos dentro: tras corregirlos (`--nic2=none`,
   `--drag-and-drop=disabled`, quitar el fichero de `sysctl.d` y
   `sysctl -w net.ipv4.ip_forward=0`) hay que **volver a tomarlas**, o
   cada restauración devolverá el laboratorio a un estado inseguro.

### Para llevar a tu laboratorio

- Revisa los controles **cada vez** que vayas a encender la diana, no solo
  al montarlo: programas como Docker o una VPN pueden activar el reenvío sin
  avisar.
- Ningún adaptador de la diana puede estar en puente, NAT ni red NAT,
  aunque esté «desconectado» en el sistema invitado.
