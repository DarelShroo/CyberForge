## Pruebas de software

Las pruebas son críticas para garantizar la **calidad** del software. Hay
muchas metodologías y no siempre es fácil decidir qué probar y en qué orden.

### Clasificación

Por **cómo se ejecutan**: **manuales** o **automáticas**.

Por **qué miden**:

| Tipo | Qué verifica |
|:--|:--|
| **Unitarias** | Que cada **unidad** (el componente comprobable más pequeño: una función, un método) funciona como se espera |
| **De integración** | Que módulos que funcionan por separado funcionan **juntos** |
| **Funcionales** | Las funciones según los requisitos, emulando escenarios reales; suelen ser de **caja negra** (sin mirar el código) |
| **De aceptación** | Que el conjunto se comporta como espera el cliente |
| **De rendimiento** | El comportamiento con distintas cargas (las **de carga** simulan la carga real) |
| **De estrés** | Cuánta carga soporta antes de volverse inestable o fallar (no funcional) |
| **De regresión** | Que un cambio no rompe ni degrada lo que ya funcionaba; se repiten **cada vez que se modifica** el programa |
| **De usabilidad** | Lo bien que un usuario completa sus tareas con el sistema |

> **Corrección de traducción.** El material llama a las pruebas unitarias
> «examen de la unidad»: es una mala traducción de *unit testing*.

### Pruebas unitarias

Cada lenguaje tiene su biblioteca: **PHPUnit** (PHP), **JUnit** (Java),
**unittest** o pytest (Python). El esquema es siempre el mismo:

1. Importar la biblioteca de pruebas y el código que se prueba.
2. Definir una **clase** de pruebas (hereda de `TestCase`) con métodos cuyo
   nombre empieza por `test`.
3. En cada método, comparar el resultado **esperado** con el **obtenido**
   (`assertEquals` en PHPUnit, `assertEqual` en unittest).

```python
import unittest
from fibo import fibonacci

ESPERADA = [0, 1, 1, 2, 3, 5, 8, 13, 21, 34]

class TestFibonacci(unittest.TestCase):
    def test_quinto_es_3(self):
        self.assertEqual(fibonacci(10)[4], 3)   # la posición 4 es el quinto número

    def test_varias_longitudes(self):           # parametrizada
        for n in range(len(ESPERADA) + 1):
            with self.subTest(n=n):
                self.assertEqual(fibonacci(n), ESPERADA[:n])

    def test_errores(self):
        with self.assertRaises(ValueError):
            fibonacci(-1)
```

Se ejecutan con `python3 -m unittest -v` (en PHP, `phpunit testFibo.php`).
Si una comprobación falla, el informe muestra el valor esperado y el
recibido.

### Qué deben probar

Las pruebas deben comprobar que el programa **hace lo que debe** y que **no
hace lo que no debe**: casos válidos, límites (cero, uno, el máximo), datos
no válidos y errores. Si solo se prueban datos «esperados», una
implementación errónea puede aprobarlas.

Las **pruebas de mutación** (ampliación de CyberForge) lo miden: se
introducen errores deliberados en el código (*mutantes*) y se comprueba si
las pruebas los detectan. Un mutante que sobrevive señala un hueco en la
batería. Herramientas: *mutmut* (Python), *Infection* (PHP), *PIT* (Java).
El laboratorio de la unidad lo aplica a Fibonacci.
