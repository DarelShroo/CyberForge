## El móvil como evidencia

Casi todo el mundo lleva un móvil, y en él guarda casi toda su vida digital:
- mensajes, llamadas y contactos;
- fotos con ubicación;
- correo y redes sociales;
- historial de navegación;
- pagos y aplicaciones de empresa;
- datos de salud y desplazamientos.

En una investigación sobre lo que **hizo una persona**, el móvil suele ser la
fuente más rica.

En el caso práctico, María sospecha que un empleado ha vendido información a
la competencia. Sabe que el portátil corporativo está controlado, pero el
móvil, sobre todo si es personal, puede no tenerlo. Por eso, al llegar,
pregunta **qué dispositivos móviles tiene, personales y corporativos**, para
identificarlos como posibles evidencias.

### Por qué el forense móvil es distinto

- **Sistemas cerrados.** Android es en gran parte abierto; **iOS es cerrado**
  y está poco documentado, lo que dificulta interpretar su estructura y su
  sistema de ficheros.
- **Variedad.** Fabricantes, modelos y versiones cambian dónde y cómo se
  guardan los datos. Las herramientas tienen que actualizarse continuamente.
- **Cifrado y bloqueo.** Los móviles modernos cifran el almacenamiento:
  - iOS con *Data Protection*;
  - Android con cifrado basado en ficheros (FBE).

  Las claves dependen del código de desbloqueo. Sin él, muchos datos **no
  son recuperables**. El bloqueo puede llegar a impedir el análisis.
- **Estados BFU y AFU.**
  - **BFU** (*Before First Unlock*): recién encendido y nunca desbloqueado.
    Casi todo está cifrado.
  - **AFU** (*After First Unlock*): desbloqueado al menos una vez desde el
    arranque. Muchas claves están en memoria y se puede extraer mucho más.

  **Apagar un móvil en AFU lo devuelve a BFU**: es una pérdida irreparable.
- **Sincronización con la nube.** Una parte de la evidencia está en iCloud o
  en Google, y el móvil puede **recibir órdenes remotas**, incluido el
  **borrado remoto**.
- **Herramientas propias.** Son distintas de las de ordenador, aunque la
  **metodología es la misma**: identificación, adquisición, preservación,
  análisis y presentación.

### Componentes de interés forense

| Componente | Qué guarda | Volatilidad |
|---|---|---|
| Procesador (SoC) | Incluye el enclave seguro (Secure Enclave, TEE), que guarda las claves | — |
| ROM / firmware | Cargador de arranque y sistema | Persistente |
| **RAM** | Procesos, claves, datos en uso | **Muy volátil**: se pierde al apagar |
| **Memoria interna NAND** (*Not AND*, flash) | Sistema, aplicaciones y datos del usuario | Persistente: es la fuente principal |
| Tarjeta externa (SD, microSDXC) | Fotos, vídeos, copias | Persistente, a menudo sin cifrar |
| **SIM / eSIM** | ICCID, IMSI, a veces contactos y SMS antiguos | Persistente |
| Módem (*baseband*) | Comunicación con la red; el **IMEI** identifica el terminal | — |

Si el móvil está encendido, lo más volátil es la **RAM**. Lo habitual es que
el analista encuentre el móvil apagado, o que no pueda volcar su memoria, y
que la **memoria interna** sea la fuente práctica.

**Identificadores que se anotan:**
- **IMEI**: identifica el terminal;
- **IMSI** e **ICCID**: identifican la línea y la tarjeta;
- **número de teléfono** (MSISDN);
- número de serie;
- modelo;
- versión del sistema.
