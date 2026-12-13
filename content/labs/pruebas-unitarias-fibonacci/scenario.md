**Julián** se ha incorporado a un equipo de desarrollo. Antes de empezar el proyecto le piden lo mismo que a cualquier recién llegado: entender el código de pruebas del equipo, programar una pequeña función con su **prueba unitaria** y corregir un aviso del **análisis estático**.

El proyecto está en `/root/proyecto`:

| Fichero | Qué es |
|:--|:--|
| `ejemplo.py`, `test_ejemplo.py` | Función de ejemplo y su prueba unitaria (funciona: `python3 -m unittest test_ejemplo`) |
| `conexion.py`, `bd.py` | Comprobación de la conexión con la base de datos de pedidos (con un aviso del análisis estático) |

La tarea original de la unidad se hace en PHP con PHPUnit; aquí se usa **Python con `unittest`**, que sigue exactamente el mismo esquema: importar la librería de pruebas, crear una clase que herede de `TestCase` y comprobar resultados con `assertEqual`.

Las comprobaciones no se fían de que tus pruebas «pasen»: también las ejecutan contra versiones **erróneas** de la función, porque una prueba que nunca falla no prueba nada.
