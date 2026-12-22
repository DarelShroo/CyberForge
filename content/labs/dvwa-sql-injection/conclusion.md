Has visto la misma vulnerabilidad en una aplicación real y la has contrastado
con su corrección:

- **Despliegue**: una aplicación vulnerable a propósito se publica solo en
  loopback. Lo demuestran `docker ps` y `ss`.
- **Detección**: una comilla simple produce un error SQL. Indica que la entrada
  llega sin parametrizar a la consulta (CWE-89) y, además, revela el motor.
- **Niveles**: *medium* escapa caracteres y pone un desplegable, pero un número
  sin comillas sigue pudiendo alterar la consulta; los controles del cliente no
  cuentan.
- **Corrección**: el nivel *impossible* usa una consulta preparada con
  `bindParam`, valida con `is_numeric`, exige una sola fila y un token
  anti-CSRF. Es el requisito ASVS v4.0.3-5.3.4.

**Para reflexionar.** El escape de *medium* parecía razonable. ¿Qué otras
defensas «parciales» has visto que protejan un contexto y dejen otro abierto?

Antes de cerrar, ejecuta `docker stop dvwa`.
