## Recopilación de evidencias

Una **evidencia** es una información que, sola o combinada con otra, sirve
para probar algo. La referencia de facto para recogerlas es la **RFC 3227**
(*Guidelines for Evidence Collection and Archiving*, 2002). Hoy se
complementa con la ISO/IEC 27037 y, en España, con la UNE 71506.

### Principios

- Obtener una imagen del sistema **tan precisa como sea posible**.
- Tomar **notas detalladas**, con fechas y horas, indicando si son locales o
  UTC.
- **Minimizar los cambios** en la información y apartar a quien pueda
  provocarlos.
- Ante el dilema entre recoger y analizar, primero **recoger** y después
  analizar.
- Seguir el **orden de volatilidad**, de mayor a menor.
- Cada dispositivo puede requerir un método de recogida distinto.

### Orden de volatilidad

1. Registros y contenido de la caché.
2. Tabla de rutas, caché ARP, tabla de procesos, estadísticas del núcleo y
   memoria.
3. Información temporal del sistema.
4. Disco.
5. Registros (logs) del sistema.
6. Configuración física y topología de la red.
7. Documentos.

En la práctica: `ps`, `ss`, `ip neigh` e `ip route` y un volcado de memoria
(AVML o LiME en Linux; WinPmem o DumpIt en Windows) **antes** de apagar o
intervenir. Después, la copia del disco.

### Lo que hay que evitar

- **Apagar** el equipo antes de recoger lo volátil.
- **Fiarse de los programas del sistema**: pueden estar sustituidos por el
  atacante (un *rootkit*). Se usan herramientas propias desde un medio de
  solo lectura.
- Ejecutar programas que cambien las **fechas de acceso** de todos los
  ficheros, como un antivirus o un `grep -r` sobre todo el disco montado en
  escritura.

### Privacidad

- Se pide **autorización por escrito** a quien corresponda. Suele firmarse
  un **acuerdo de no divulgación** (NDA), porque la información puede ser
  secreta o contener datos de clientes.
- No se entra en la privacidad de las personas sin justificación, ni en
  ficheros personales, salvo que haya indicios suficientes.
- Quien recoge datos personales de forma indiscriminada es, en la jerga, un
  **«Diógenes del dato»**. Además de ser mala práctica, choca con el
  principio de minimización del RGPD.

### Procedimiento de recolección

Debe ser detallado, sin ambigüedades, y dejar las mínimas decisiones al
momento. Al principio no se sabe si hay incidente (no todo evento lo es),
así que se recoge **todo lo sospechoso**:
- explorar todos los dispositivos potencialmente afectados;
- capturar todas las evidencias posibles de cada uno;
- no descartar nada aparentemente inútil;
- **detallar cada tarea**: algunas interfieren con los datos;
- anotar la **secuencia temporal** de las acciones;
- mantener la **cadena de custodia** desde la recogida hasta la entrega;
- documentar las conclusiones de la recogida;
- tras el análisis, y una vez constatado si hace falta conservarlos,
  **descartar los datos inútiles**.

**Transparencia.** Los métodos deben ser **conocidos, reproducibles y
contrastados**, de forma que no alteren la información al recogerla. La
mayor parte del trabajo busca información con **valor legal**, y un método
dudoso invalida la prueba.

### Pasos

1. **¿Dónde está la evidencia?** Qué sistemas están implicados.
2. Qué es relevante. En caso de duda, mejor mucho que poco.
3. Fijar el **orden de volatilidad** de cada sistema.
4. Recoger según ese orden.
5. Comprobar la **sincronización del reloj** del sistema.
6. Preguntarse, sobre la marcha, qué más puede ser evidencia.
7. **Documentar** cada paso.
8. **No olvidar a las personas**: quién estaba, qué hacía, qué vio, cómo
   reaccionó. Es el paso que más se olvida.
