## Taller aceleraCOIN

El taller convierte la clase en una pequeña red de minería. La «cadena»
vive en una hoja de cálculo compartida de **EtherCalc**: cada fila es un
bloque, y una columna construye automáticamente la base de la cadena
(`NUM_BLOQUE|HASH_ANTERIOR|TRANSACCIONES`) a partir de los datos de la fila
y del hash de la fila anterior. Cada alumno añade `|NOMBRE|DIRECCION|NONCE`
y busca un nonce válido.

### Fase 1: dirección pública, génesis y minado manual

1. **Dirección pública.** Cada participante genera una dirección con un
   generador de carteras como `bitaddress.org` y apunta **solo la
   pública**. Es la que identifica al minero en el campo `DIRECCION`.
2. **Verificar el génesis.** Antes de minar, se comprueba que el hash del
   bloque 0 de la hoja es correcto, con la demostración interactiva de
   `andersbrownworth.com/blockchain/hash` o con `printf '%s' … | sha256sum`.
3. **Carrera de minado manual.** Con la base del bloque en curso, se prueban
   nonces a mano en la demostración web hasta que el hash empieza por la
   dificultad que marque el docente. El primero que lo consigue sella el
   bloque en EtherCalc; los demás anotan igualmente **su propio** nonce
   válido, que es distinto porque sus datos son distintos.

:::precision La clave privada no se comparte nunca
Una cartera tiene dos partes: la **dirección pública**, que se puede
publicar para recibir pagos, y la **clave privada**, que permite gastar.
En el taller solo se usa la pública. Generar claves en una página web solo
es aceptable para un ejercicio sin fondos reales: una cartera de verdad se
genera en un dispositivo propio y de confianza (o una cartera hardware), y
la clave privada nunca se escribe en una hoja compartida, un chat ni una
captura de pantalla.
:::

### Fase 2: auditoría de inmutabilidad

1. Se elige un bloque ya sellado y se cambia **un carácter** de una
   transacción (por ejemplo, un importe).
2. Se recalcula su hash con el **mismo** nonce y se compara con el original.
3. Se comprueba el bloque siguiente: su `HASH_ANTERIOR` ya no coincide.
4. Se explica por escrito por qué el cambio se detecta y qué tendría que
   hacer un atacante para ocultarlo (véase la
   [sección anterior](#/asignaturas/foundations/temas/proof-of-work)).

### Fase 3: minado automatizado en Python

El minado manual deja claro que el problema solo se resuelve probando.
Automatizarlo permite subir la dificultad a `000` y `0000`. Este es un
minero completo, solo con la biblioteca estándar:

```python
#!/usr/bin/env python3
"""Minero didáctico de aceleraCOIN: busca el primer nonce cuyo SHA-256
empieza por la dificultad indicada."""
import argparse
import hashlib
import itertools
import time


def sha256(texto: str) -> str:
    return hashlib.sha256(texto.encode("utf-8")).hexdigest()


def cadena(bloque, anterior, transacciones, nombre, direccion, nonce) -> str:
    return f"{bloque}|{anterior}|{transacciones}|{nombre}|{direccion}|{nonce}"


def minar(bloque, anterior, transacciones, nombre, direccion, dificultad):
    if not dificultad or set(dificultad) != {"0"}:
        raise ValueError("la dificultad debe ser una serie de ceros, p. ej. 000")
    for nonce in itertools.count():
        c = cadena(bloque, anterior, transacciones, nombre, direccion, nonce)
        h = sha256(c)
        if h.startswith(dificultad):  # los ceros van al PRINCIPIO
            return nonce, c, h


def main():
    p = argparse.ArgumentParser(description="Minero didáctico de aceleraCOIN")
    p.add_argument("bloque")
    p.add_argument("anterior", help="hash del bloque anterior (64 hex)")
    p.add_argument("transacciones")
    p.add_argument("nombre")
    p.add_argument("direccion", help="dirección PÚBLICA")
    p.add_argument("-d", "--dificultad", default="000")
    a = p.parse_args()

    inicio = time.perf_counter()
    try:
        nonce, c, h = minar(a.bloque, a.anterior, a.transacciones,
                            a.nombre, a.direccion, a.dificultad)
    except ValueError as e:
        p.error(str(e))
    t = time.perf_counter() - inicio
    print(f"Nonce:    {nonce}")
    print(f"Intentos: {nonce + 1}")
    print(f"Cadena:   {c}")
    print(f"Hash:     {h}")
    print(f"Tiempo:   {t:.4f} s")


if __name__ == "__main__":
    main()
```

```text
$ python3 minero.py 3 000997260563f2914ae6ec11a9786bf7560f6f9fa47c5663593725dbf95d2138 \
    'David->Ana:1;Elena->Bruno:3;' Carla ACLC-DEMO-CARLA -d 000
Nonce:    15555
Intentos: 15556
Cadena:   3|000997260563f2914ae6ec11a9786bf7560f6f9fa47c5663593725dbf95d2138|David->Ana:1;Elena->Bruno:3;|Carla|ACLC-DEMO-CARLA|15555
Hash:     0004a5f290f1615860d909642c4209c13709b7bdaed080f33a822f4aab7e05c0
Tiempo:   0.0077 s
```

Decisiones del script que conviene entender:

- Empieza en el nonce `0` y sube de uno en uno, así que el resultado es el
  **primer** nonce válido e **intentos = nonce + 1**.
- No tiene límite de nonce: con `0000` el nonce puede superar ampliamente
  9.999 (aquí, 115.253). Un límite fijo haría que el minero «no encontrara»
  nada sin que exista ningún error.
- Comprueba la dificultad con `startswith`: los ceros al **principio**.
- Rechaza dificultades que no sean solo ceros, con un mensaje claro y
  código de salida distinto de 0.
- Las transacciones van entre **comillas simples**: `>` y `;` tienen
  significado especial en la shell.

:::laboratorio Comprobar el propio minero
Antes de fiarse del resultado, se verifica con una herramienta
independiente. Si `printf '%s' '<cadena>' | sha256sum` da el mismo hash
que el script y empieza por la dificultad, el bloque es válido. Probar
además con un vector conocido (el SHA-256 de `abc` es
`ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad`)
descarta errores de codificación.
:::

### Qué se entrega

| Fase | Evidencia |
|:--|:--|
| 1 | Dirección pública (nunca la privada), hash del génesis verificado, cadena completa hasheada, nonce y hash resultante |
| 2 | Carácter cambiado, hash original frente a alterado y explicación del efecto en el bloque siguiente |
| 3 | Script `.py`, dificultad, nonce, intentos, tiempo y hash para `000` y `0000` |
| Reflexión | Comparación entre 16^n y los intentos reales, efecto de la potencia de cálculo y diferencias con la prueba de trabajo real |
| Uso de IA | Si se ha usado asistencia de IA: qué herramienta, para qué y cómo se ha verificado el resultado |

### Guía para la reflexión

Una buena reflexión responde, con los datos propios:

1. ¿Cuántos intentos se esperaban (16³ y 16⁴) y cuántos hicieron falta? ¿Por
   qué no coinciden?
2. ¿Cuántos hashes por segundo calcula tu equipo? ¿Cuánto tardaría con
   `000000` (16⁶ ≈ 16,8 millones de intentos)?
3. ¿Qué cambia si duplicas la potencia? ¿Y si añades un cero?
4. ¿Qué diferencia hay entre este ejercicio y Bitcoin: dificultad,
   reajuste, hardware y tiempo por bloque?
5. ¿Por qué verificar un bloque es tan barato y minarlo tan caro?
