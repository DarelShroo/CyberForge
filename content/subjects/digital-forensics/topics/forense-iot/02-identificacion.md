## Identificación y preservación

La identificación es la fase que **más cambia**. El gran reto es reconocer
**todos** los dispositivos IoT presentes: muchos no lo parecen (un enchufe,
una bombilla, un termostato) y otros están ocultos o lejos.

### Preguntas de la identificación

Para cada dispositivo, el analista se pregunta:

1. **¿Cómo interactúa con su entorno?** Qué sensores tiene, con qué se
   comunica (wifi, Bluetooth, Zigbee, Z-Wave, móvil) y quién lo controla.
2. **¿Qué tipo de datos recoge?** Imagen, audio, posición, actividad,
   consumos, accesos.
3. **¿Aportan esos datos algo a la investigación?**

Con las respuestas se decide si es una evidencia válida. Es una **buena
práctica anotar todas las posibles evidencias**, aunque luego se descarten:
nunca se sabe cuál acabará siendo relevante.

### Cómo encontrarlos

- **Inspección visual**, con fotografías y un croquis de la escena.
- La **lista de dispositivos del router** o del punto de acceso: clientes
  DHCP con sus direcciones MAC. El prefijo de la MAC (OUI) indica el
  fabricante.
- Los **concentradores** y las **apps** del móvil del usuario, que listan
  todo lo emparejado.
- **Escaneo pasivo** de wifi, Bluetooth y Zigbee para ver qué emite.
- Las **facturas y cuentas** de servicios del fabricante.

### Preservar sin perder datos

| Riesgo | Medida |
|---|---|
| Muchos guardan los registros **solo en RAM** o en un búfer circular | No apagar ni reiniciar sin valorar qué se pierde. Documentar el estado (luces, pantalla) |
| La **nube** puede borrar o sobrescribir el histórico, o el sospechoso puede borrarlo a distancia | Pedir la **conservación** al fabricante cuanto antes y aislar el dispositivo de la red (bolsa de Faraday, o desconectar el router si se ha documentado antes) |
| La **batería** se agota y el reloj pierde la hora | Alimentación externa. Anotar la hora del dispositivo frente a una hora fiable |
| La tarjeta SD o la memoria se **sobrescriben** con eventos nuevos | Retirar la SD y hacer una copia forense con bloqueador de escritura |
| **Datos de terceros** (vecinos, otros usuarios del hogar) | Limitar la recogida a lo necesario y respetar la autorización judicial |

Como siempre: cadena de custodia desde el primer momento, con fotografía,
etiqueta, número de serie, MAC, firmware y estado.
