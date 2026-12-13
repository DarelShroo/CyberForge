## Almacenamiento seguro de contraseñas

La primera regla no es técnica: **no guardes lo que no necesitas**. Cada dato
sensible almacenado es un riesgo y una obligación (RGPD). Cuando una
aplicación debe autenticar con contraseña, no necesita **conocerla**: le
basta con poder **comprobarla**.

### Cifrar, «hashear» y derivar

| | Cifrado | Hash criptográfico | Función de derivación de claves (KDF) para contraseñas |
|:--|:--|:--|:--|
| ¿Reversible? | Sí, con la clave | No | No |
| Ejemplos | AES (simétrico), RSA (asimétrico) | SHA-256, SHA-3 | **Argon2id**, **scrypt**, **bcrypt**, **PBKDF2** |
| Velocidad | Rápido | **Muy rápido** (miles de millones por segundo en una GPU) | **Lenta a propósito** y configurable (coste, memoria) |
| ¿Sirve para contraseñas? | No: quien tenga la clave las lee todas | **No**: demasiado rápido frente a diccionarios y fuerza bruta | **Sí** |
| Dónde se usa | Datos que hay que recuperar (un IBAN) | Integridad, firmas, huellas | Guardar contraseñas |

> **Correcciones al material.** El material propone SHA-1, SHA-2 o SHA-3 con
> sal para las contraseñas y dice que el cifrado asimétrico es «el más
> seguro». Hay que matizarlo:
>
> - Un hash rápido (de la familia SHA) con sal **no es suficiente** para
>   contraseñas: la sal impide las tablas precalculadas, pero no ralentiza la
>   fuerza bruta. OWASP (*Password Storage Cheat Sheet*) recomienda
>   **Argon2id**; si no está disponible, **scrypt**, **bcrypt** o
>   **PBKDF2-HMAC-SHA-256** con un número alto de iteraciones (600 000 en
>   2023).
> - **MD5 y SHA-1** están rotos frente a colisiones y no deben usarse en
>   seguridad; el problema de las contraseñas, además, es la velocidad.
> - El cifrado asimétrico no es «más seguro» que el simétrico: resuelve otro
>   problema (no compartir la clave) y es más lento. Para contraseñas, ninguno
>   de los dos es la herramienta adecuada.

### La sal y el coste

- **Sal** (*salt*): valor aleatorio y **único por contraseña** (16 bytes o
  más) que se guarda junto al resultado. Dos usuarios con la misma
  contraseña tienen hashes distintos y las tablas arcoíris no sirven.
- **Coste**: iteraciones, memoria o paralelismo de la KDF. Se ajusta para
  que una verificación tarde decenas o cientos de milisegundos en el
  servidor: imperceptible para el usuario y carísimo para quien prueba miles
  de millones de contraseñas.
- **Pimienta** (*pepper*, opcional): un secreto común guardado **fuera** de
  la base de datos (en un gestor de secretos). Si solo se roba la base de
  datos, los hashes no se pueden atacar.

### Formato autodescriptivo

Se guarda todo lo necesario para verificar, incluido el algoritmo y sus
parámetros, para poder subir el coste o cambiar de algoritmo más adelante:

```text
scrypt$16384$8$1$<sal en hex>$<resultado en hex>
$2b$12$<sal y resultado de bcrypt>
$argon2id$v=19$m=19456,t=2,p=1$<sal>$<resultado>
```

### Ejemplo con la biblioteca estándar de Python

```python
import hashlib, hmac, secrets

N, R, P = 2**14, 8, 1

def hash_password(password: str) -> str:
    sal = secrets.token_bytes(16)
    dk = hashlib.scrypt(password.encode(), salt=sal, n=N, r=R, p=P, dklen=32)
    return f"scrypt${N}${R}${P}${sal.hex()}${dk.hex()}"

def verificar_password(password: str, guardado: str) -> bool:
    alg, n, r, p, sal, dk = guardado.split("$")
    calc = hashlib.scrypt(password.encode(), salt=bytes.fromhex(sal),
                          n=int(n), r=int(r), p=int(p), dklen=len(dk) // 2)
    return hmac.compare_digest(calc.hex(), dk)   # comparación en tiempo constante
```

Los parámetros del ejemplo (N = 2¹⁴, unos 16 MB por cálculo) caben en la
máquina de laboratorio. Para producción, OWASP recomienda como mínimo
**N = 2¹⁷, r = 8, p = 1** (unos 128 MB), lo que obliga a subir el límite de
memoria (`maxmem`) de `hashlib.scrypt`.

### Migrar hashes antiguos sin conocer las contraseñas

La aplicación de Julián hereda contraseñas en **MD5 sin sal**. No se pueden
convertir directamente (no se conocen las contraseñas). Las dos estrategias
habituales:

1. **Actualizar al iniciar sesión**: si el hash guardado es del formato
   antiguo y la contraseña es correcta, se calcula el nuevo y se sustituye.
   Las cuentas inactivas conservan el antiguo hasta que se fuerza un cambio
   de contraseña.
2. **Envolver** (*wrapping*): guardar ya `scrypt(md5(contraseña))` para
   todas las cuentas, y al iniciar sesión, pasar a `scrypt(contraseña)`.
   Protege también las cuentas inactivas desde el primer día.

### Protocolos que ya lo resuelven

Muchos protocolos llevan su criptografía: **TLS** (OpenSSL, la biblioteca que
usa la mayoría de servidores) cifra y protege la integridad del canal;
Kerberos, SSH o los JWT firmados usan sus propios mecanismos. Lo correcto es
usar estas implementaciones probadas, no programar algoritmos propios.

### Errores habituales

- Contraseñas en claro, cifradas de forma reversible o con MD5/SHA-1/SHA-256
  sin más.
- Una sal fija para todos los usuarios, o la propia contraseña como sal.
- Comparar hashes con `==` en lugar de una comparación en tiempo constante.
- Registrar contraseñas en los registros de la aplicación o en mensajes de
  error.
- Limitar la longitud máxima a 8-16 caracteres o prohibir caracteres
  especiales: dificulta las frases de contraseña.
