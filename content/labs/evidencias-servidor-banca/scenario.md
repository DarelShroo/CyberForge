Una **entidad financiera** ha sufrido un incidente: varios sistemas internos
se han caído y hay movimientos de dinero que nadie reconoce. Uno de los
servidores implicados es **srv-banca-02**, que **sigue encendido**. La
entidad quiere apagarlo cuanto antes.

Eres la analista forense del equipo de respuesta (DFIR). Tienes dos
fuentes:

- **el servidor vivo** (el contenedor). Lo que solo existe en memoria
  desaparecerá al apagarlo: procesos, conexiones y, sobre todo, un binario
  que ya se ha borrado del disco;
- **la imagen de su disco**, `/evidencias/entrada/disco-srv.img`, que el
  técnico de guardia extrajo y precintó. La etiqueta está en
  `etiqueta.txt`.

Tu trabajo es seguir la metodología completa:

1. **identificación**;
2. **adquisición**, por **orden de volatilidad**;
3. **preservación**, con hash y **cadena de custodia**;
4. **análisis**, con recuperación de ficheros borrados y **línea temporal**;
5. **presentación**: el informe que responde a qué pasó, dónde, quién,
   cuándo y cómo.

Todo va en `/root/caso` (consulta `/root/LEEME.txt`).

**Reglas forenses.**
- La evidencia original **no se toca**: se trabaja sobre una copia
  verificada.
- Cada paso queda documentado.
- Las fechas se expresan en **UTC**.

**Cómo se comprueba.**
- Se compara el SHA-256 de tus ficheros con las huellas que se guardaron al
  preparar el escenario: la imagen original, el binario que solo vive en
  memoria y el instalador borrado.
- Se revisan los campos de la hoja de custodia y del informe.
- Se verifica que la imagen original **sigue intacta**. Si la modificas, la
  evidencia queda invalidada: reinicia el laboratorio.
