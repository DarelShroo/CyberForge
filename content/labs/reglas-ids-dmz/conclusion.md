Has configurado y validado una sonda IDS como se hace en un SOC real.

- **Variables de red.**
  - `HOME_NET` y `EXTERNAL_NET` (las `ipvar` de snort.conf) hacen que una
    misma regla sirva en cualquier captura de la red.
  - Las reglas con las IP de una prueba concreta fallan en cuanto cambia el
    tráfico.
- **Precisión.** Cada regla debe saltar con lo que busca y nada más:
  - `itype:8` separa la solicitud de eco de la respuesta;
  - `flags:S` deja un aviso por intento de conexión, no uno por paquete;
  - la IP de WebServer evita avisar del otro servidor SSH de la DMZ.
- **Contenido.**
  - La regla de phpMyAdmin inspecciona la **URI** de la petición HTTP, sin
    distinguir mayúsculas (`nocase`) y desde el principio (`startswith`).
  - Un `content:"phpmyadmin"` suelto saltaría con cualquier página que lo
    mencione.
- **Del aviso al incidente.**
  - Con tus reglas, la captura muestra 27 intentos SSH desde `203.0.113.66`
    (fuerza bruta) y después dos accesos a phpMyAdmin.
  - En la taxonomía es un **intento de intrusión**: no hay pruebas de que
    entrara.
  - El siguiente paso es llevar estas alertas a un **SIEM** (unidad 7) y
    responder: bloquear el origen y revisar los registros del servidor.

En Snort las reglas son casi idénticas. La diferencia más visible es que el
modificador va detrás del contenido: `content:"/phpmyadmin"; nocase;
http_uri;`.
