"""Cálculo de la nómina neta."""


def neto(bruto, irpf, seguridad_social=6.35):
    """Salario neto a partir del bruto y de los porcentajes de retención."""
    if bruto < 0:
        raise ValueError("el bruto no puede ser negativo")
    if not 0 <= irpf <= 50:
        raise ValueError("IRPF fuera de rango")
    return round(bruto * (1 - (irpf + seguridad_social) / 100), 2)
