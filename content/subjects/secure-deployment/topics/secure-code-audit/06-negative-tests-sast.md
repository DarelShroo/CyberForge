## Pruebas negativas y análisis estático con Bandit

### Pruebas negativas

Una **prueba positiva** comprueba que el programa hace lo que debe con datos
válidos. Una **prueba negativa** comprueba que **rechaza** lo que no debe
aceptar, y que lo hace de la forma prevista: la excepción correcta, el
código de salida correcto y sin efectos secundarios. Son la forma de
convertir un hallazgo en una evidencia automática y permanente: fallan con el
prototipo y pasan con la corrección.

```python
import io, unittest
from unittest import mock
import minero

D = ["4", "0004a5f290f1615860d909642c4209c13709b7bdaed080f33a822f4aab7e05c0",
     "Elena->Ana:2;Bruno->David:1;", "alumno", "ACLC-DEMO-ALUMNO"]

class Hostil(unittest.TestCase):
    def test_h2_prefijo_sin_trabajo(self):
        for p in ("", "0", "00"):
            with self.subTest(prefijo=p), self.assertRaises(minero.EntradaInvalida):
                minero.minar(*D, p)

    def test_h4_limite_de_intentos(self):
        # el primer nonce válido para 0000 es 92848: con 1000 intentos no hay solución
        with self.assertRaises(minero.LimiteAlcanzado):
            minero.minar(*D, "0000", max_intentos=1000)

    def test_h5_eof(self):
        with mock.patch("sys.stdin", io.StringIO("")), mock.patch("sys.stderr", io.StringIO()):
            self.assertEqual(minero.main([]), 2)

    def test_positiva_000(self):
        self.assertEqual(minero.minar(*D, "000")[0], 2754)
```

Reglas para que una prueba negativa sea una buena evidencia:

- **Concreta**: `assertRaises(minero.EntradaInvalida)`, no
  `assertRaises(Exception)`. Con la excepción genérica, un minero que se
  queda buscando hasta el límite y lanza `LimiteAlcanzado` también «pasa».
- **Rápida y acotada**: nunca una prueba que pueda minar sin límite; usa
  `max_intentos` pequeño o datos cuyo resultado conoces.
- **Acompañada de positivas**: un programa que lo rechaza todo pasa todas
  las negativas.
- **Una por hallazgo**, con su identificador en el nombre: el informe y la CI
  hablan el mismo idioma.

¿Cómo se sabe si las pruebas son buenas? Con las **pruebas de mutación** que
ya viste en [programación y pruebas](#/asignaturas/secure-deployment/temas/programacion-pruebas):
se reintroduce cada fallo en una copia correcta (un **mutante**) y alguna
prueba debe fallar. Es lo que hace la comprobación del laboratorio con cinco
mutantes, uno por hallazgo.

:::ampliacion Fuzzing
Las pruebas negativas prueban las entradas malas que se te ocurren; el
**fuzzing** genera miles de entradas automáticamente para encontrar las que no
se te ocurren. En Python, Hypothesis genera datos a partir de propiedades
(«para todo nombre con `|`, `minar` lanza `EntradaInvalida`») y Atheris hace
fuzzing guiado por cobertura. Complementan, no sustituyen, a las negativas
que reproducen hallazgos concretos.
:::

### Bandit en la práctica

**Bandit** (proyecto de PyCQA) es un analizador estático de Python: recorre
el árbol sintáctico de cada fichero y aplica comprobaciones identificadas
con un código (`B101`, `B602`…). Cada resultado tiene una **severidad**
(gravedad si es real) y una **confianza** (probabilidad de que lo sea).

```bash
bandit minero.py                  # informe completo
bandit -r proyecto/               # recursivo
bandit -ll -ii minero.py          # solo severidad y confianza media o alta
bandit -f json -o bandit.json …   # para la CI o el informe
bandit -s B322 minero.py          # omitir una comprobación (documenta por qué)
```

Comprobaciones que aparecen en el minero y en código parecido:

| Código | Qué detecta | Comentario |
|:--|:--|:--|
| B602 | `subprocess` con `shell=True` | Si la orden incluye datos del usuario, inyección de órdenes (CWE-78). Corrección: lista de argumentos sin shell, o no lanzar procesos |
| B404 | Importar `subprocess` | Severidad baja: solo invita a revisar su uso |
| B603 / B607 | Proceso sin shell / con ruta parcial | Severidad baja: revisar que el ejecutable es el esperado |
| B105 / B106 / B107 | Contraseñas en cadenas, argumentos o valores por defecto | Ver el falso negativo de B105 en Python 3.8+ con Bandit 1.6.2 |
| B101 | `assert` | Las aserciones desaparecen con `python -O`: no sirven para validar entradas |
| B322 | `input()` | Falso positivo en Python 3 (retirada en versiones actuales) |

`# nosec` al final de una línea le dice a Bandit que la ignore. Úsalo solo
tras comprobar el aviso y con un comentario que explique el motivo: un
`# nosec` sin explicar es deuda que nadie revisará.

### SAST y pruebas dinámicas: el reparto en el minero

| Hallazgo | Bandit | Pruebas hostiles |
|:--|:--|:--|
| Delimitadores en los campos | No | Sí |
| Prefijo vacío o corto | No | Sí |
| Prefijo imposible, mayúsculas | No | Sí |
| CPU sin límite | No | Sí |
| EOF y Ctrl+C con traza | No | Sí |
| Token en el código | No (falso negativo de B105) | No (no es un comportamiento) → revisión manual o detector de secretos |
| Orden de shell con el nombre | Sí (B602) | Solo si alguien prueba un nombre con comillas |

La lección no es «Bandit no sirve», sino que cada técnica cubre un hueco:
por eso un *pipeline* DevSecOps encadena análisis estático, detección de
secretos y pruebas, y por eso la decisión final la toma una persona con
evidencias.
