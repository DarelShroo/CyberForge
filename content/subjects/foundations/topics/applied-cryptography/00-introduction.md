## Introducción

El tema anterior trataba funciones **sin clave**. Aquí entran en juego las
**claves**: con ellas se consigue que solo el destinatario lea un mensaje
(cifrado), que cualquiera pueda comprobar quién lo firmó (firma digital) y
que dos sistemas se reconozcan sin enviar contraseñas (SSH con Ed25519,
HMAC).

### Qué vas a aprender

1. La diferencia entre criptografía **simétrica** (una clave compartida) y
   **asimétrica** (par de claves pública y privada), y cuándo se usa cada
   una.
2. Los algoritmos actuales: AES-256-GCM, ChaCha20-Poly1305, RSA, X25519 y
   Ed25519.
3. Cómo funciona una **firma digital** y qué garantiza.
4. A crear y usar un par de claves **SSH Ed25519**.
5. Qué añade **HMAC-SHA256** a un hash y cómo se usa en *webhooks* y API.

### Ruta del tema

| Sección | Nivel | Tiempo orientativo |
|:--|:--|:--|
| Criptografía simétrica y asimétrica | Fundamental | 35 min |
| Firma digital | Fundamental y laboratorio | 25 min |
| SSH con claves Ed25519 | Laboratorio | 30 min |
| HMAC-SHA256 | Fundamental y avanzado | 20 min |

:::laboratorio
Todas las órdenes de este tema se practican en el laboratorio
[Criptografía práctica](#/laboratorios/practical-cryptography).
:::
