Has hecho un análisis forense **en la nube**, donde no hay disco que
incautar: la evidencia son los **registros del proveedor**.

- **Integridad.** CloudTrail firma cada hora un *digest* con el SHA-256 de los
  ficheros. El de las 23:00 no coincidía: alguien con permisos de
  administrador cambió la IP de sus acciones de IAM por la de la oficina.
  - Los demás ficheros, íntegros, delataban la IP real.
  - En AWS, `aws cloudtrail validate-logs` hace esta verificación y además
    comprueba la firma del *digest*.
  - Activar la validación de integridad y guardar los registros en un bucket
    con **bloqueo de objetos** (WORM), en otra cuenta, evita que el atacante
    los toque.
- **Cronología:**
  1. tres intentos fallidos y acceso a la consola como `dev.marcos`, sin
     MFA, desde 185.220.101.47 (23:41:12);
  2. creación de `svc-backup-sync` con `AdministratorAccess` y una clave de
     acceso (23:46-23:47);
  3. descarga de 12 nóminas de `acme-rrhh-nominas` (00:05-00:27);
  4. `StopLogging` (00:31:44).
- **Alcance y obligaciones.**
  - Las nóminas son **datos personales**, y algunos son sensibles (cuentas,
    retenciones, bajas): hay que notificar la brecha a la **AEPD en 72
    horas** y valorar la comunicación a los empleados.
  - Si ACME fuera entidad esencial o importante, también habría
    notificación según la **NIS2**.
- **Particularidades de la nube.**
  - Los registros dependen de lo que el cliente **activó**: los eventos de
    datos de S3 no se registran por defecto.
  - La ubicación del dato y la jurisdicción del proveedor importan.
  - La recogida debe pactarse en el **contrato**: plazos, formato, acceso a
    registros y apoyo forense.

**Contención:**
1. desactivar la clave y el usuario `svc-backup-sync`;
2. rotar las credenciales de `dev.marcos` y exigir MFA a todos;
3. reactivar CloudTrail;
4. revisar los demás servicios y regiones;
5. conservar una copia firmada de todo lo analizado.
