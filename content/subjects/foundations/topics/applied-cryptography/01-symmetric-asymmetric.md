## Criptografía simétrica y asimétrica

### Simétrica: una sola clave compartida

Emisor y receptor usan **la misma clave** para cifrar y descifrar. Es muy
**rápida** y se usa para cifrar volúmenes grandes de datos: discos,
ficheros, el tráfico de una conexión TLS o de una VPN.

| Algoritmo | Qué es | Dónde se usa |
|:--|:--|:--|
| **AES** (*Advanced Encryption Standard*) | Cifrado por bloques de 128 bits con claves de 128, 192 o 256 bits; estándar desde 2001 | Casi todo: BitLocker, LUKS, TLS, VPN |
| **AES-256-GCM** | AES con clave de 256 bits en modo **GCM**, que además de cifrar **autentica**: detecta si el texto cifrado se ha alterado | TLS 1.3, IPsec, aplicaciones modernas |
| **ChaCha20-Poly1305** | Cifrado de flujo ChaCha20 con el autenticador Poly1305 | TLS 1.3 y WireGuard; rápido en móviles sin aceleración AES por hardware |

:::precision Cifrado autenticado (AEAD)
Un cifrado «solo confidencial» (como AES en modo CBC) no detecta que alguien
ha cambiado bits del texto cifrado. Los modos **AEAD** (*Authenticated
Encryption with Associated Data*), como GCM o ChaCha20-Poly1305, añaden una
**etiqueta de autenticación**: si el texto cifrado se altera, el descifrado
**falla** en lugar de devolver datos corruptos. Son los que se deben usar
hoy.
:::

**El problema de la simétrica** es el **reparto de la clave**: si Ana y Luis
nunca se han visto, ¿cómo acuerdan una clave secreta por un canal que
cualquiera puede escuchar? Y con *n* personas que quieran hablar en privado
por parejas hacen falta *n*(*n*−1)/2 claves (con 100 personas, 4.950).

```bash
# Cifrar y descifrar un fichero con una contraseña (AES-256 + derivación PBKDF2)
openssl enc -aes-256-cbc -pbkdf2 -iter 600000 -salt -in informe.pdf -out informe.pdf.enc
openssl enc -d -aes-256-cbc -pbkdf2 -iter 600000 -in informe.pdf.enc -out informe.pdf
```

La utilidad `openssl enc` **no admite** modos AEAD como GCM («AEAD ciphers
not supported»), por eso el ejemplo usa CBC. Para cifrar ficheros en el día
a día son preferibles herramientas que ya usan cifrado autenticado, como
`age` o `gpg --symmetric`.

### Asimétrica: un par de claves

Cada persona tiene **dos claves** relacionadas matemáticamente:

- la **clave pública**, que se comparte con todo el mundo;
- la **clave privada**, que **nunca** sale de su dueño.

Lo que hace una, solo lo deshace la otra:

| Para… | Se usa la clave… | Del… | Resultado |
|:--|:--|:--|:--|
| **Cifrar** un mensaje para Luis | **Pública** | Destinatario (Luis) | Solo Luis, con su privada, lo descifra |
| **Firmar** un documento | **Privada** | Emisor (Ana) | Cualquiera, con la pública de Ana, comprueba que lo firmó ella |

| Algoritmo | Uso | Comentario |
|:--|:--|:--|
| **RSA** | Cifrado, firma e intercambio de claves | El más veterano (1977); claves de **2048 bits** como mínimo y **3072** para protección a largo plazo |
| **X25519** | **Intercambio de claves** (Diffie-Hellman sobre la curva elíptica Curve25519) | Claves de 32 bytes, muy rápido; el estándar en TLS 1.3, SSH y WireGuard |
| **Ed25519** | **Firma digital** sobre la misma curva | Claves y firmas cortas; recomendado para SSH |

La asimétrica resuelve el reparto de claves, pero es **mucho más lenta** que
la simétrica: no se usa para cifrar grandes volúmenes.

### Intercambio de claves: acordar un secreto en público

Con **Diffie-Hellman** (en su versión moderna, X25519), Ana y Luis
intercambian solo sus claves **públicas** y cada uno, combinándola con su
propia privada, calcula **el mismo secreto**. Quien escucha la conversación
ve las dos claves públicas, pero no puede calcular el secreto.

```bash
# Cada uno genera su par X25519 y publica la parte pública
openssl genpkey -algorithm X25519 -out ana.pem  && openssl pkey -in ana.pem  -pubout -out ana_pub.pem
openssl genpkey -algorithm X25519 -out luis.pem && openssl pkey -in luis.pem -pubout -out luis_pub.pem

# Cada uno deriva el secreto con SU privada y la pública del OTRO
openssl pkeyutl -derive -inkey ana.pem  -peerkey luis_pub.pem | xxd -p -c 64
openssl pkeyutl -derive -inkey luis.pem -peerkey ana_pub.pem  | xxd -p -c 64
# Las dos órdenes imprimen exactamente el mismo valor de 32 bytes
```

### Cifrado híbrido: lo mejor de cada una

En la práctica se combinan:

1. Con **asimétrica** (X25519) se acuerda una **clave de sesión** aleatoria.
2. Con **simétrica** (AES-256-GCM o ChaCha20-Poly1305) se cifran todos los
   datos con esa clave, que es rápida.
3. Con **firmas** (Ed25519, RSA) se comprueba con quién se está hablando.

Es exactamente lo que hacen **TLS**, **SSH** y las VPN modernas, como se ve
en [PKI y TLS](#/asignaturas/foundations/temas/pki-tls).

### Cuándo se usa cada mecanismo

| Necesidad | Mecanismo |
|:--|:--|
| Cifrar un disco, un fichero grande o el tráfico de una conexión | **Simétrica** (AES-256-GCM, ChaCha20-Poly1305) |
| Acordar una clave con alguien a través de Internet | **Intercambio de claves** (X25519, ECDHE) |
| Demostrar quién firmó algo y que no ha cambiado | **Firma digital** (Ed25519, RSA, ECDSA) |
| Comprobar integridad y autenticidad entre dos partes que ya comparten un secreto | **HMAC** |
| Guardar contraseñas | Ninguna de las anteriores: **KDF** (Argon2id) |
