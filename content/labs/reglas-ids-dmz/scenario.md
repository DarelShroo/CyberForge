La empresa monta un SOC básico. El primer paso es una **sonda IDS en la
DMZ**, donde está **WebServer** (`172.16.10.10`, con SSH, HTTP y
phpMyAdmin) y un servidor de base de datos. Antes de desplegar las reglas en
producción, el equipo las valida con **capturas de tráfico**: si una regla
salta de más, inunda el SIEM de falsos positivos; si salta de menos, deja
pasar el ataque.

Tu trabajo:

1. **Configurar la sonda**: qué red se protege (`HOME_NET`), qué es el
   exterior y qué fichero de reglas se carga.
2. **Ping**: avisar de las solicitudes de eco de la DMZ al exterior y del
   exterior a la DMZ, sin las respuestas.
3. **Conexiones**: un aviso por cada intento de conexión SSH y HTTP a
   WebServer, solo el primer SYN.
4. **phpMyAdmin**: avisar de los accesos al panel de la base de datos.
5. **Analizar un incidente** con tus reglas y sacar conclusiones del
   registro de alertas.

El motor es **Suricata 7**, que entiende la sintaxis de reglas de **Snort**
del material. Snort no está en los repositorios de Debian 12.

**Cómo se comprueba.** Suricata se ejecuta con tu configuración y tus
reglas sobre la captura de pruebas y sobre **otra captura** de la misma red
con otras direcciones externas. Cada regla debe saltar exactamente con los
paquetes que corresponde: ni uno más, ni uno menos.
