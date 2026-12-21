## Recursos, tiempo y excepciones

### Límites de recursos

Un programa que trabaja en función de lo que le piden necesita un **techo**.
El minero hace tantos intentos como haga falta: con el prefijo `000` son unos
4.096 de media, con `0000` unos 65.536, y cada cifra más multiplica el
trabajo por 16. Sin límite, un prefijo imposible (65 ceros, `xyz`) o
desmesurado (`00000000`) deja el proceso consumiendo CPU indefinidamente:
para quien comparte la máquina, es una denegación de servicio.

Los límites se fijan en dos dimensiones y se exponen como opciones con
valores por defecto razonables:

| Límite | Protege de | En la especificación 1.0.0 |
|:--|:--|:--|
| Número de intentos | Trabajo desmesurado aunque la CPU sea rápida | `max_intentos` (5.000.000) → `LimiteAlcanzado` |
| Tiempo | Máquinas lentas o cargadas | `timeout` (120 s) → `LimiteAlcanzado` |

Validar la entrada (prefijo de 3 a 5 cifras) y limitar los recursos son
controles **distintos**: el primero rechaza lo absurdo; el segundo acota lo
legítimo pero caro.

:::ampliacion Límites desde fuera del programa
El sistema operativo también puede poner techos: `timeout 60 python3
minero.py …`, `ulimit -t` (segundos de CPU), los cgroups de systemd
(`CPUQuota=`, `MemoryMax=`) o los límites del contenedor. Son útiles, pero
el programa no sabe que lo han cortado ni puede explicar por qué: los límites
propios dan un error claro y un código de salida.
:::

### Medir el tiempo: reloj monotónico

| Función | Reloj | ¿Puede saltar? | Para qué sirve |
|:--|:--|:--|:--|
| `time.time()` | Reloj de pared (`CLOCK_REALTIME` en Linux) | **Sí**: lo ajustan NTP o un cambio manual de la hora | Fechas y marcas de tiempo |
| `time.monotonic()` | Monotónico (`CLOCK_MONOTONIC`) | No: nunca retrocede ni se ajusta | **Intervalos**, límites de tiempo, reintentos |
| `time.perf_counter()` | Monotónico de máxima resolución | No | Medir rendimiento |

Si el límite se calcula con `time.time()` y alguien atrasa el reloj una hora
mientras se mina, el límite se alarga una hora; si lo adelanta, se corta antes
de tiempo. El valor de `time.monotonic()` no significa nada por sí solo: solo
la **diferencia** entre dos lecturas.

```python
limite = time.monotonic() + timeout
for nonce in range(max_intentos):
    if nonce % 4096 == 0 and time.monotonic() >= limite:   # leer el reloj cuesta: cada 4096
        raise LimiteAlcanzado(f"tiempo agotado tras {nonce} intentos")
    ...
raise LimiteAlcanzado(f"sin solución en {max_intentos} intentos")
```

### Excepciones: qué capturar y dónde

```text
BaseException
 ├── KeyboardInterrupt      ← Ctrl+C (SIGINT)
 ├── SystemExit             ← sys.exit()
 └── Exception
      ├── ValueError
      │    └── EntradaInvalida (propia)
      ├── RuntimeError
      │    └── LimiteAlcanzado (propia)
      └── EOFError          ← input() cuando la entrada se cierra
```

- `input()` lanza **`EOFError`** si la entrada estándar se cierra (Ctrl+D,
  `< /dev/null`, un *pipe* que termina). En un script automatizado es lo
  normal, no un caso raro.
- Ctrl+C lanza **`KeyboardInterrupt`**, que hereda de `BaseException`, **no**
  de `Exception`: un `except Exception` no la captura. Sin capturar, Python
  muestra la traza y termina por la propia señal (el shell ve el código
  130).
- Las excepciones **propias** con jerarquía (`EntradaInvalida(ValueError)`)
  permiten que quien llama distinga «dato malo» de «límite» de «fallo
  inesperado».

Se capturan **en el borde** (`main`), donde se sabe qué decir al usuario y
qué código devolver; las funciones internas lanzan y no imprimen.

```python
def main(argv=None):
    args = parser.parse_args(argv)
    try:
        ...
    except EOFError:
        print("error: entrada incompleta", file=sys.stderr); return 2
    except EntradaInvalida as e:
        print(f"error: {e}", file=sys.stderr); return 2
    except LimiteAlcanzado as e:
        print(f"límite alcanzado: {e}", file=sys.stderr); return 3
    except KeyboardInterrupt:
        print("\ninterrumpido por el usuario", file=sys.stderr); return 130
    ...
    return 0

if __name__ == "__main__":
    sys.exit(main())
```

:::precision Por qué no un `except:` general
`except:` o `except BaseException:` sin volver a lanzar se tragan también
`SystemExit` y los errores de programación (un `NameError`), y el programa
sigue en un estado desconocido. Captura lo que sabes tratar; lo que no, que
falle. Si quieres evitar que el usuario vea trazas de errores inesperados,
regístralas en un fichero de registro y muestra un mensaje genérico, pero no
las ocultes.
:::

### Códigos de salida

| Código | Convención | En el minero |
|:--|:--|:--|
| 0 | Éxito | Bloque minado |
| 1 | Error genérico | (lo que deja Python ante una excepción no capturada) |
| 2 | Uso incorrecto (lo usan `argparse` y muchas herramientas) | Entrada inválida o incompleta |
| 3 | Propio del programa (documentado) | Límite alcanzado |
| 128 + N | Terminado por la señal N | 130 = 128 + 2 (SIGINT, Ctrl+C) |

Un código de salida correcto permite que otro programa (la CI, un script)
sepa qué ha pasado sin leer el texto. Una traza de Python, además de fea,
puede revelar rutas y detalles internos (CWE-209 si contiene información
sensible).
