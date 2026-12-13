El bastionado de servicios se resume en un ciclo que se repite con cada sistema y cada cambio:

1. **Inventariar** lo que hay: servicios, cuentas, permisos.
2. **Decidir** qué sobra o qué está mal configurado, apoyándose en principios (superficie de ataque, mínimo privilegio) y en guías reconocidas.
3. **Cambiar** con prudencia: copia de seguridad, un cambio cada vez.
4. **Verificar** que el cambio se ha aplicado **y** que el servicio sigue funcionando.

## Lista de comprobación del tema

- [ ] Solo escuchan en la red los servicios necesarios.
- [ ] `PermitRootLogin no` y `PermitEmptyPasswords no` en SSH.
- [ ] Intentos de autenticación limitados (`MaxAuthTries`).
- [ ] Ninguna cuenta, salvo `root`, tiene UID 0.
- [ ] Ninguna cuenta tiene la contraseña vacía.
- [ ] `/etc/shadow` no es legible por otros usuarios.
- [ ] Todo cambio se ha verificado con `sshd -t`, `sshd -T`, `ss -tlnp` o `stat`.

## Más allá de este tema

Lo visto aquí es la base. Un bastionado completo incluye además autenticación SSH por clave pública, cortafuegos de host, actualizaciones automáticas de seguridad, registro y auditoría de accesos o la revisión de binarios con el bit SUID. Todo ello sigue el mismo ciclo: inventariar, decidir, cambiar y verificar.
