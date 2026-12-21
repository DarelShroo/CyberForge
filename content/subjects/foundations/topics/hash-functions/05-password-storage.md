## Contraseñas: sal, pepper y funciones de derivación

Un servidor nunca debe guardar las contraseñas en claro ni cifradas (quien
robe la clave las descifra todas). Guarda una **huella** y, al iniciar
sesión, calcula la huella de lo que escribe el usuario y la compara. Pero un
hash rápido como SHA-256 **no basta**.

### Los ataques

| Ataque | Cómo funciona | Contra qué es eficaz |
|:--|:--|:--|
| **Fuerza bruta** y **diccionario** | Probar contraseñas candidatas (todas las combinaciones o listas de contraseñas filtradas), calcular su hash y compararlo con el robado | Hashes rápidos: una GPU calcula **miles de millones** de SHA-256 por segundo |
| **Tablas precalculadas** (*rainbow tables*) | Calcular de antemano los hashes de millones de contraseñas y buscar el robado en la tabla | Hashes **sin sal**: se calculan una vez y sirven para todas las víctimas |
| **Ataque por coincidencias** | Si dos usuarios tienen el mismo hash, tienen la misma contraseña: romper una rompe las dos | Hashes sin sal |

```text
SHA-256("Verano2026") = 65d97116b8c41b3c469acc122a6301458d02bde5b00943bba8144762e0c55ff6
```

Cualquiera que tenga esa huella y una lista de contraseñas habituales la
encuentra en segundos.

### Sal (salt)

La **sal** es un valor **aleatorio y distinto para cada usuario** que se
combina con la contraseña antes de calcular la huella. **No es secreta**: se
guarda junto al hash.

| Usuario | Contraseña | Sal | Huella SHA-256(sal + contraseña) |
|:--|:--|:--|:--|
| ana | Verano2026 | `k3P9xQ` | `aeeda3d4be3c8d9c…6a8d5426e83df3` |
| luis | Verano2026 | `Zt71Lm` | `588b305d015b7e98…7c583eb671b665` |

Misma contraseña, huellas distintas. La sal:

- inutiliza las **tablas precalculadas** (habría que hacer una por cada sal);
- oculta que dos usuarios comparten contraseña;
- obliga a atacar **cada cuenta por separado**.

**No** frena la fuerza bruta contra una cuenta concreta: con un hash rápido,
probar contraseñas sigue siendo rapidísimo. Para eso hace falta además una
función lenta.

### Pepper

El ***pepper*** es un valor secreto **común** para todas las contraseñas que
**no** se guarda en la base de datos, sino aparte (en la configuración del
servidor, un gestor de secretos o un módulo de seguridad hardware, HSM). Se
suele aplicar como HMAC sobre la contraseña antes de la función de
derivación. Si roban solo la base de datos, sin el *pepper* no pueden ni
empezar a probar contraseñas.

| | Sal | *Pepper* |
|:--|:--|:--|
| ¿Uno por usuario? | Sí | No, uno para toda la aplicación |
| ¿Secreto? | No | **Sí** |
| ¿Dónde se guarda? | Junto al hash | **Fuera** de la base de datos |
| Protege frente a | Tablas precalculadas y coincidencias | Robo **solo** de la base de datos |

### Hash rápido frente a KDF

Una **función de derivación de claves** (KDF) para contraseñas es una
función **deliberadamente lenta y costosa**: tarda, por ejemplo, 0,3
segundos en calcularse. Para el usuario que inicia sesión es imperceptible;
para un atacante que quiere probar mil millones de contraseñas, convierte
segundos en siglos.

| Función | Tipo | Comentario |
|:--|:--|:--|
| SHA-256, MD5 | Hash **rápido** | **No** se usan solos para contraseñas |
| **Argon2id** | KDF que consume **memoria** y tiempo | Ganadora de la *Password Hashing Competition* (2015), RFC 9106; **primera opción** recomendada por OWASP |
| **scrypt** | KDF que consume memoria | Buena alternativa |
| **bcrypt** | KDF que consume tiempo | Muy extendida; solo usa los **72 primeros bytes** de la contraseña |
| PBKDF2 | KDF iterativa | Aceptada en entornos que exigen algoritmos certificados (FIPS); necesita cientos de miles de iteraciones |

Consumir **memoria** es la clave de Argon2id y scrypt: las GPU y los
circuitos específicos tienen muchos núcleos pero poca memoria por núcleo,
así que no pueden paralelizar el ataque con tanta eficacia.

### Parámetros de Argon2id y formato PHC

Argon2id se ajusta con tres parámetros:

| Parámetro | Letra | Qué controla | En el ejemplo |
|:--|:--|:--|:--|
| Memoria | `m` | KiB de memoria que usa cada cálculo | 65536 KiB = **64 MiB** |
| Tiempo | `t` | Número de pasadas sobre esa memoria | **3** |
| Paralelismo | `p` | Hilos que se usan | **4** |

El resultado se guarda en una sola cadena con el **formato PHC**, que lleva
todo lo necesario para verificar después:

```text
$argon2id$v=19$m=65536,t=3,p=4$<salt_aleatorio_base64>$<hash_resultante_base64>
   │       │          │                 │                     │
 algoritmo versión  parámetros        sal                   huella
```

Como los parámetros viajan con cada huella, se pueden **endurecer** con el
tiempo: las cuentas nuevas usan los nuevos y las antiguas se recalculan
cuando el usuario vuelve a iniciar sesión.

:::laboratorio Argon2id en la terminal
Con el paquete `argon2` (Debian/Ubuntu: `sudo apt install argon2`):

```bash
# La sal es el primer argumento; -k fija la memoria en KiB; -e muestra el formato PHC
echo -n "Verano2026" | argon2 "$(openssl rand -base64 12)" -id -t 3 -k 65536 -p 4 -e
```

Con una sal fija se ve el formato completo (ejemplo verificado):

```text
$ echo -n "Verano2026" | argon2 k3P9xQ2mL8vR -id -t 3 -k 65536 -p 4 -e
$argon2id$v=19$m=65536,t=3,p=4$azNQOXhRMm1MOHZS$/OmL5JDZxHlmRu/34v6tKL1DJbIgl7nlI+ayC874TNg
```

`azNQOXhRMm1MOHZS` es la sal `k3P9xQ2mL8vR` en Base64. Sin `-e`, la orden
muestra también el tiempo empleado: ajusta `t` y `m` hasta que tarde lo que
tu servidor pueda permitirse por inicio de sesión.

Ejecuta la primera orden dos veces: con sales distintas, la huella cambia aunque la
contraseña sea la misma. Esta orden es didáctica: en una aplicación, la
contraseña nunca se pasa por la línea de órdenes (queda en el historial y es
visible en la lista de procesos); se usa la biblioteca del lenguaje.
:::

:::avanzado Comparación en tiempo constante
Al verificar, la huella calculada se compara con la guardada. Una
comparación normal (`==`) se detiene en el **primer byte distinto**, y medir
cuánto tarda en responder el servidor puede revelar cuántos bytes coinciden
(ataque de canal lateral por tiempo). Se usa una comparación en **tiempo
constante**, que recorre siempre todos los bytes:

```python
import hashlib, hmac

sal = b"k3P9xQ2mL8vR"   # en la práctica: os.urandom(16), distinta para cada usuario
guardada = hashlib.scrypt(b"Verano2026", salt=sal, n=2**14, r=8, p=1, dklen=32)

intento = hashlib.scrypt(b"Verano2026", salt=sal, n=2**14, r=8, p=1, dklen=32)
print(hmac.compare_digest(guardada, intento))   # True, en tiempo constante
```

Las bibliotecas de Argon2 (por ejemplo, `argon2-cffi` en Python) ya
incluyen la comparación segura en su función `verify`.
:::
