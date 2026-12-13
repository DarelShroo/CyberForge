## El IoT como fuente de evidencias

María llega a la escena de un caso y encuentra el portátil y el móvil del
sospechoso. Pero hay más cosas que pueden contar lo que pasó:
- el **reloj inteligente**;
- el sistema del **coche eléctrico** del garaje;
- el **altavoz**;
- la **cámara** de la entrada;
- incluso pequeños **electrodomésticos**.

Son dispositivos del **Internet de las cosas** (IoT, *Internet of Things*):
objetos con sensores, conectividad y un pequeño ordenador que recogen datos
del entorno y los envían a otros sistemas.

### Oportunidades y problemas

- **Oportunidad.** Cada dispositivo guarda poco, pero la **agregación** de
  muchas piezas pequeñas da una visibilidad sin precedentes, por ejemplo:
  - **localización** (reloj, coche, móvil);
  - **actividad** (pulsómetro, pasos, cerraduras, luces, consumo
    eléctrico);
  - **presencia** (cámaras, sensores de movimiento, termostato);
  - **relaciones** (asistentes de voz, timbres).

  Se ha hablado de una «era dorada» del forense: nuestras vidas conectadas
  dejan rastros por todas partes.
- **Problema.**
  - Los dispositivos tienen **interfaces y capacidades muy limitadas** de
    almacenamiento y proceso.
  - Usan sistemas cerrados y sin documentar, y formatos propios.
  - Muchos no guardan casi nada en local.

### Dónde están los datos de un dispositivo IoT

Casi nunca está todo en el aparato. Un ecosistema IoT tiene cuatro capas, y
el analista debe buscar en todas:

| Capa | Ejemplos | Qué puede guardar |
|---|---|---|
| **Dispositivo** | Cámara, bombilla, pulsera, sensor | Firmware, configuración, registros recientes, tarjeta SD, memoria flash |
| **Concentrador o puente** (*hub*, *bridge*, *gateway*) | Puente Zigbee, router, centralita domótica | Dispositivos emparejados, eventos de todos ellos, registros DHCP |
| **Aplicación** en el móvil o el ordenador | App del fabricante | Cuenta, dispositivos, histórico, notificaciones, tokens; se extrae como en AFI02 |
| **Nube** del fabricante | Servicio del fabricante | Histórico completo, vídeos, ubicaciones; se obtiene con orden judicial o con las credenciales del usuario, como en AFI03 |

La **red** también es fuente de evidencias: tráfico, registros del router,
DNS. Además, cada dispositivo es un posible **punto de entrada** de un
atacante, como muestra la botnet Mirai, que infectó cámaras y grabadores
con contraseñas de fábrica.

### No hay aún una metodología propia

- No existe una metodología ni un marco **específicos** y aceptados para el
  forense de IoT, tampoco de la Unión Europea. Se aplican las metodologías
  generales (las mismas fases, sin añadir ninguna), aunque no siempre
  encajan con la enorme diversidad de dispositivos.
- Las herramientas específicas existen, pero están en un estado **muy
  inicial**. En la práctica se combinan:
  - herramientas de **firmware** (binwalk, firmwalker, unblob, Ghidra);
  - de **hardware** (UART, JTAG, lectores SPI);
  - las forenses de **móvil y nube**.
- Las fases más afectadas son la **identificación** y la **adquisición**.
