## Resumen, errores frecuentes y glosario

### Resumen

- Un **bloque** contiene datos, el **hash del bloque anterior** y un
  **nonce**. El primero de la cadena es el **bloque génesis**, cuyo hash
  anterior es un valor fijo (64 ceros).
- En aceleraCOIN, el bloque es la línea
  `NUM_BLOQUE|HASH_ANTERIOR|TRANSACCIONES|NOMBRE|DIRECCION|NONCE`, y su hash
  es el SHA-256 de esa línea exacta, sin salto de línea.
- **Prueba de trabajo**: el minero prueba nonces hasta que el hash **empieza**
  por la dificultad. Cada cero hexadecimal multiplica el trabajo esperado
  por 16: **16^n** intentos de media.
- **Minar es caro, verificar cuesta un hash.**
- Alterar un bloque cambia su hash, rompe su prueba de trabajo y el enlace
  con el siguiente. Para ocultarlo habría que rehacer todos los bloques
  posteriores más rápido que la red (**ataque del 51 %**): la inmutabilidad
  es práctica, no absoluta.

### Errores frecuentes

| Error | Corrección |
|:--|:--|
| Comprobar los ceros al final o en cualquier posición del hash | La dificultad se mide al **principio**: `startswith` |
| Calcular el hash con `echo` sin `-n` | El salto de línea cambia el hash: `printf '%s'` |
| Poner un límite al nonce (p. ej. 9.999) | Con `0000` el nonce válido suele ser mayor; no hay límite |
| Esperar exactamente 16^n intentos | 16^n es la **media**; cada bloque varía |
| Pensar que el nonce de otro compañero sirve para mí | Mis datos (nombre, dirección) son distintos: mi problema también |
| Escribir la clave privada en la hoja | Solo la dirección **pública**; la privada no se comparte nunca |
| «La cadena de bloques es imposible de modificar» | Es muy caro, no imposible; y no garantiza que los datos sean ciertos |
| «Doble potencia, doble dificultad superada» | Doble potencia reduce el tiempo a la mitad; un cero más lo multiplica por 16 |

### Glosario

Las definiciones están en la [biblioteca de conceptos](#/biblioteca):

[Árbol de Merkle](#/biblioteca/conceptos/arbol-merkle) · [Ataque del 51 %](#/biblioteca/conceptos/ataque-51) · [Bloque génesis](#/biblioteca/conceptos/bloque-genesis) · [Cadena de bloques](#/biblioteca/conceptos/blockchain) · [Dificultad de minado](#/biblioteca/conceptos/dificultad-minado) · [Efecto avalancha](#/biblioteca/conceptos/efecto-avalancha) · [Minería](#/biblioteca/conceptos/mineria) · [Nonce](#/biblioteca/conceptos/nonce) · [Prueba de participación](#/biblioteca/conceptos/proof-of-stake) · [Prueba de trabajo](#/biblioteca/conceptos/proof-of-work) · [SHA-256](#/biblioteca/conceptos/sha-256)

### Relación con otros temas

- [Funciones hash](#/asignaturas/foundations/temas/hash-functions): efecto
  avalancha, unidireccionalidad y verificación en la consola.
- [Criptografía aplicada](#/asignaturas/foundations/temas/applied-cryptography):
  las transacciones reales se autorizan con **firmas digitales** (ECDSA o
  Schnorr sobre secp256k1), que este taller simplifica.
- [PKI y TLS](#/asignaturas/foundations/temas/pki-tls): la transparencia de
  certificados usa árboles de Merkle de solo añadir.
