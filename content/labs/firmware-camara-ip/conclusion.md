Has hecho un **análisis estático de firmware**: estudiar el software de un
dispositivo IoT sin ejecutarlo. Es el primer paso cuando no se sabe cómo
funciona el aparato por dentro.

- **Estructura.**
  - El firmware tiene la forma típica de un IoT con Linux:
    - una cabecera **U-Boot** (uImage) que declara MIPS, Linux y un núcleo
      3.10.14 comprimido con gzip;
    - en `0x100000`, un sistema de ficheros **SquashFS** de solo lectura.
  - `binwalk` encuentra esas firmas y `binwalk -e` (o `dd` + `unsquashfs`)
    lo extrae.
  - Otros firmwares usan JFFS2, UBIFS o CramFS, o vienen cifrados.
- **Cuentas.** En `etc/shadow`, root y admin tienen hashes **MD5-crypt**
  (`$1$`).
  - La de admin es **«admin»**: una contraseña por defecto, el fallo que
    explotaron botnets como Mirai.
  - Estas normas descartan las contraseñas universales de fábrica:
    - la norma ETSI EN 303 645;
    - el Reglamento Delegado (UE) 2022/30 de la directiva de equipos
      radioeléctricos, aplicable desde agosto de 2025;
    - el Reglamento de ciberresiliencia (*Cyber Resilience Act*), que exige
      además una configuración segura por defecto.
- **Superficie de ataque.** El arranque deja:
  - **telnet con shell sin contraseña** (`telnetd -l /bin/sh`);
  - SSH (dropbear) y la web;
  - **RTSP sin autenticación** (`auth=none`);
  - el agente de la nube con una **clave en claro**.

  Cualquiera en la wifi del almacén podía ver la cámara en directo, y eso es
  lo que hizo `192.168.1.77`.
- **Bombilla.** Su firmware está **cifrado**:
  - entropía ≈ 8 bits por byte (0,97 en `binwalk -E`);
  - `binwalk` no reconoce nada.

  Sin la clave no se puede extraer. Para un análisis forense eso significa
  que hay que ir al propio dispositivo (UART, JTAG, volcado del chip), a su
  aplicación móvil o a la nube del fabricante, o pedir la información a este.
- **Cronología.**
  - Tras el corte, la cámara arrancó **sin hora** (no tiene reloj con
    batería): sus eventos dicen 1970 hasta que se sincroniza por NTP.
  - La línea de sincronización (00:03:12 = 02:14:40) permite corregirlos:
    - el movimiento de `MOV_0001` fue a las **02:13:15**;
    - alguien desde `192.168.1.77` vio el directo entre las **02:13:48** y
      las 02:14:26, mientras se cometía el robo.
  - En el informe hay que explicar esta corrección: es una fuente con
    **errores de tiempo conocidos**, y el material de la unidad insiste en
    describir la naturaleza, los errores y la fiabilidad de cada fuente IoT.
- **Siguientes pasos.**
  - Buscar `192.168.1.77` en el registro DHCP del router y en los equipos
    del almacén.
  - Pedir al fabricante los registros de la nube de `VC200-7F3A91`.
  - Mantener la cadena de custodia de la SD y del propio dispositivo.
