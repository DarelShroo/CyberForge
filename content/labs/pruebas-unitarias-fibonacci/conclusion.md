Has recorrido el ciclo básico de calidad de un programa:

- **Elementos del lenguaje**: importaciones (preprocesamiento), clases y métodos, variables, sentencias y comentarios.
- **Control de errores**: validar la entrada y lanzar excepciones (`ValueError`, `TypeError`) en lugar de devolver resultados absurdos. Pensar qué datos admite una función es parte de programar, no algo para «más adelante».
- **Pruebas unitarias** con `unittest` (en PHP, PHPUnit; en Java, JUnit): una clase `TestCase`, métodos `test_…` y `assertEqual`.
- **Pruebas de mutación**: una buena batería no solo comprueba que el programa hace lo que debe, sino que **no hace lo que no debe**. Si tus pruebas aprueban una versión errónea, no protegen frente a esa regresión. Herramientas como *mutmut* (Python) o *Infection* (PHP) lo automatizan.
- **Credenciales fuera del código** (*Hard-coded credentials are security-sensitive*): todo lo que está en el código acaba en el repositorio, en copias y en manos de quien lo lea. Se pasan por variables de entorno, ficheros protegidos fuera del proyecto o un gestor de secretos (Vault, el de la nube), y el análisis estático (SAST) lo vigila en cada cambio.
