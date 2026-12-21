## Codificación, hash y cifrado

Las tres transforman datos en algo que «no se lee», y por eso se confunden.
Pero responden a necesidades distintas:

| | **Codificación** | **Hash** | **Cifrado** |
|:--|:--|:--|:--|
| Para qué sirve | **Representar** datos en otro formato para transmitirlos o almacenarlos | Obtener una **huella** de longitud fija que identifica el contenido | **Ocultar** el contenido a quien no tenga la clave |
| ¿Usa clave? | No | No | **Sí** |
| ¿Es reversible? | **Sí, por cualquiera** | **No** | Sí, **solo con la clave** |
| Protege… | Nada: no es seguridad | La **integridad** (detecta cambios) | La **confidencialidad** |
| Ejemplos | Base64, hexadecimal, codificación URL | SHA-256, SHA-3, MD5 (obsoleto) | AES-256-GCM, ChaCha20, RSA |

<figure class="diagram"><svg viewBox="0 0 640 230" role="img" aria-labelledby="ehc-t ehc-d"><title id="ehc-t">Codificar, calcular un hash y cifrar</title><desc id="ehc-d">Tres filas. Codificar: texto a Base64 y vuelta sin clave. Hash: texto a huella fija, sin vuelta. Cifrar: texto más clave a cifrado, y con la clave se recupera.</desc><text x="10" y="40" class="t-title">Codificar</text><rect class="box" x="120" y="18" width="150" height="36" rx="6"/><text x="195" y="41" text-anchor="middle" class="t-mono">Ciberseguridad</text><line class="line" x1="270" y1="36" x2="360" y2="36"/><text x="315" y="28" text-anchor="middle" class="t-small">Base64</text><rect class="box-info" x="360" y="18" width="270" height="36" rx="6"/><text x="495" y="41" text-anchor="middle" class="t-mono">Q2liZXJzZWd1cmlkYWQ=</text><text x="315" y="68" text-anchor="middle" class="t-muted">reversible por cualquiera</text><text x="10" y="115" class="t-title">Hash</text><rect class="box" x="120" y="93" width="150" height="36" rx="6"/><text x="195" y="116" text-anchor="middle" class="t-mono">Ciberseguridad</text><line class="line-accent" x1="270" y1="111" x2="360" y2="111"/><text x="315" y="103" text-anchor="middle" class="t-small">SHA-256</text><rect class="box-accent" x="360" y="93" width="270" height="36" rx="6"/><text x="495" y="116" text-anchor="middle" class="t-mono">7dc44520…0504a2e9d</text><text x="315" y="143" text-anchor="middle" class="t-muted">sin vuelta atrás</text><text x="10" y="190" class="t-title">Cifrar</text><rect class="box" x="120" y="168" width="150" height="36" rx="6"/><text x="195" y="191" text-anchor="middle" class="t-mono">Ciberseguridad</text><line class="line-danger" x1="270" y1="186" x2="360" y2="186"/><text x="315" y="178" text-anchor="middle" class="t-small">AES + clave</text><rect class="box-warn" x="360" y="168" width="270" height="36" rx="6"/><text x="495" y="191" text-anchor="middle" class="t-mono">k8Jz…(ilegible)</text><text x="315" y="218" text-anchor="middle" class="t-muted">reversible solo con la clave</text></svg><figcaption>Solo el cifrado protege la confidencialidad; solo el hash detecta cambios sin poder deshacerse.</figcaption></figure>

### Codificación

Convierte bytes en caracteres seguros para un canal determinado. **No es
seguridad**: cualquiera la deshace sin ningún secreto.

| Codificación | Qué hace | «Ciberseguridad» codificado |
|:--|:--|:--|
| **Base64** | Representa bytes con 64 caracteres imprimibles (A-Z, a-z, 0-9, +, /) y `=` de relleno; ocupa un 33 % más | `Q2liZXJzZWd1cmlkYWQ=` |
| **Hexadecimal** | Cada byte se escribe con dos dígitos 0-9 a-f | `4369626572736567757269646164` |
| **URL encoding** | Sustituye en las URL los caracteres reservados o no ASCII por `%` y su valor hexadecimal | `informe final ñ&año=2026.pdf` → `informe%20final%20%C3%B1%26a%C3%B1o%3D2026.pdf` |

```bash
echo -n "Ciberseguridad" | base64            # Q2liZXJzZWd1cmlkYWQ=
echo -n "Q2liZXJzZWd1cmlkYWQ=" | base64 -d   # Ciberseguridad
echo -n "Ciberseguridad" | xxd -p            # 4369626572736567757269646164
echo -n "4369626572736567757269646164" | xxd -r -p   # Ciberseguridad
```

:::precision Codificar no es cifrar
Una contraseña «protegida» en Base64 dentro de un fichero de configuración
está, a todos los efectos, **en claro**. Lo mismo ocurre con la cabecera
`Authorization: Basic` de HTTP, que solo codifica `usuario:contraseña` en
Base64: sin HTTPS, cualquiera que capture el tráfico la lee.
:::

Las codificaciones pueden **encadenarse** (Base64 de un texto en
hexadecimal, por ejemplo) para dificultar la lectura a simple vista. Se
deshacen aplicando las operaciones en orden inverso: es lo que hacen las
recetas de herramientas como **CyberChef** (*From Base64*, *From Hex*).

```bash
echo -n "NDg2ZjZjNjE=" | base64 -d | xxd -r -p   # Base64 → hex → texto: Hola
```

### Hash

Una **función hash** recibe datos de cualquier tamaño y devuelve un
**resumen de longitud fija** (256 bits en SHA-256, que se escriben como 64
caracteres hexadecimales). No tiene clave ni se puede deshacer: sirve para
**comparar**. Si dos huellas coinciden, el contenido es el mismo; si difieren
en algo, el contenido ha cambiado. Sus propiedades se estudian en la
sección siguiente.

### Cifrado

Transforma los datos con un algoritmo y una **clave**; solo quien tiene la
clave (la misma, o la privada correspondiente) recupera el original. Se
estudia en [criptografía aplicada](#/asignaturas/foundations/temas/applied-cryptography).

| Pregunta | Respuesta |
|:--|:--|
| ¿Quiero que el dato **viaje** por un canal que solo admite texto? | Codificar |
| ¿Quiero **comprobar** que algo no ha cambiado o **guardar** una contraseña sin poder leerla? | Hash (para contraseñas, una KDF) |
| ¿Quiero que **solo** el destinatario pueda **leerlo**? | Cifrar |
