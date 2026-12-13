## Resumen

### El móvil como evidencia

- El móvil es la fuente más rica sobre **lo que hizo una persona**.
- Hay que identificar **todos** los dispositivos móviles, personales y
  corporativos.
- **Diferencias** con el forense de ordenadores:
  - sistemas cerrados (iOS);
  - mucha variedad;
  - cifrado ligado al código;
  - estados BFU y AFU;
  - nube y borrado remoto.
- La **metodología es la misma**; las herramientas, distintas.

### Componentes

- Procesador con enclave seguro.
- ROM.
- **RAM**, la más volátil.
- **NAND** (*Not AND*), la fuente principal.
- SD.
- SIM (ICCID, IMSI).
- IMEI del terminal.

### Preservación

- Fotografiar.
- **No apagar**: de AFU se pasaría a BFU.
- **Aislar** (Faraday o modo avión).
- Alimentar.
- No navegar.
- Custodia con IMEI y estado.
- Para acceder al contenido hace falta autorización judicial o
  consentimiento.

### Extracción

La pirámide, de menos a más invasiva:
1. **manual**: mirar la pantalla, sin conexión;
2. **lógica**: copia de seguridad o protocolo; puede alterar la evidencia;
3. **sistema de ficheros completo**;
4. **física**, por **Hex Dump / JTAG**, a bajo nivel;
5. **chip-off**: desoldar el chip; es física, no lógica, y no pasa por el
   sistema operativo;
6. **micro lectura**: microscopio, rarísima, equipo muy especializado.

### iOS

- Al conectar, «Confiar» y el código crean un **registro de emparejamiento**,
  y quedan cambios que hay que documentar.
- Una **copia cifrada** da más datos.
- Sin código, pero con el Apple ID, se puede hacer una **extracción de
  iCloud** (con doble factor y autorización).

### Herramientas

- Cellebrite UFED/PA, Magnet ACQUIRE/AXIOM, Oxygen.
- Libres: libimobiledevice, adb, **iLEAPP/ALEAPP**.

### Artefactos

- Bases **SQLite**: `sms.db`, `CallHistory.storedata`, `AddressBook`,
  `knowledgeC`, **`TCC.db`** (permisos).
- **plist** (`Info.plist`: número de teléfono, IMEI).
- **Épocas**: Unix (1970), Mac (2001, a veces en nanosegundos) y WebKit
  (1601).
- Las filas **borradas** sobreviven en SQLite hasta un VACUUM: se encuentran
  con `strings` o `.recover`.
