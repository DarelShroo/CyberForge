## Secuencia de arranque y puertos de conexión

### Secuencia de arranque

Si se puede cambiar el **orden de arranque**, se puede iniciar el equipo con
**otro sistema operativo** (un USB creado con herramientas como **Rufus** o
un *live CD*). Ese sistema no tiene las medidas de seguridad del corporativo
y lee los ficheros del disco si no están cifrados. Por eso:

- El orden de arranque se **fija** (solo el disco interno) y se protege con
  la **contraseña de la BIOS/UEFI**, junto con el menú de arranque de un
  solo uso (F12…).
- Lo más eficaz es **deshabilitar los dispositivos externos** o canalizar la
  entrada y salida de información por **puntos controlados** de la red
  (**ordenadores frontera** o **aduana**).
- Objetivo: que los usuarios **no puedan manipular** la secuencia de
  arranque.

### Puertos inalámbricos y de red

Riesgos: conectarse a **wifi no controladas** (públicas, abiertas),
dispositivos **Bluetooth** o redes cableadas de terceros. El Bluetooth no es
solo audio: permite **intercambiar ficheros** (fuga e infección) y conectar
periféricos. Tenerlo activado sin necesidad **es un riesgo**.

La organización permite solo dos vías:

1. **Dispositivos controlados**: configurados según sus políticas (wifi,
   ethernet, Bluetooth).
2. **Redes públicas solo a través de un túnel** (VPN, HTTPS) como
   extensión de la red corporativa (teletrabajo, viajes), sin navegación
   libre fuera del túnel.

Si no se puede impedir técnicamente, se compensa con **vigilancia** y
respuesta rápida.

### USB y dispositivos extraíbles

Por norma general, **deshabilitados**: son una vía incontrolada de entrada
(infección) y salida (exfiltración) de información.

- Si un puesto los necesita (periféricos), la instalación de **drivers** la
  hacen los **administradores**, con **listas blancas** de dispositivos.
- Los dispositivos de intercambio autorizados se registran como **activos**
  con un **identificador único**.
- Dispositivos de ataque que conviene conocer:

| Dispositivo | Qué hace |
|:--|:--|
| **Rubber Ducky** | Se presenta como teclado y teclea órdenes a gran velocidad (*keystroke injection*) |
| **LAN Turtle** | Adaptador USB-Ethernet con acceso remoto oculto (puerta trasera de red) |
| **YARD Stick One** | Transceptor de radio sub-GHz para analizar o reproducir señales (mandos, alarmas) |
| **Keylogger** hardware | Entre teclado y equipo, registra lo que se escribe |
| **USB Killer** | Descarga eléctrica que destruye el puerto o la placa |

En Linux se controla con **USBGuard** (lista blanca por identificador) o
impidiendo que se cargue el controlador de almacenamiento:

```
# /etc/modprobe.d/no-usb-storage.conf
install usb-storage /bin/false
blacklist usb-storage

usbguard generate-policy > /etc/usbguard/rules.conf   # permitir solo lo conectado ahora
usbguard list-devices
```

En Windows, con directivas de grupo («Restricciones de instalación de
dispositivos») o el control de dispositivos del EDR.

### Estación de análisis y *air-gap*

- Una opción es permitir los USB **solo en un equipo aislado** de la red,
  dedicado a **analizar** los dispositivos. Tener USB activos en todos los
  equipos aumenta la probabilidad de **infección**, **fuga** y **accesos
  remotos** no controlados.
- El intercambio de información entre equipos **aislados** mediante un
  soporte externo (USB, disco portátil, CD) se llama ***air-gap***.
- Para intercambiar entre dominios de distinta clasificación existen
  **pasarelas** y **diodos de datos** (solo dejan pasar la información en un
  sentido). Son **dispositivos de protección de perímetro (DPP)**.
- Ninguna medida elimina el riesgo al 100 %: **Stuxnet** entró en una red
  aislada por USB.
- Hacen falta **procedimientos operativos** para los usos legítimos del USB
  en esos equipos: actualizaciones del sistema, firmas del antivirus…

> **Matiz al material.** En la autoevaluación, «tempetizar» se refiere a
> **TEMPEST**: la protección frente a la fuga de información por
> **emanaciones electromagnéticas**. No tiene nada que ver con el
> *air-gap*.

### Errores frecuentes

- Deshabilitar los USB en el sistema operativo y dejar la BIOS sin
  contraseña (caso de Mario).
- Dejar el Bluetooth «para los auriculares» en equipos con información
  sensible.
- Autorizar el USB «a todo el departamento de seguridad» en lugar de a los
  equipos que lo justifiquen según las reglas de la organización.

> **Resumen.** Orden de arranque fijo y protegido, conexiones solo
> controladas o por túnel, USB deshabilitados salvo lista blanca o estación
> de análisis aislada (*air-gap*), y procedimientos para el intercambio.
