## Artefactos y herramientas

### Herramientas

| Tipo | Herramientas |
|---|---|
| Manual | Cámara y trípode, Project-A-Phone, EDEC Eclipse |
| Lógica y sistema de ficheros | **Cellebrite UFED** y Physical Analyzer, **Magnet ACQUIRE** y **AXIOM**, Oxygen Forensic, MOBILedit, Belkasoft, FTK. Libres: `libimobiledevice` (`idevicebackup2`, `ideviceinfo`), `adb`, Andriller |
| Procesado libre | **iLEAPP** (iOS), **ALEAPP** (Android), Autopsy |
| Física (Hex Dump / JTAG) | Cellebrite UFED Physical, XACT, RIFF Box, Easy JTAG |
| Chip-off | Estaciones de desoldadura (iSesamo, FEITA), lectores de NAND/eMMC |

El hardware incluye:
- herramientas de apertura;
- cables y conectores específicos: Lightning, USB-C, microUSB, conectores
  de prueba JTAG;
- bolsas de Faraday;
- baterías.

Las *suites* no solo extraen: **interpretan** las bases de datos y presentan
los resultados.

### Dónde están los datos: SQLite y plist

La mayoría de las aplicaciones guardan sus datos en bases **SQLite** y en
ficheros de propiedades (**plist** en iOS, XML en Android).

| Dato | iOS | Android |
|---|---|---|
| SMS/iMessage | `sms.db` (tablas `message`, `handle`, `chat`) | `mmssms.db` |
| Llamadas | `CallHistory.storedata` (`ZCALLRECORD`) | `calllog.db` |
| Contactos | `AddressBook.sqlitedb` | `contacts2.db` |
| Fotos y su ubicación | `Photos.sqlite` y metadatos EXIF | `external.db` y EXIF |
| Uso de aplicaciones y del dispositivo | `knowledgeC.db`, Biome | `usagestats` |
| **Permisos concedidos a apps** | `TCC.db` (tabla `access`: servicio, app, decisión) | `runtime-permissions.xml`, `packages.xml` |
| Número de teléfono e identificadores | Copia de seguridad: `Info.plist` (Phone Number, IMEI, Product Type) | `telephony.db`, ajustes |
| WhatsApp | `ChatStorage.sqlite` | `msgstore.db` (cifrado en las copias) |

### Fechas: cuidado con las épocas

Cada sistema cuenta el tiempo desde una fecha distinta:

| Formato | Época | Ejemplo |
|---|---|---|
| Unix | 1970-01-01, en segundos o en **milisegundos** (Android) | 1765249200 |
| **Mac Absolute Time** (Cocoa/Core Data) | **2001-01-01**, en segundos o en **nanosegundos** (`sms.db` reciente) | 786942000 |
| WebKit/Chrome | 1601-01-01, en microsegundos | — |

En `sqlite3`, una fecha Mac en nanosegundos se convierte así:

```sql
SELECT datetime(date/1000000000 + 978307200, 'unixepoch') FROM message;
```

Los 978307200 segundos son la distancia entre 1970 y 2001.

### Registros borrados en SQLite

Al borrar una fila, SQLite marca su espacio como libre (la *freelist* o los
huecos de la página), pero **no lo sobrescribe** salvo que esté activado
`secure_delete` o se haga `VACUUM`. Los datos quedan en el fichero:
- `strings` o un editor hexadecimal los encuentran;
- el comando `.recover` de `sqlite3` reconstruye filas recuperables;
- también ayudan las herramientas específicas.

El fichero **WAL** (`-wal`) puede guardar además versiones recientes de las
páginas. Hay que copiarlo junto con la base de datos.

### Permisos y consentimiento

`TCC.db` en iOS, y los permisos en tiempo de ejecución en Android, registran
**qué aplicación tiene acceso a qué recurso**: cámara, micrófono, contactos,
fotos, ubicación. En iOS, cada acceso protegido muestra un **diálogo
explícito** la primera vez. Que el permiso esté concedido indica que el
usuario aceptó ese diálogo, aunque no siempre fuera consciente de para qué.

En el análisis interesa:
- detectar aplicaciones con permisos desproporcionados (una linterna con
  acceso al micrófono);
- saber si el usuario los revocó.
