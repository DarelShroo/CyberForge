## Introducción

Una firma digital demuestra que algo lo firmó **el dueño de una clave
pública**. Pero ¿cómo sabe tu navegador que la clave pública que le
presenta `www.banco.es` pertenece de verdad al banco? La respuesta es la
**infraestructura de clave pública** (PKI): certificados firmados por
autoridades en las que el sistema ya confía. Sobre ella funciona **TLS**, el
protocolo que protege HTTPS, el correo y casi cualquier conexión moderna.

### Qué vas a aprender

1. Qué contiene un certificado X.509 y cómo se forma la cadena de confianza
   hasta una CA raíz.
2. Las cuatro verificaciones que hace un cliente antes de confiar en un
   certificado.
3. Cómo establece TLS 1.3 una conexión cifrada con secreto perfecto hacia
   delante.
4. Qué añade el TLS mutuo (mTLS) y dónde se usa.
5. Qué amenaza supone la computación cuántica y cómo se está haciendo la
   transición a la criptografía postcuántica.

### Ruta del tema

| Sección | Nivel | Tiempo orientativo |
|:--|:--|:--|
| Certificados X.509 y PKI | Fundamental y laboratorio | 40 min |
| HTTPS y TLS 1.3 | Fundamental y avanzado | 35 min |
| TLS mutuo (mTLS) | Ampliación | 20 min |
| Criptografía postcuántica | Avanzado | 30 min |

:::laboratorio
En el laboratorio [Criptografía práctica](#/laboratorios/practical-cryptography)
creas una pequeña PKI con OpenSSL e inspeccionas sus certificados.
:::
