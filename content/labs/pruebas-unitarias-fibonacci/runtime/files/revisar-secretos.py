#!/usr/bin/env python3
"""Analizador estático mínimo del laboratorio: busca credenciales escritas en
el código (regla «Hard-coded credentials are security-sensitive», como la
S2068 de SonarQube o la B105 de Bandit). Uso: revisar-secretos [ruta]"""
import ast, sys
from pathlib import Path

SOSPECHOSOS = ("pass", "pwd", "contrasena", "contraseña", "clave", "secret", "token", "api_key")
raiz = Path(sys.argv[1] if len(sys.argv) > 1 else ".")
hallazgos = 0
for f in sorted(raiz.rglob("*.py")):
    try:
        arbol = ast.parse(f.read_text(), str(f))
    except SyntaxError as e:
        print(f"{f}:{e.lineno}: no se puede analizar ({e.msg})"); continue
    for nodo in ast.walk(arbol):
        objetivos, valor = [], None
        if isinstance(nodo, ast.Assign):
            objetivos, valor = nodo.targets, nodo.value
        elif isinstance(nodo, ast.AnnAssign) and nodo.value is not None:
            objetivos, valor = [nodo.target], nodo.value
        elif isinstance(nodo, ast.keyword):
            if nodo.arg and any(s in nodo.arg.lower() for s in SOSPECHOSOS) and isinstance(nodo.value, ast.Constant) \
                    and isinstance(nodo.value.value, str) and nodo.value.value:
                print(f"{f}:{nodo.value.lineno}: credencial escrita en el código ({nodo.arg}=…)"); hallazgos += 1
            continue
        for o in objetivos:
            nombre = getattr(o, "id", None) or getattr(o, "attr", None) or ""
            if any(s in nombre.lower() for s in SOSPECHOSOS) and isinstance(valor, ast.Constant) \
                    and isinstance(valor.value, str) and valor.value:
                print(f"{f}:{nodo.lineno}: credencial escrita en el código ({nombre} = '…') — Hard-coded credentials are security-sensitive")
                hallazgos += 1
print(f"{hallazgos} hallazgo(s)")
sys.exit(1 if hallazgos else 0)
