La **práctica 2** del curso es un recorrido por la criptografía que se usa a
diario: hashes, integridad de descargas, certificados y claves SSH. Este
laboratorio reproduce sus retos en una terminal Linux, sin depender de
servicios externos.

### Objetivo

Distinguir **codificar**, **calcular un hash** y **firmar**, y aplicar cada
herramienta a un problema real: detectar un cambio, verificar una
descarga, leer un certificado y crear una identidad SSH.

### Conceptos relacionados

- Codificación, propiedades del hash y `echo -n`: [funciones hash](#/asignaturas/foundations/temas/hash-functions).
- Claves Ed25519 y firma: [criptografía aplicada](#/asignaturas/foundations/temas/applied-cryptography).
- Certificados X.509, SAN y cadena de confianza: [PKI y TLS](#/asignaturas/foundations/temas/pki-tls).

### Entorno y preparación

Un contenedor Debian aislado, sin Internet, en el que eres `root`. Al
iniciar el laboratorio se prepara el material (ver `/root/LEEME.txt`):

| Ruta | Contenido |
|:--|:--|
| `/root/retos/mensaje.b64` | Mensaje codificado en dos capas |
| `/root/descargas/SHA256SUMS` | Huella oficial de la imagen |
| `/root/descargas/espejo-a`, `espejo-b` | La misma imagen descargada de dos espejos |
| `/root/certs/servidor.crt`, `ca.crt` | Certificado de la intranet y CA de laboratorio |

Las respuestas se dejan en `/root/retos`.

:::ampliacion Diferencias con la práctica original
La práctica original usa CyberChef en el navegador, la imagen real de Kali
Linux y el certificado de un sitio público. Aquí se sustituyen por
herramientas de terminal, una imagen de prueba de 256 KiB y una CA de
laboratorio, porque el entorno no tiene Internet; el procedimiento y lo
que se aprende son los mismos. En el anexo final se indican los pasos
equivalentes en Windows.
:::

### Procedimiento

1. **Avalancha**: dos hashes de la misma frase, sin y con salto de línea.
2. **Multicapa**: Base64 → hexadecimal → texto, y SHA-256 del texto.
3. **Descarga**: `sha256sum -c` contra la huella oficial en las dos copias.
4. **Certificado**: SAN, emisor, clave pública y caducidad con `openssl x509`.
5. **Clave SSH**: par Ed25519, permisos y huella.

### Anexo: los mismos pasos en Windows (PowerShell)

| Tarea | PowerShell |
|:--|:--|
| Hash de un fichero | `Get-FileHash .\fichero.7z -Algorithm SHA256` |
| Hash de un texto sin salto de línea | `$b=[Text.Encoding]::UTF8.GetBytes('CyberForge2026'); Get-FileHash -InputStream ([IO.MemoryStream]::new($b)) -Algorithm SHA256` |
| Base64 a texto | `[Text.Encoding]::UTF8.GetString([Convert]::FromBase64String((Get-Content .\mensaje.b64)))` |
| Clave Ed25519 | `ssh-keygen -t ed25519 -f $HOME\.ssh\clave_prueba` (OpenSSH viene con Windows 10 y 11) |

`Get-FileHash` muestra el hash en mayúsculas: el hexadecimal no distingue
mayúsculas de minúsculas, así que `8E2D…` y `8e2d…` son el mismo valor.
