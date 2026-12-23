Has recorrido un tramo típico de la **post-explotación** de DC-1 sin salir de la identidad del servicio web:

- **Demostrar el acceso, no afirmarlo.** Probaste con `id` que ejecutas como `uid=33(www-data)` y verificaste que ocurría en la diana. En una auditoría la evidencia manda: una captura reproducible vale más que una afirmación.
- **El CMS necesita sus secretos en un fichero que el servidor web pueda leer.** Por eso `www-data` pudo leer la configuración, y con ella las credenciales de la base de datos. Quien consigue ejecución como el servicio hereda todo lo que el servicio puede leer.
- **Las credenciales abren la capa de datos.** Con ellas llegaste a un contenido no publicado que ninguna página mostraba. El estado «no publicado» es una regla de la aplicación, no una barrera de acceso: la base de datos lo guarda igual.
- **Las pistas se encadenan.** La bandera a la vista te orientó hacia la configuración, y la de la configuración, hacia la base de datos. Los comentarios y los ficheros de apoyo también cuentan: ahí se acumulan datos útiles para un atacante.

**Cómo se reduce el riesgo:** mínimo privilegio para el usuario de la base de datos (solo las tablas y operaciones necesarias, nunca el administrador); secretos fuera del árbol web y de los ficheros versionados (variables de entorno o un gestor de secretos); permisos estrictos sobre la configuración; **rotación** de las credenciales tras un incidente; restricción del acceso a la base de datos por origen; y revisión de lo que queda en comentarios y copias.

**OPSEC.** Todo el trabajo se hizo contra tu propia DC-1, dentro del alcance autorizado, y las banderas nunca salieron de su captura: en un informe real se redactan.

Sigue con la **escalada de privilegios local**: con la información de este tramo se enumera qué más puede leer `www-data` y cómo se pasa de un usuario de servicio a `root` (tema *Escalada de privilegios en Linux*), que harás también sobre tu DC-1 real.
