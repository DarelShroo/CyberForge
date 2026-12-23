Has hecho un reconocimiento de caja negra sobre la DC-1 real y has dejado claro
qué sabes y qué supones. Lo que se anota como hecho se sostiene con una salida;
lo demás se etiqueta como hipótesis y se comprueba después.

### Solución comentada

1. **Montaje.** `ip -br a` debe mostrar una interfaz activa con una dirección
   `192.168.56.x/24`. Si no, el adaptador de la Kali no está en la red
   solo-anfitrión.

2. **Descubrimiento.** La IP de DC-1 es dinámica: se descubre en tu red con
   `sudo arp-scan --interface=eth1 --localnet`, `netdiscover` o
   `nmap -sn 192.168.56.0/24`. El prefijo de MAC `08:00:27` es de VirtualBox y
   lo comparten todas tus máquinas virtuales: no identifica a DC-1. Para
   distinguirla, compara el barrido con DC-1 apagada y encendida. Se confirma
   con `ping -c 2 <ip>`.

3. **Escaneo.** Con `nmap -sV <ip>` (`-sV` interroga a cada servicio abierto por
   su versión). En DC-1 aparecen:

   | Puerto | Servicio | Versión anunciada |
   |:--|:--|:--|
   | 22/tcp | SSH | OpenSSH 6.0p1 |
   | 80/tcp | HTTP | Apache 2.2.22 |
   | 111/tcp | rpcbind | 2-4 (RPC) |

   La versión de Apache y de OpenSSH es muy antigua y sin soporte: orienta la
   investigación, pero **no es una vulnerabilidad demostrada**. El 111
   (rpcbind) registra servicios RPC; un puerto abierto no es un camino de
   acceso por sí mismo.

### Para llevar a tu laboratorio

- Descubre la diana en cada red: no reutilices IP de otro entorno.
- Escanea **solo a la diana** y guarda el alcance por escrito antes del primer
  paquete.
- Conserva la salida completa de las herramientas: es la evidencia del informe.
- Etiqueta cada conclusión como evidencia o hipótesis; las hipótesis orientan
  los pasos siguientes, pero no son hallazgos.
