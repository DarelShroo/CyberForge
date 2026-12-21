## Resumen, errores frecuentes y glosario

### Resumen

- **Codificar** (Base64, hexadecimal, URL) cambia la representación y se
  deshace sin clave; **un hash** (SHA-256) es una huella fija e irreversible;
  **cifrar** oculta el contenido y se deshace solo con la clave.
- Propiedades de un hash criptográfico: **determinismo**, **longitud fija**,
  **efecto avalancha**, **unidireccionalidad** y **resistencia a colisiones**.
- **MD5** (128 bits) está roto: se generan colisiones en segundos. **SHA-256**
  (256 bits) es el estándar actual. Un **checksum** (CRC) solo detecta
  errores accidentales.
- En la consola: `echo -n … | sha256sum`, `sha256sum f > checksums.sha256`,
  `sha256sum -c checksums.sha256` y, en PowerShell, `Get-FileHash`. Sin
  `-n`, el salto de línea entra en el hash.
- Contraseñas: **sal** aleatoria por usuario (pública), ***pepper*** secreto
  fuera de la base de datos y una **KDF lenta** (Argon2id, scrypt, bcrypt),
  guardada en formato **PHC** y comparada en **tiempo constante**.

### Errores frecuentes

| Error | Corrección |
|:--|:--|
| «La contraseña está en Base64, así que está protegida» | Base64 es codificación: se deshace sin clave |
| «Voy a descifrar este hash» | Un hash no se descifra; como mucho se **adivina** la entrada probando candidatas |
| Comparar un hash calculado con `echo` con otro calculado con `echo -n` | El salto de línea cambia la entrada: calcular siempre igual |
| Pensar que `8E2D…` y `8e2d…` son hashes distintos | El hexadecimal no distingue mayúsculas |
| Usar MD5 para verificar la integridad frente a un atacante | MD5 admite colisiones: SHA-256 |
| Guardar contraseñas con SHA-256 y sal | Sigue siendo rápido: hace falta una KDF (Argon2id) |
| Guardar el *pepper* en la misma base de datos | Pierde su sentido: va aparte, en un gestor de secretos |
| Obtener el fichero y su huella del mismo sitio no fiable | Si el atacante cambia uno, cambia el otro: huella firmada o de fuente de confianza |

### Glosario

Las definiciones están en la [biblioteca de conceptos](#/biblioteca):

[Argon2id](#/biblioteca/conceptos/argon2id) · [Base64](#/biblioteca/conceptos/base64) · [Checksum](#/biblioteca/conceptos/checksum) · [Codificación](#/biblioteca/conceptos/codificacion) · [Colisión de hash](#/biblioteca/conceptos/colision-hash) · [Comparación en tiempo constante](#/biblioteca/conceptos/comparacion-tiempo-constante) · [Efecto avalancha](#/biblioteca/conceptos/efecto-avalancha) · [Formato PHC](#/biblioteca/conceptos/formato-phc) · [Función de derivación de claves](#/biblioteca/conceptos/kdf) · [Hash](#/biblioteca/conceptos/hash) · [MD5](#/biblioteca/conceptos/md5) · [Pepper](#/biblioteca/conceptos/pepper) · [Rainbow table](#/biblioteca/conceptos/rainbow-table) · [Sal](#/biblioteca/conceptos/sal-criptografica) · [SHA-256](#/biblioteca/conceptos/sha-256)

### Relación con otros temas

- Cifrado simétrico y asimétrico, firmas y HMAC:
  [criptografía aplicada](#/asignaturas/foundations/temas/applied-cryptography).
- Certificados (que se firman sobre un hash):
  [PKI y TLS](#/asignaturas/foundations/temas/pki-tls).
- Hashes encadenados y minería:
  [Proof of Work](#/asignaturas/foundations/temas/proof-of-work).
- Verificación de restauraciones con SHA-256:
  [riesgo y resiliencia](#/asignaturas/foundations/temas/risk-resilience).
