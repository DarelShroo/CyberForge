Has investigado un incidente completo siguiendo la **RFC 3227** y las fases
de gestión de incidentes.

- **Recogida.**
  - Primero lo volátil (procesos y conexiones). Al detener la puerta trasera
    se habrían perdido.
  - Con anotaciones de lo que haces y su hora, y herramientas de confianza.
  - En un caso real, desde un medio de solo lectura; aquí, las del sistema.
- **Integridad.**
  - El «putty mejorado» no coincide con el hash oficial. Que funcionara no
    descartaba nada: los troyanos suelen hacer lo que prometen además de lo
    que esconden.
  - La imagen del pen coincidía con su `.sha1`: es apta para el análisis.
- **Persistencia.** El instalador, lanzado con `sudo` por `worker` según
  `auth.log`, dejó:
  - una copia de `python3` oculta en `/usr/local/lib/.update-helper` que
    escuchaba en el **6666**;
  - un **servicio systemd** habilitado;
  - una entrada **@reboot** en `/etc/cron.d`;
  - una **regla de entrada** en `/etc/nftables.conf`.

  Es el equivalente Linux de lo que pedía la tarea en Windows: claves Run o
  servicios en el registro y reglas del cortafuegos.
- **Pen.** El documento estaba como `/.cache/IMG_2041.jpg`, escondido en un
  directorio oculto y con extensión de foto. `file` y el **SHA-256**, igual
  al del catálogo de copias, lo demuestran.
- **IoC.**
  - Se comparten el hash del instalador, la IP del atacante, el dominio del
    correo y el puerto. Se pueden expresar en STIX o MISP e intercambiar
    con INCIBE-CERT y los proveedores.
  - El hash de `.update-helper` **no** sirve: es `python3` legítimo y daría
    falsos positivos.
- **Contención.**
  - Detener el proceso.
  - Deshabilitar el servicio y el cron.
  - Cerrar la regla.
  - Guardar la muestra en **cuarentena** sin permiso de ejecución.

  Después vendrían la **erradicación** (reinstalar o restaurar si hay dudas
  de qué más cambió), el cambio de credenciales (el usuario dio su
  contraseña de `sudo` al instalador), la **recuperación** y las
  **lecciones aprendidas**: formación antiphishing, `sudo` restringido,
  listas blancas de software y verificación de hashes.
