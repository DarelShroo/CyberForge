import unittest

from calculo import neto


class PruebasNeto(unittest.TestCase):
    def test_caso_habitual(self):
        self.assertEqual(neto(2000, 15), 1573.0)

    def test_sin_irpf(self):
        self.assertEqual(neto(1000, 0), 936.5)

    def test_bruto_negativo(self):
        with self.assertRaises(ValueError):
            neto(-1, 10)

    def test_irpf_fuera_de_rango(self):
        with self.assertRaises(ValueError):
            neto(1000, 80)


if __name__ == "__main__":
    unittest.main()
