## Adquisición y análisis

Una vez identificada la evidencia, el analista se plantea:
- ¿Tengo alguna **limitación** para la recogida?
- ¿Qué **sistema operativo** y qué **sistema de ficheros** usa?
- ¿En qué **formato** y **dónde** almacena los registros?
- ¿Tengo algún **reto legal**, físico, de estándares propietarios o de
  otro tipo?

### Riesgos

| Tipo | Riesgo |
|---|---|
| **Técnicos** | Sistemas operativos y de ficheros cerrados o sin documentar. Dificultad para llegar a los datos concretos que interesan. Conectores e interfaces no estándar. Falta de mecanismos de seguridad que **impidan el borrado** de eventos o evidencias |
| **Organizativos** | Poca capacidad para estandarizar el proceso. Dificultad para formar a nuevos miembros del equipo |
| **Legales** | Acceso a información sensible (datos médicos, biométricos, personales) de personas ajenas a la investigación. Falta de base legal o de precedentes para admitir ciertas evidencias en un juicio |

Un ejemplo: un altavoz con varios usuarios. Separar los datos del
sospechoso de los de su familia en un sistema cerrado no es sencillo. Y al
intentarlo se puede acceder, sin querer, a datos personales de terceros.

### De menos a más invasivo

1. **Fuentes indirectas**: la app del móvil, la nube del fabricante, el
   router y el concentrador.
2. **Interfaces del propio dispositivo**:
   - la web de administración;
   - las exportaciones que permita;
   - la tarjeta SD;
   - servicios de red abiertos como telnet o SSH, si los hay y su uso está
     autorizado.
3. **Puertos de depuración** de la placa:
   - **UART** (consola serie, a menudo con una shell de root);
   - **JTAG** y SWD (lectura de la memoria).
4. **Lectura directa del chip**: una pinza sobre la flash SPI o desoldarla
   (*chip-off*).

Cada paso arriesga más la integridad. Por eso se documenta todo y se
calculan hashes de lo que se extrae.

### Análisis de firmware

Cuando no se sabe cómo funciona un dispositivo, se estudia su
**firmware**. Puede venir de la web del fabricante, de una actualización
capturada o de un volcado de la flash. Estudiarlo **sin ejecutarlo** se
llama **análisis estático**. Ejecutarlo en el aparato o en un emulador
(QEMU, Firmadyne) para observarlo es **análisis dinámico**.

Pasos habituales del análisis estático:

1. **Integridad**: hash del fichero tal como se obtuvo.
2. **Identificación**:
   - `file` reconoce cabeceras como **uImage** de U-Boot (arquitectura,
     sistema y compresión);
   - `binwalk` busca **firmas** en todo el fichero: núcleo comprimido,
     sistemas de ficheros, certificados.
3. **Entropía**:
   - `binwalk -E` dibuja la entropía por bloques;
   - cerca de **8 bits por byte** (1 normalizada), los datos están
     **comprimidos o cifrados**;
   - si `binwalk` no encuentra ninguna firma y la entropía es plana y
     máxima, el firmware está **cifrado**: sin la clave no se extrae nada, y
     hay que ir al dispositivo, a la app o a la nube.
4. **Extracción**:
   - `binwalk -e`, o `dd` hasta el desplazamiento y la herramienta del
     sistema de ficheros;
   - sistemas típicos en IoT: **SquashFS** (de solo lectura, con
     `unsquashfs`), JFFS2 y UBIFS (para flash, con escritura), CramFS.
5. **Revisión** del sistema extraído:
   - versión del sistema (normalmente **Linux** con **BusyBox**);
   - **cuentas** en `etc/passwd` y `etc/shadow`, con el algoritmo del hash
     y las contraseñas de fábrica;
   - **servicios** que lanza el arranque (`etc/inittab`,
     `etc/init.d/rcS`);
   - **secretos** en claro: claves, certificados, tokens de la nube;
   - dónde escribe los **registros**.

     `firmwalker` automatiza esta búsqueda.

Además de orientar la búsqueda forense, este análisis descubre
vulnerabilidades: telnet sin contraseña, RTSP sin autenticación,
contraseñas por defecto o claves compartidas por todos los aparatos.
