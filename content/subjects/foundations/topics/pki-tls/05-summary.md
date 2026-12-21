## Resumen, errores frecuentes y glosario

### Resumen

- Un **certificado X.509** une una clave pública a una identidad (dominios
  en el **SAN**) y lo firma una **CA**. La **cadena de confianza** va del
  certificado a una intermedia y a una **CA raíz** preinstalada.
- Cuatro verificaciones: **dominio en el SAN**, **cadena** hasta una raíz,
  **vigencia** y **no revocación** (CRL, OCSP). Let's Encrypt emite
  certificados gratuitos por ACME; la FNMT, certificados de persona física.
- **TLS 1.3**: saludo en un viaje, intercambio **ECDHE** (X25519), firma del
  servidor, datos con **AES-GCM** o **ChaCha20-Poly1305**; **secreto
  perfecto hacia delante**. **HSTS** obliga a usar HTTPS.
- **mTLS**: también el cliente presenta certificado; base de la
  comunicación entre microservicios y de Zero Trust.
- **Postcuántica**: Shor rompe RSA, DH, ECDSA y Ed25519; Grover reduce a la
  mitad la seguridad de AES y SHA (AES-256 y SHA-256 siguen valiendo). Contra
  *Harvest Now, Decrypt Later*: **ML-KEM** (Kyber) e intercambio híbrido
  **X25519MLKEM768**; firmas **ML-DSA** (Dilithium).

### Errores frecuentes

| Error | Corrección |
|:--|:--|
| «El candado significa que la web es de fiar» | Solo significa que la conexión está cifrada con quien tiene ese dominio; un sitio de *phishing* también puede tener certificado |
| Aceptar la advertencia de certificado «porque tengo prisa» | Es la situación que aprovecha un intermediario |
| Mirar solo el CN | Los navegadores comprueban el SAN |
| Instalar la CA de laboratorio en el almacén del sistema de tu equipo personal | Cualquiera con su clave podría suplantar cualquier web ante ti: solo en máquinas de laboratorio |
| Pensar que con la clave privada del servidor se descifra el tráfico TLS 1.3 grabado | Con ECDHE no: secreto perfecto hacia delante |
| «Los ordenadores cuánticos rompen AES-256» | Grover lo deja en ~128 bits: sigue siendo seguro |
| Esperar a que existan ordenadores cuánticos para migrar | El tráfico grabado hoy ya está en riesgo (HNDL) |

### Glosario

Las definiciones están en la [biblioteca de conceptos](#/biblioteca):

[Autoridad de certificación](#/biblioteca/conceptos/autoridad-certificacion) · [Cadena de confianza](#/biblioteca/conceptos/cadena-confianza) · [Certificado X.509](#/biblioteca/conceptos/certificado-x509) · [Criptografía postcuántica](#/biblioteca/conceptos/criptografia-postcuantica) · [CRL y OCSP](#/biblioteca/conceptos/revocacion-certificados) · [Grover](#/biblioteca/conceptos/algoritmo-grover) · [Harvest Now, Decrypt Later](#/biblioteca/conceptos/harvest-now-decrypt-later) · [HSTS](#/biblioteca/conceptos/hsts) · [Let's Encrypt](#/biblioteca/conceptos/lets-encrypt) · [ML-DSA](#/biblioteca/conceptos/ml-dsa) · [ML-KEM](#/biblioteca/conceptos/ml-kem) · [mTLS](#/biblioteca/conceptos/mtls) · [Secreto perfecto hacia delante](#/biblioteca/conceptos/pfs) · [SAN](#/biblioteca/conceptos/san) · [Shor](#/biblioteca/conceptos/algoritmo-shor) · [TLS 1.3](#/biblioteca/conceptos/tls-13) · [X25519MLKEM768](#/biblioteca/conceptos/x25519mlkem768)

### Relación con otros temas

- Firma digital, X25519 y Ed25519:
  [criptografía aplicada](#/asignaturas/foundations/temas/applied-cryptography).
- TLS en el modelo de capas: [modelos OSI y TCP/IP](#/asignaturas/foundations/temas/network-models).
- Zero Trust: [arquitectura de defensas](#/asignaturas/foundations/temas/defense-architecture).
