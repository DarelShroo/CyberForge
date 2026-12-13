import unittest  # librería de pruebas unitarias de Python (como PHPUnit en PHP)

from ejemplo import obtener_primeros_numeros  # importa la función a probar


class EjemploTest(unittest.TestCase):  # clase de pruebas: hereda de TestCase

    def test_obtener_primeros_numeros(self):  # cada prueba es un método que empieza por test
        n = 5
        resultado_esperado = [1, 2, 3, 4, 5]
        resultado_obtenido = obtener_primeros_numeros(n)
        # comprueba que el resultado esperado es igual al obtenido
        self.assertEqual(resultado_esperado, resultado_obtenido)


if __name__ == "__main__":
    unittest.main()
