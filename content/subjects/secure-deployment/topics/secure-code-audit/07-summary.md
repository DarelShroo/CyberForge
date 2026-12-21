## Resumen, errores habituales y referencias

### Resumen

- El **SSDLC** pone una actividad de seguridad con resultado concreto en
  cada fase; *shift left* adelanta los controles sin quitar los del final, y
  **DevSecOps** los automatiza en el *pipeline*.
- Cada técnica ve una parte: **revisión manual** (lógica y diseño), **SAST**
  (código sin ejecutar), **DAST** (programa en ejecución desde fuera),
  **IAST** (agente dentro durante las pruebas), **SCA** (dependencias) y
  **pruebas negativas** y *fuzzing* (entradas hostiles).
- Un **hallazgo** se reproduce: versión, entrada, orden, resultado observado
  y esperado, causa raíz. Lo demás, incluidas las propuestas de una IA, son
  hipótesis.
- **CWE** se asigna a la **causa raíz** y en nivel **base o variante**.
  CWE-20, CWE-400 y CWE-755 son clases DISCOURAGED: se baja a sus hijos
  (CWE-1284, CWE-770, CWE-248…).
- Validación: **allowlist**, **canonicalizar y después validar**,
  `re.fullmatch` (no `^…$`), `[0-9]` (no `\d`), sin delimitadores ni
  caracteres de control en los campos de texto.
- Recursos: límites de **intentos** y de **tiempo**, medidos con
  `time.monotonic()`.
- Excepciones: `EOFError` y `KeyboardInterrupt` (hereda de `BaseException`)
  se capturan en `main` con códigos de salida documentados (2, 3, 130).
- Las **pruebas negativas** convierten cada hallazgo en una prueba
  permanente; los mutantes demuestran que detectan el fallo. **Bandit** ayuda,
  pero tiene falsos positivos (B322) y falsos negativos (B105 en Python 3.8+
  con la versión 1.6.2).

### Errores habituales

| Error | Corrección |
|:--|:--|
| «La herramienta no avisa, luego es seguro» | La ausencia de avisos no prueba nada: SAST, pruebas y revisión se complementan |
| Copiar a un informe lo que dice una IA | Reproducir cada afirmación; lo no reproducido es una hipótesis |
| Clasificar el impacto («DoS», CWE-400) | Clasificar la causa (sin límites, CWE-770) |
| Usar CWE-20 por defecto | Bajar al hijo concreto que describe la validación que falta |
| `except Exception` para Ctrl+C | `KeyboardInterrupt` no es `Exception`: capturarla explícitamente |
| Límites de tiempo con `time.time()` | `time.monotonic()` |
| `assertRaises(Exception)` en una prueba negativa | La excepción concreta del contrato |
| Silenciar un aviso con `# nosec` sin explicarlo | Comprobarlo y dejar escrito por qué es un falso positivo |

### Glosario

Las definiciones están en la [biblioteca de conceptos](#/biblioteca):

[SSDLC](#/biblioteca/conceptos/ssdlc) · [Shift left](#/biblioteca/conceptos/shift-left) · [DevSecOps](#/biblioteca/conceptos/devsecops) · [SAST](#/biblioteca/conceptos/sast) · [DAST](#/biblioteca/conceptos/dast) · [IAST](#/biblioteca/conceptos/iast) · [Falso positivo](#/biblioteca/conceptos/falso-positivo) · [CWE](#/biblioteca/conceptos/cwe) · [Validación de entrada](#/biblioteca/conceptos/validacion-entrada) · [Lista de denegados](#/biblioteca/conceptos/lista-denegados) · [Inyección de delimitadores](#/biblioteca/conceptos/inyeccion-delimitadores) · [Asignación de recursos sin límites](#/biblioteca/conceptos/asignacion-sin-limites) · [Reloj monotónico](#/biblioteca/conceptos/reloj-monotonico) · [Excepción no capturada](#/biblioteca/conceptos/excepcion-no-capturada) · [Pruebas negativas](#/biblioteca/conceptos/pruebas-negativas) · [Purple Team](#/biblioteca/conceptos/purple-team)

### Referencias técnicas

| Recurso | Organismo o proyecto | Para qué sirve |
|:--|:--|:--|
| [CWE List](https://cwe.mitre.org/) | MITRE | Fichas de cada debilidad: nivel, uso para clasificar, relaciones, ejemplos y mitigaciones |
| [CWE Root Cause Mapping Guidance](https://cwe.mitre.org/documents/cwe_usage/guidance.html) | MITRE | Reglas oficiales para asignar un CWE a una vulnerabilidad |
| [Secure Software Development Framework (SP 800-218)](https://csrc.nist.gov/pubs/sp/800/218/final) | NIST | Prácticas de desarrollo seguro agrupadas en PO, PS, PW y RV (recomendación) |
| [Input Validation Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html) | OWASP | Allowlists, canonicalización y validación sintáctica y semántica (buena práctica) |
| [Bandit](https://bandit.readthedocs.io/) | PyCQA | Uso, comprobaciones (`B…`), severidad, confianza y `# nosec` |
| [`re`: expresiones regulares](https://docs.python.org/3/library/re.html) | Python Software Foundation | Semántica de `$`, `fullmatch`, `\d` y la opción `re.ASCII` |
| [`time`: relojes](https://docs.python.org/3/library/time.html) | Python Software Foundation | Diferencias entre `time()`, `monotonic()` y `perf_counter()` |
| [Excepciones integradas](https://docs.python.org/3/library/exceptions.html) | Python Software Foundation | Jerarquía de `BaseException`, `KeyboardInterrupt` y `EOFError` |

### Relación con otros temas

- Siguiente paso, publicar lo corregido: [Git seguro y publicación de versiones](#/asignaturas/secure-deployment/temas/git-secure-release).
- Pruebas unitarias y mutantes: [programación y pruebas](#/asignaturas/secure-deployment/temas/programacion-pruebas).
- CVE, CWE, CVSS y su priorización: [gestión de vulnerabilidades](#/asignaturas/foundations/temas/vulnerability-management).
- Validación en aplicaciones web: [vulnerabilidades web](#/asignaturas/secure-deployment/temas/vulnerabilidades-web).
