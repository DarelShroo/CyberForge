## Elementos básicos de un programa

En el código fuente de un programa se distinguen:

| Elemento | Qué es | En Python | En PHP |
|:--|:--|:--|:--|
| **Comandos de preprocesamiento** | Importación de módulos o bibliotecas | `import unittest`, `from fibo import fibonacci` | `require 'ejemplo.php';`, `use PHPUnit\Framework\TestCase;` |
| **Funciones** (y métodos, dentro de una clase) | Bloques de código con nombre que realizan una tarea | `def fibonacci(n):` | `function fibonacci($n) { … }` |
| **Declaración de variables** | Nombres que guardan datos | `n = 5` | `$n = 5;` |
| **Sentencias y expresiones** | Instrucciones que se ejecutan; las expresiones producen un valor | `self.assertEqual(a, b)`, `return serie` | `$this->assertEquals($a, $b);` |
| **Comentarios** | Texto para las personas; el ordenador lo ignora | `# …`, `"""…"""` | `// …`, `/* … */` |

Un ejemplo completo (la función de la tarea y su prueba):

```python
# fibo.py
def fibonacci(n):
    # control de errores: solo enteros no negativos
    if isinstance(n, bool) or not isinstance(n, int):
        raise TypeError("n debe ser un entero")
    if n < 0:
        raise ValueError("n no puede ser negativo")
    serie, a, b = [], 0, 1          # variables
    for _ in range(n):              # estructura de control
        serie.append(a)
        a, b = b, a + b
    return serie
```

### Control de errores

Una función debe decidir **qué datos admite** y qué hace con los demás.
Analizar las entradas al programar no se deja «para la revisión automática
de después»: limitar al máximo los datos permitidos evita situaciones no
previstas, que son el origen de muchas vulnerabilidades. Lo habitual es
**lanzar una excepción** (`raise` en Python, `throw` en PHP) y capturarla
donde se pueda tratar (`try … except` / `try … catch`).
