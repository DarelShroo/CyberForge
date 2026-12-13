Has hecho el trabajo de un analista del SOC con herramientas de línea de
órdenes. Lo que muestra el análisis:

- **DDoS.** 63 IP en 5 sistemas autónomos de 5 países. Los ISP con más bots
  son de *hosting* y centros de datos: es el patrón típico de una
  **botnet**. Uno de ellos es español y además da servicio a clientes
  legítimos de la web. Por eso se bloquean IP concretas y no el ISP entero,
  y por eso conviene avisar al ISP para que filtre en origen.
- **Ojo con el UDP.** Un UDP flood puede llegar con **IP de origen
  falseadas**. En ese caso, avisar a los ISP de esas IP y bloquearlas sirve
  de poco: la mitigación real la hace nuestro ISP o un servicio de
  mitigación en la nube. Si los orígenes son bots reales, el aviso sí sirve
  para que el ISP limpie esos equipos.
- **Web.** La secuencia es la de un ataque clásico:
  1. Reconocimiento con **nmap**.
  2. Descubrimiento de contenido con **feroxbuster**, que encontró
     `/config.php.bak` y `/uploads/`, accesibles sin autenticación.
  3. **Inyección SQL** con **sqlmap** sobre `/productos.php`, hasta volcar
     la tabla de usuarios.
  4. Fuerza bruta con **hydra** contra `/login.php`, SSH y FTP.
- **FTP.** El atacante acertó la contraseña de la cuenta de servicio
  `backupsvc` y se llevó las copias:
  - base de datos de clientes;
  - configuración de la web;
  - nóminas.

  Al haber datos personales, es una **brecha** que hay que notificar a la
  AEPD en 72 horas (RGPD, art. 33).
- **Lecciones aprendidas.**
  - FTP sin cifrar y expuesto: cambiarlo por SFTP solo desde la red de
    copias.
  - Cuenta de servicio con contraseña débil.
  - Copias en claro en un servidor expuesto.
  - Ficheros de respaldo dentro del *document root*.
  - Ningún límite de intentos de autenticación.

  Un **SIEM** con una regla de correlación («muchos fallos de inicio de
  sesión y después un éxito desde la misma IP») habría generado la alerta en
  minutos.

**Error frecuente de la tarea.** Si se extrae «lo que hay entre paréntesis»
del User-Agent, sale **X11**, que es el sistema de ventanas del navegador
del cliente, no una herramienta. Hay que mirar el campo completo y contar
los valores distintos.
