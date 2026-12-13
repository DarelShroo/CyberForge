La noche del 4 al 5 de diciembre hubo un **corte de luz** en el almacén de
**Logística Duero** y desapareció material. La **cámara IP** de la puerta
(VigiCam C200) no subió vídeo útil a la nube del fabricante.

Nadie sabe cómo funciona la cámara por dentro: qué sistema usa, qué servicios
abre ni qué cuentas tiene. Lo primero es estudiar su **firmware**, descargado
de la web del fabricante. Así sabrás dónde, qué y cómo buscar. También tienes:
- el firmware de la **bombilla inteligente** de la entrada;
- el **registro** de la tarjeta SD de la cámara.

Tu trabajo:

1. **Preservar.** Registra el SHA-256 de las tres evidencias antes de nada.
2. **Estructura del firmware.** Arquitectura, sistema operativo, núcleo y
   dónde empieza el sistema de ficheros raíz.
3. **Cuentas.** Extrae el sistema de ficheros y averigua qué cuentas tienen
   contraseña y si alguna es la de fábrica.
4. **Servicios y secretos.** Qué arranca la cámara y qué credenciales lleva
   escritas.
5. **La bombilla.** ¿Por qué no se puede sacar nada de su firmware?
6. **Cronología.** El registro de la SD tiene horas de 1970. Corrígelas.

Herramientas: `sha256sum`, `file`, `binwalk`, `dd`, `unsquashfs`, `strings`,
`xxd` y `grep`. Es lo mismo que pide la tarea de la unidad con firmwares
reales.

**Cómo se comprueba.**
- Tus hallazgos de `/root/caso/informe.txt` y `/root/caso/hashes.sha256` se
  comparan con lo que contienen de verdad las evidencias.
- Se busca bajo `/root/caso` el sistema de ficheros extraído, que debe
  coincidir con el del firmware.
- Se verifica que los originales siguen intactos.
