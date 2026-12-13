Has recorrido un incidente completo con medidas de las tres familias:
**detectiva** (verificar la integridad), **preventiva** (mínimo privilegio) y
**correctiva** (restaurar y verificar copias).

### Solución comentada

1. **Integridad.**
   `cd /srv/datos && sha256sum -c /root/integridad/manifiesto-2026-12-01.sha256`
   marca `clientes/cartera-2026.csv: FAILED` (la cuota de un cliente pasó de
   240 a 24: cambio no autorizado) y `contratos/proteccion-datos.txt` como
   inexistente (borrado). Ambos van al informe; los `OK` no.
2. **Mínimo privilegio.**
   `chown -R root:rrhh /srv/datos/nominas`, `chmod 750` al directorio y
   `chmod 640` a los ficheros. `passwd -l oficina` (o `userdel oficina`).
   Para Pedro: `passwd -l pedro`, `gpasswd -d pedro rrhh` y vaciar o borrar
   `/home/pedro/.ssh/authorized_keys` (o `userdel -r pedro`).
3. **Restauración.**
   La copia del día 9 se hizo a las 23:00, **después** del cifrado: contiene
   los `.cifrado`. Su suma SHA-256 es correcta porque refleja fielmente lo que
   se copió, ya dañado. La del día 8 es la **última limpia**:
   `mv /srv/compartido /srv/compartido-cifrado && tar -xzf /srv/copias/compartido-2026-12-08.tar.gz -C /srv`.
4. **Copia verificada.**
   `tar -C /srv -czf /srv/copias/compartido-2026-12-10.tar.gz compartido`,
   `cp` a `/srv/externo`, `sha256sum` en cada directorio, y restauración de
   prueba en `/srv/prueba-restauracion` comparada con `diff -r`.

### Respuestas a las preguntas de comprobación

1. `sha256sum -c` solo comprueba los ficheros **que están en el manifiesto**.
   Para detectar ficheros nuevos hay que comparar también la lista de
   ficheros (o usar una herramienta de integridad que la vigile).
2. Porque la **clave SSH** de `authorized_keys` sigue siendo una credencial
   válida: el *offboarding* revoca **todo** lo que da acceso.
3. Una suma correcta prueba que la copia **no ha cambiado desde que se hizo**,
   no que su contenido sea bueno. Se hizo cuando los datos ya estaban
   cifrados: restaurarla devuelve el desastre.
4. Por el **RPO**: la del día 7 pierde el trabajo del día 8
   (`presupuestos-diciembre.txt`). Se usa la copia limpia **más reciente**.
5. Cumples **3** copias (original, `/srv/copias` y `/srv/externo`),
   **2** soportes (simulados) y el **0** (restauración verificada). No cumples
   el **1 fuera** ni el **1 inmutable**: en un caso real, el disco externo se
   desconecta y se guarda fuera de la oficina (*air-gapped*) o se usa
   almacenamiento con bloqueo (S3 Object Lock, *Hardened Repository*).
   `chattr +i` no está disponible en este contenedor y, además, `root` puede
   quitarlo: no protege frente a un atacante que ya es administrador.

### Lo que debes recordar

- **Sincronizar no es copiar**: `/srv/nube-sincronizada` tenía los mismos
  ficheros cifrados.
- Antes de restaurar, **conserva** lo dañado como evidencia y **no borres las
  copias**.
- Una copia que nunca se ha restaurado es una suposición.
