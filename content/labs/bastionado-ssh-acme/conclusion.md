Has aplicado sobre un `sshd` real las diez medidas de la tarea de la unidad:

- **Sin root y con un único usuario permitido**: el acceso inicial se hace con una cuenta personal y los privilegios se elevan después; `AllowUsers` es una lista blanca, a diferencia de `DenyUsers`.
- **Solo clave pública**, con las claves privadas en `600` y los `.ssh` en `700`: una clave privada legible por otros equivale a una contraseña publicada.
- **Inactividad**: `ClientAlive*` solo detecta clientes caídos; para cerrar sesiones inactivas sirve `ChannelTimeout` (OpenSSH ≥ 9.2) o `TMOUT` de solo lectura.
- **Origen controlado** (puesto de salto) y **sin confianza tipo rhosts**: la confianza se basa en filtrar por origen y en claves, no en que «el otro equipo diga quién es».
- **Sin túneles**: `DisableForwarding yes` evita que SSH se use para saltar a servicios internos.
- **Banner legal** sin información útil para un atacante.
- **SSH-2 y MAC SHA-2**: la directiva `Protocol` ya no existe (OpenSSH solo implementa SSH-2 desde 7.6). Con cifrados AEAD (chacha20-poly1305, AES-GCM), la integridad va incluida en el propio cifrado y no se negocia un MAC aparte.
- **Registro VERBOSE en auth.log**: cada acceso queda con usuario, origen y huella de la clave, que es lo que necesita el SOC para atribuir un acceso a una clave concreta.

En un entorno real, completa el trabajo con `ssh-audit` para revisar algoritmos, con fail2ban o el cortafuegos para limitar intentos, y con el envío de `auth.log` al SIEM.
