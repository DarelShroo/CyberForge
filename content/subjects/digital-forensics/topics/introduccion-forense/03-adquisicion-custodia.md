## Adquisición, preservación y cadena de custodia

### Orden de volatilidad

Cada fuente vive un tiempo distinto: la RAM desaparece al apagar y un USB
guardado dura años. Se adquiere **de lo más volátil a lo menos volátil**
(RFC 3227):

1. Registros y caché de la CPU.
2. Memoria RAM, tabla de procesos, conexiones de red, tabla ARP y de rutas,
   usuarios conectados, ficheros temporales y *swap*.
3. Discos.
4. Registros remotos y datos de monitorización.
5. Configuración física y topología de la red.
6. Soportes de archivo (copias, CD, cintas).

En la práctica, los registros de la CPU no se pueden capturar con
herramientas forenses. Lo primero **realista** es la **RAM**, que guarda:
- procesos, incluidos los que el atacante ha ocultado o borrado del disco;
- conexiones activas;
- órdenes tecleadas;
- claves de cifrado;
- *malware* que solo vive en memoria (*fileless*).

### En vivo o en frío

| | Adquisición en vivo (*live*) | Adquisición en frío (*dead*) |
|---|---|---|
| Cuándo | Equipo encendido: hay datos volátiles, cifrado de disco abierto, servidores que no pueden pararse | Equipo apagado o tras capturar lo volátil |
| Ventaja | Obtiene memoria, procesos, conexiones y claves | No altera nada si se usa un bloqueador de escritura |
| Riesgo | Cada orden altera algo de la memoria: se usan herramientas fiables, se documentan y se minimiza la huella | Se pierde lo volátil |

¿Apagar o desconectar de la corriente?
- Apagar «limpio» ejecuta scripts que pueden borrar rastros (un *malware*
  puede tener un disparador al apagar).
- Desenchufar conserva el disco tal cual, pero pierde la memoria.

La regla general es **capturar primero lo volátil** y decidir después según
el caso, documentando la decisión.

**Herramientas de memoria:**
- **LiME** y **AVML** en Linux;
- **WinPmem**, **DumpIt** o **FTK Imager** en Windows.

Un binario que el atacante borró del disco **sigue accesible** mientras su
proceso viva: en Linux, en `/proc/<PID>/exe`.

### Copia forense

- Es una **copia bit a bit** de todo el soporte, incluido el espacio sin
  asignar, donde quedan los ficheros borrados. Una copia de ficheros no
  sirve.
- Se usa un **bloqueador de escritura** (*write blocker*), por hardware o
  por software, para que el sistema del analista no modifique el original.
- Herramientas: `dd`, `dc3dd` y `dcfldd` (calculan el hash mientras
  copian), **FTK Imager**, `ewfacquire` y clonadoras hardware.
- **Formatos**:
  - **raw** (`.dd`, `.img`): el contenido tal cual;
  - **E01** (EnCase/EWF): comprimido, con metadatos y hash interno;
  - AFF4.

**Hash y verificación:**
- Se calcula una **función resumen** del original y de la copia. Si
  coinciden, la copia es idéntica. Cualquier cambio de un bit cambia el hash.
- Hoy se usa **SHA-256**. MD5 y SHA-1 tienen colisiones conocidas: se
  aceptan como apoyo, no como única garantía.
- El hash se anota en la hoja de custodia y en el acta.
- Se trabaja **siempre sobre copias**, nunca sobre el original. Lo habitual
  es hacer dos copias: una de trabajo y otra de respaldo.

### Cadena de custodia

La **cadena de custodia** es el procedimiento que garantiza que **lo
analizado es exactamente lo que se recogió**. Documenta quién, cuándo,
dónde, cómo y por qué ha tenido la evidencia en cada momento. **Cada persona
que toca la evidencia**, aunque solo la analice sin modificarla, es un
**eslabón** que debe constar.

**Elementos mínimos:**

1. **Identificación unívoca**: tipo, marca, modelo, capacidad, número de
   serie, precinto, fotografía.
2. **Preservación**: hash, bolsa antiestática o precinto, condiciones de
   almacenamiento.
3. **Marca de tiempo** de la recogida y quién la hace.
4. **Ubicación física** en cada momento y responsable.
5. **Documentación y registros de control**: cada traspaso con fecha, hora,
   quién entrega, quién recibe y motivo.

Si la cadena de custodia no se preserva, la evidencia **puede ser
impugnada**.

- El debate se centra en la **fiabilidad** de la prueba, no en su
  **validez**: una cadena irregular no anula por sí misma la prueba, pero
  permite cuestionar que sea la misma.
- Según la jurisprudencia del Tribunal Supremo, para alegar una ruptura
  relevante no bastan dudas genéricas: hay que precisar **en qué momento,
  por qué actuación y en qué medida** se interrumpió la cadena.

### El maletín del analista

**Hardware:**
- clonadoras y adaptadores para todas las interfaces (SATA, IDE, SAS, NVMe,
  M.2, USB);
- cables y conectores;
- bloqueadores de escritura;
- destornilladores y herramientas de apertura;
- discos de destino limpios (borrados de forma segura) y con capacidad de
  sobra.

**Conservación:**
- bolsas antiestáticas y de Faraday (para móviles);
- precintos numerados;
- etiquetas;
- formularios de custodia;
- cámara de fotos.

**Software:** en un portátil o un disco externo propios, nunca instalado en
el equipo investigado:
- herramientas de adquisición;
- distribuciones forenses arrancables (CAINE, Tsurugi, SIFT);
- herramientas de análisis de registros.
