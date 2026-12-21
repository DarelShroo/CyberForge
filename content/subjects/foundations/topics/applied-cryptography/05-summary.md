## Resumen, errores frecuentes y glosario

### Resumen

- **Simétrica**: una clave compartida, rápida (AES-256-GCM,
  ChaCha20-Poly1305); su problema es repartir la clave. Usar modos **AEAD**,
  que autentican además de cifrar.
- **Asimétrica**: par de claves pública y privada (RSA, X25519, Ed25519);
  resuelve el reparto pero es lenta. **X25519** acuerda secretos;
  **Ed25519** firma.
- **Cifrado híbrido**: intercambio asimétrico de una clave de sesión y
  cifrado simétrico de los datos (TLS, SSH, VPN).
- **Firma digital**: hash del documento firmado con la **privada**,
  verificado con la **pública**. Da integridad, autenticidad y no repudio,
  pero no confidencialidad.
- **SSH Ed25519**: `ssh-keygen -t ed25519`, la `.pub` va a
  `~/.ssh/authorized_keys` (permisos 700/600), la privada nunca sale del
  equipo y se protege con frase de paso.
- **HMAC-SHA256**: hash con clave secreta compartida; integridad y
  autenticidad para *webhooks* y API, comparado en tiempo constante.

### Errores frecuentes

| Error | Corrección |
|:--|:--|
| Cifrar con la clave **privada** para que «solo lo lea» el destinatario | Se cifra con la **pública del destinatario**; con la privada propia se **firma** |
| Creer que una firma oculta el documento | La firma no da confidencialidad |
| Copiar la clave privada SSH a los servidores | Se instala la **pública** en `authorized_keys` |
| Desactivar `PasswordAuthentication` sin probar antes la clave | Mantener una sesión abierta y probar desde otra |
| Usar AES-CBC sin autenticación en una aplicación nueva | AES-GCM o ChaCha20-Poly1305 (AEAD) |
| Validar un *webhook* con `==` | Comparación en tiempo constante (`hmac.compare_digest`) |
| Pensar que HMAC da no repudio | Las dos partes comparten la clave: cualquiera pudo generarlo |
| Usar `SHA-256(secreto + mensaje)` como firma | Extensión de longitud: se usa HMAC |

### Glosario

Las definiciones están en la [biblioteca de conceptos](#/biblioteca):

[AEAD](#/biblioteca/conceptos/aead) · [AES](#/biblioteca/conceptos/aes) · [authorized_keys](#/biblioteca/conceptos/authorized-keys) · [ChaCha20-Poly1305](#/biblioteca/conceptos/chacha20) · [Cifrado híbrido](#/biblioteca/conceptos/cifrado-hibrido) · [Criptografía asimétrica](#/biblioteca/conceptos/criptografia-asimetrica) · [Criptografía simétrica](#/biblioteca/conceptos/criptografia-simetrica) · [Ed25519](#/biblioteca/conceptos/ed25519) · [Firma digital](#/biblioteca/conceptos/firma-digital) · [HMAC](#/biblioteca/conceptos/hmac) · [Intercambio de claves](#/biblioteca/conceptos/intercambio-claves) · [No repudio](#/biblioteca/conceptos/no-repudio) · [RSA](#/biblioteca/conceptos/rsa) · [Webhook](#/biblioteca/conceptos/webhook) · [X25519](#/biblioteca/conceptos/x25519)

### Relación con otros temas

- Hash y contraseñas: [funciones hash](#/asignaturas/foundations/temas/hash-functions).
- Certificados, TLS 1.3, mTLS y criptografía postcuántica:
  [PKI y TLS](#/asignaturas/foundations/temas/pki-tls).
- No repudio como principio de seguridad:
  [fundamentos de seguridad](#/asignaturas/foundations/temas/security-fundamentals).
