Has hecho una auditoría completa sobre una máquina real, de las reglas al
informe, **sin explotar nada**, y lo has demostrado con evidencias:

- **El alcance va primero y se comprueba.** Las reglas fijan una IP y unas
  exclusiones; la cabecera de nmap (`-oN -`) prueba qué orden lanzaste de
  verdad. Estar en la misma red no es estar en el alcance.
- **Un barrido de segmento no es inocente.** Aquí es legítimo porque la red es
  tuya; en una auditoría real la IP viene dada y no se barre nada.
- **Todos los puertos y todas las versiones.** `-p-` y `-sV` enseñan 30
  servicios; nmap solo da un rango para Samba y un script de lectura
  (`smb-os-discovery`) fija la versión.
- **Comprobar no es explotar.** `searchsploit` consulta una copia local y los
  scripts `ftp-syst` e `irc-info` leen lo que el servicio cuenta. La categoría
  `vuln` de nmap incluye scripts que abren la puerta trasera.
- **Versión → CVE con cautela.** La versión es un indicio: un parche del
  paquete o la configuración pueden anular el fallo. Y hay hallazgos sin CVE,
  como el shell de root del puerto 1524.
- **Un informe separa lo observado, lo conocido y lo no hecho**, con una
  recomendación concreta por hallazgo y las limitaciones por escrito.

**Para reflexionar.** Metasploitable 2 declara su versión en el banner. ¿Qué
cambiaría si un servicio ocultara el banner, o si la versión estuviera
parcheada sin cambiar de número? ¿Cómo lo confirmarías sin explotarlo?

Siguiente: las unidades de explotación del módulo, donde estas mismas
vulnerabilidades se aprovechan con Metasploit, en un laboratorio propio.
