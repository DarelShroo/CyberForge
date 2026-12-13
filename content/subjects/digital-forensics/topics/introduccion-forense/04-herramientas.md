## Herramientas de análisis

| Tipo de evidencia | Herramientas |
|---|---|
| Memoria RAM | **Volatility** (2 y 3), MemProcFS |
| Discos y sistemas de ficheros | **The Sleuth Kit** y **Autopsy** (libres); EnCase, FTK, Magnet AXIOM, X-Ways (comerciales) |
| Móviles | Cellebrite, Oxygen, MOBILedit, ALEAPP/iLEAPP (libres) |
| Líneas temporales | `mactime`, **Plaso** (`log2timeline`), Timeline Explorer |
| Registros (*logs*) | `grep`, `cut`, `awk`, `jq` (Unix); PowerShell (Windows); hojas de cálculo; SIEM (Splunk, Elastic); Graylog, GoAccess |
| Recopilación rápida (*triage*) | KAPE, Velociraptor, UAC |
| Distribuciones | SIFT Workstation (SANS), CAINE, Tsurugi |

### Volatility: análisis de memoria

Volatility analiza un **volcado de RAM** sin ejecutarlo.

- **Volatility 2** (Python 2, la que usa la tarea de la unidad) necesita
  indicar el **perfil** del sistema operativo. `imageinfo` lo sugiere.
- **Volatility 3** (Python 3, la actual) detecta el sistema con tablas de
  símbolos y nombra los *plugins* por sistema: `windows.pslist`,
  `linux.pslist`…

| Pregunta | Volatility 2 | Volatility 3 |
|---|---|---|
| ¿Qué sistema es? | `imageinfo`, `kdbgscan` | `windows.info` |
| ¿Qué procesos había? | `pslist`, `pstree` | `windows.pslist`, `windows.pstree` |
| ¿Hay procesos ocultos o terminados? | `psscan` (busca estructuras, no la lista enlazada) | `windows.psscan` |
| ¿Con qué línea de órdenes se lanzaron? | `cmdline` | `windows.cmdline` |
| ¿Qué tecleó el atacante en la consola? | `cmdscan`, `consoles` | `windows.cmdscan`, `windows.consoles` (según la versión) |
| ¿Qué conexiones había? | `netscan` (Vista+), `connections`/`sockets` (XP) | `windows.netscan` |
| ¿Hay código inyectado? | `malfind` | `windows.malfind` |
| ¿Qué DLL y ficheros abiertos? | `dlllist`, `handles`, `filescan` | `windows.dlllist`, `windows.handles`, `windows.filescan` |
| Extraer un ejecutable o fichero | `procdump`, `dumpfiles` | `windows.pslist --dump`, `windows.dumpfiles` |

**Flujo típico:**

1. Identificar el sistema.
2. Listar los procesos y buscar anomalías:
   - nombres parecidos a los del sistema (`scvhost.exe`);
   - padres extraños (un `cmd.exe` hijo de un servidor web);
   - rutas en carpetas temporales.
3. Ver sus líneas de órdenes y sus conexiones: IP remotas, puertos.
4. Extraer lo sospechoso y analizarlo:
   - `strings` y **FLOSS**, que además saca cadenas ofuscadas;
   - el hash en servicios de reputación;
   - una *sandbox*.
5. Ordenar los hechos en el tiempo: los procesos tienen hora de creación.

### The Sleuth Kit: discos sin montarlos

Analiza la imagen **directamente**, sin montarla. Montar un sistema de
ficheros puede modificarlo (fechas de acceso, diario).

| Orden | Para qué |
|---|---|
| `mmls imagen` | Tabla de particiones y sus desplazamientos |
| `fsstat imagen` | Información del sistema de ficheros |
| `fls -r imagen` | Lista recursiva de ficheros; `-d` solo los **borrados** (marcados con `*`) |
| `istat imagen inodo` | Metadatos de un inodo: tamaño, propietario, **marcas MACB**, hora de borrado, bloques |
| `icat imagen inodo` | Contenido de un inodo, también de un fichero borrado si sus bloques no se han reutilizado |
| `fls -r -m / imagen` + `mactime -b … -d -y` | **Línea temporal**: un *bodyfile* con todas las marcas, ordenado por fecha |

**Por qué se recupera un fichero borrado.** Borrar solo marca el inodo y los
bloques como libres. Los datos siguen en el disco hasta que otro fichero los
sobrescribe. Por eso la copia forense debe ser bit a bit y por eso se adquiere
cuanto antes. El *carving* (`foremost`, `photorec`) recupera ficheros por sus
cabeceras cuando ya no queda ni el inodo.

### Marcas de tiempo MACB

| Letra | Marca | Cambia cuando… |
|---|---|---|
| **M** | *Modified* | se modifica el **contenido** |
| **A** | *Accessed* | se **lee** (muchos sistemas lo actualizan poco: `relatime`) |
| **C** | *Changed* | cambian los **metadatos** del inodo: permisos, propietario, nombre. En NTFS, la C es la modificación de la entrada de la MFT |
| **B** | *Born* | se **crea** el fichero (ext4 `crtime`, NTFS `$STANDARD_INFORMATION`) |

Cuidados con las marcas de tiempo:
- Siempre hay que expresar las horas en **UTC**, o indicar la zona horaria,
  y anotar el desfase del reloj del equipo frente a una hora fiable.
- Un atacante puede falsificar las marcas (*timestomping*). Se detecta al
  cruzar fuentes: por ejemplo, en NTFS `$STANDARD_INFORMATION` frente a
  `$FILE_NAME`, o con los registros.

### Trabajar con registros

En la nube y en los servidores la evidencia principal son los **registros**.
Cada entrada lleva su marca de tiempo. Con unas pocas órdenes se responde a
mucho:

```sh
grep 'Failed password' auth.log | awk '{print $(NF-3)}' | sort | uniq -c | sort -nr   # IP que más fallan
grep 'Accepted' auth.log                                                                # quién entró, cuándo y desde dónde
```

Para grandes volúmenes se indexan en un SIEM y se correlacionan con otras
fuentes: cortafuegos, proxy, EDR.
