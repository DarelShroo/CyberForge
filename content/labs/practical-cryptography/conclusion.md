Has usado las tres familias de herramientas que se confunden a menudo:
**codificación** (Base64, hexadecimal), **hash** (SHA-256) y **criptografía
de clave pública** (certificados y claves Ed25519).

### Solución comentada

1. **Avalancha.** `echo -n CyberForge2026 | sha256sum` y
   `echo CyberForge2026 | sha256sum` dan dos hashes sin ningún parecido,
   aunque la entrada solo difiere en el `\n` final.
2. **Multicapa.** `base64 -d mensaje.b64 | xxd -r -p` devuelve
   `IntegridadNoEsConfidencialidad`; su SHA-256 con `printf '%s'` va en
   `flag{…}`. Nadie necesitó una clave: codificar no protege nada.
3. **Descarga.** `sha256sum -c ../SHA256SUMS` da `OK` en el espejo A y
   `FAILED` en el B, que tiene un solo bit cambiado. Solo se importa la del
   espejo A. Si la huella se descargara del mismo espejo que el fichero, un
   atacante podría cambiar las dos: hay que obtenerla de una fuente de
   confianza, idealmente firmada.
4. **Certificado.** `openssl x509 -noout -ext subjectAltName -issuer -enddate`
   muestra los SAN (`intranet.lab.test`, `www.lab.test`), el emisor
   (`CA de Laboratorio CyberForge`) y la caducidad, a 90 días; `-text`
   muestra la clave EC P-256. Un navegador lo rechazaría: la CA no está en
   su almacén de confianza.
5. **Clave SSH.** `ssh-keygen -t ed25519 -f /root/.ssh/clave_prueba`; la
   privada queda con permisos `600` y la huella `SHA256:…` se puede
   publicar para que otros comprueben la clave.

### Respuestas a las preguntas de comprobación

1. Un hash no se «descifra»: para saber qué texto produjo un hash solo cabe
   probar candidatos.
2. La huella de un fichero solo demuestra la integridad si se obtiene por un
   canal distinto y de confianza.
3. La clave pública se copia en `authorized_keys`; la privada no sale nunca
   del equipo.

### Para profundizar

- [Contraseñas: sal, *pepper* y Argon2id](#/asignaturas/foundations/temas/hash-functions).
- [TLS 1.3 y mTLS](#/asignaturas/foundations/temas/pki-tls).
