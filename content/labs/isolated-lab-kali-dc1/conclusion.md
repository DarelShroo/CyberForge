Tienes un laboratorio real y lo has **demostrado**, no solo configurado:

- DC-1 tiene un único adaptador, en la red solo-anfitrión: la prueba es
  `VBoxManage showvminfo`, no que «parezca» aislada.
- La encontraste por su **MAC completa**, no por el prefijo `08:00:27` que
  comparten todas las máquinas de VirtualBox, y sin salir de 192.168.56.0/24.
- Kali no tiene ruta por defecto por la red del laboratorio, el anfitrión no
  reenvía paquetes y las dos máquinas tienen una instantánea tomada ya
  corregida.

La IP y la MAC de DC-1 son el hilo de toda la práctica: el resto de fases las
comprueban contra lo que entregaste en la primera.

**Para llevar a tu laboratorio**

- Revisa los controles **cada vez** que vayas a encender la diana, no solo al
  montarlo: Docker o una VPN pueden activar el reenvío sin avisar.
- Ningún adaptador de la diana puede estar en puente, NAT ni red NAT, aunque
  esté «desconectado» en el sistema invitado.
- Distingue en tu informe lo **configurado** de lo **verificado**.

**Para reflexionar.** La `.1` y la `.100` salieron en el descubrimiento. ¿Por
qué aparecer en un escaneo no las convierte en objetivos, y qué pasaría con
tu responsabilidad si las hubieras escaneado?

Sigue con la práctica 4: el análisis de DC-1 dentro del alcance acordado.
