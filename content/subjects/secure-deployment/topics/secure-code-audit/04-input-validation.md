## Validación de entradas en Python

Toda entrada que cruza un límite de confianza (argumentos, teclado,
ficheros, red, variables de entorno) se trata como hostil hasta que se
valida. La validación se hace **en el límite**, una vez y bien, antes de que
el dato llegue a la lógica. La base general está en
[entrada basada en formularios](#/asignaturas/secure-deployment/temas/vulnerabilidades-web);
aquí se aplica a una interfaz de línea de órdenes.

### Allowlist frente a denylist

| | **Allowlist** (lista de permitidos) | **Denylist** (lista de denegados) |
|:--|:--|:--|
| Regla | Solo pasa lo que encaja con un patrón conocido | Pasa todo salvo lo que está en la lista |
| Ante lo imprevisto | Lo rechaza | Lo acepta |
| Ejemplo para el prefijo | `[0-9a-f]{3,5}` | «que no sea vacío ni tenga espacios» |
| Mantenimiento | Estable | Crece con cada ataque nuevo |

Para el prefijo, el bloque o el hash, el formato es conocido y cerrado: se usa
una allowlist. Para campos de texto libre (nombre, transacciones) no se puede
enumerar lo válido; se combina una allowlist de lo estructural (longitud, no
vacío) con la prohibición explícita de lo que rompe el formato de salida:
el **delimitador** `|` y los **caracteres de control** (`\r`, `\n`, `\0`…).

### Inyección de delimitadores

El minero construye cada bloque como
`NUM_BLOQUE|HASH_ANTERIOR|TRANSACCIONES|NOMBRE|DIRECCION|NONCE`. Si el nombre
contiene `|`, la cadena tiene siete campos en lugar de seis y deja de ser
**inequívoca**:

```text
nombre="Ana|X", dirección="Y"   →  4|…|tx|Ana|X|Y|3291
nombre="Ana",   dirección="X|Y" →  4|…|tx|Ana|X|Y|3291
```

Dos bloques distintos producen la misma cadena y el mismo hash: quien lea la
cadena no puede saber quién minó el bloque. Con `\n`, un bloque ocupa dos
líneas en un fichero que guarda un bloque por línea, y quien lo procese leerá
un bloque falso. Es la misma familia que la inyección SQL o de órdenes: un
dato que el siguiente componente interpreta como estructura. Las
alternativas son **rechazar** el delimitador (lo más sencillo aquí),
**escaparlo** de forma reversible o usar un formato con longitudes o
estructura explícitas (JSON, campos con prefijo de longitud).

### Canonicalizar y después validar

Si un dato admite varias formas equivalentes, primero se lleva a la forma
**canónica** y después se valida, porque validar una forma y usar otra abre
huecos. En el minero, `26A` y `26a` piden lo mismo, pero el hash está en
minúsculas: sin normalizar, `26A` nunca coincide y el bucle no termina.

```python
def normalizar_prefijo(valor):
    v = valor.lower()                       # 1. forma canónica
    if not re.fullmatch(r"[0-9a-f]{3,5}", v):   # 2. allowlist sobre la forma canónica
        raise EntradaInvalida("prefijo: de 3 a 5 caracteres hexadecimales")
    return v                                # 3. se usa la forma validada
```

Normalizar no es «arreglar» cualquier cosa: `strip()` sobre un prefijo
`" 000"` lo convertiría en válido sin que el usuario lo sepa. Decide qué
equivalencias son legítimas (mayúsculas sí, espacios no) y rechaza el resto.

### Expresiones regulares sin trampas

| Trampa | Qué pasa en Python | Cómo evitarla |
|:--|:--|:--|
| `re.match(r"^[0-9a-f]{3}$", "000\n")` | **Coincide**: `$` admite un salto de línea al final | `re.fullmatch(...)` o `\A…\Z` |
| `re.match(r"[0-9a-f]{3}", "000abc")` | Coincide: `match` solo ancla el principio | `re.fullmatch` |
| `re.fullmatch(r"\d{1,9}", "٣")` | Coincide: en patrones de texto, `\d` acepta cualquier dígito Unicode (aquí, el 3 arábigo-índico) | `[0-9]` o la opción `re.ASCII` |
| `"²".isdigit()` | `True`, pero `int("²")` falla; `int("٣")` devuelve 3 | Validar con `[0-9]` antes de convertir |
| `(a+)+$` sobre `"aaaa…!"` | Retroceso exponencial: un solo dato bloquea la CPU (*ReDoS*, CWE-1333) | Patrones sin cuantificadores anidados y longitud limitada antes de aplicar la expresión |

### Validar también dentro

La validación va en el límite (`main`), pero si `minar()` es una función
pública que otros importan, también es un límite: la especificación 1.0.0 la
hace validar sus propios argumentos. Es **defensa en profundidad**: si mañana
otro programa llama a `minar()` sin pasar por `main`, sigue protegido.

### Errores habituales

| Error | Corrección |
|:--|:--|
| Validar con una denylist de «caracteres raros» | Allowlist del formato; para texto libre, prohibir lo que rompe la estructura |
| `re.match` con `^…$` | `re.fullmatch` |
| Usar `\d` para números | `[0-9]` |
| Validar el dato original y usar el normalizado (o al revés) | Normalizar, validar y usar el mismo valor |
| Confiar en que `argparse` valida | `argparse` convierte tipos; las reglas de negocio son tuyas |
