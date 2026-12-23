## Validar el vector, solo contra DC-1

Tener una hipótesis sólida (versión compatible, requisitos cumplidos, CVE
bien documentado) no es lo mismo que tener una vulnerabilidad confirmada. La
validación es el momento en que se comprueba, contra el **único objetivo
autorizado** (DC-1, dentro de la red de laboratorio), que el vector funciona
de verdad.

### Dos caminos, mismo objetivo

- **[Metasploit](#/biblioteca/conceptos/metasploit)**: el módulo
  `exploit/unix/webapp/drupal_drupalgeddon2` encapsula la explotación de
  CVE-2018-7600 con las comprobaciones y los parámetros habituales de un
  módulo del *framework* (`RHOSTS`, `TARGETURI`, selección de *payload*). Usar
  un módulo mantenido reduce el margen de error respecto a repetir manualmente
  cada paso.
- **Prueba de concepto (PoC)**: también existen PoC públicas en Python o en
  una combinación de `curl` y datos de formulario que reproducen la misma
  idea sin pasar por Metasploit. Sirven para entender exactamente qué
  petición dispara el fallo, a cambio de más trabajo manual.

Ninguno de los dos caminos es «el bueno»: Metasploit es más rápido y fiable
para confirmar; una PoC manual enseña mejor el mecanismo interno. Para
**entender** Drupalgeddon2 conviene mirar ambos; para **validarlo** con
garantías, Metasploit es el camino recomendado en este reto.

### Qué demuestra una explotación correcta

Si el vector funciona, el resultado es **ejecución de código en el
servidor**, normalmente a través de una sesión de
[Meterpreter](#/biblioteca/conceptos/meterpreter) o de una shell de comandos.
La identidad bajo la que se ejecuta ese código **no es la tuya**: es la del
proceso del servidor web, típicamente el usuario de servicio `www-data`.

La comprobación es sencilla y no admite interpretación:

```
id
whoami
```

Si la salida de `id` muestra `uid=33(www-data) gid=33(www-data) …`, el acceso
inicial está confirmado con evidencia, no por suposición. Ese número, `33`,
es el identificador habitual del usuario `www-data` en sistemas Debian como
el que corre DC-1: coincide exactamente con lo esperado si el servidor web se
ejecuta con sus privilegios normales, ni más ni menos.

A partir de aquí empieza la fase siguiente del reto (enumeración local y
post-explotación), con una sesión de poco privilegio pero ya **dentro** del
sistema.

### El límite, de nuevo

Este vector se valida **una sola vez, contra DC-1**. El objetivo de esta
sección no es acumular una colección de comandos reutilizables: es entender
por qué funciona, demostrarlo con evidencia y documentarlo. Repetir el mismo
procedimiento contra cualquier otro Drupal sin autorización expresa es, al
margen de la técnica, un delito.

:::laboratorio
En el laboratorio [DC-1: acceso inicial](#/laboratorios/boot2root-foothold)
se registra la evidencia de esta validación (identidad obtenida, trazas del
módulo o de la PoC usada) como parte del informe del reto.
:::
