Has implantado una política de acceso remoto con **tres capas**:

- **Clave pública** en lugar de contraseñas: inmune a la fuerza bruta y al
  relleno de credenciales; la clave privada nunca viaja.
- **Segundo factor TOTP** con PAM (`pam_oath`) y `AuthenticationMethods`:
  robar la clave del portátil ya no basta.
- **Autorización** con `AllowGroups`: tener una clave autorizada no da
  acceso si la cuenta no pertenece al grupo permitido.

En un entorno real añadirías la semilla a una app autenticadora (o, mejor,
llaves FIDO2 con `ed25519-sk`), retirarías las claves que ya no deben existir
(la del becario sigue en su `authorized_keys`: `AllowGroups` la neutraliza,
pero lo limpio es borrarla) y registrarías los accesos para su auditoría.
