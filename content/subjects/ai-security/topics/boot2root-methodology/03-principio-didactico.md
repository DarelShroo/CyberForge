## El principio didáctico: razonar, no solo ejecutar

El objetivo de la Práctica 4 **no** es ejecutar una herramienta y copiar su salida. Es recorrer, en cada decisión, esta cadena:

1. **Hipótesis.** Qué crees que ocurre y por qué («este servicio podría ser vulnerable porque su versión es antigua»).
2. **Evidencia.** Qué datos concretos recoges para sostenerla o refutarla (salidas, cabeceras, respuestas, capturas).
3. **Interpretación.** Qué significan esos datos; una salida no se explica sola.
4. **Validación.** Cómo lo contrastas por un segundo camino, para no fiarte de una única fuente.
5. **Causa técnica.** Por qué ocurre realmente: qué componente falla y qué mecanismo lo permite.
6. **Documentación.** Dejar constancia reproducible de lo hecho.
7. **Defensa.** Qué control lo habría evitado o detectado.

### Un ejemplo sin herramientas

Imagina que la enumeración muestra una aplicación web con un número de versión. Tu **hipótesis** es que esa versión tiene un fallo conocido. La **evidencia** es la versión y la fuente de donde la sacaste. La **interpretación**: ¿es una versión exacta o una estimación? La **validación**: ¿otra fuente (un fichero publicado, el comportamiento de la aplicación) la confirma? La **causa técnica** exige que entiendas qué falla en esa versión, no solo que exista un identificador de vulnerabilidad ([CVE](#/biblioteca/conceptos/cve)). La **defensa** puede ser actualizar, filtrar o aislar.

Quien se salta los pasos 3 a 5 y pasa directo a ejecutar un exploit consigue, como mucho, un acceso. No consigue entender nada que pueda explicar al cliente.

### El papel de la IA

En esta unidad trabajas con un asistente local. La regla es simple: **la IA es asistente, no sustituto del razonamiento**. Puede proponer hipótesis, resumir salidas largas o sugerir qué mirar después, pero cada propuesta pasa por tus pasos 2 a 4 antes de convertirse en conclusión. Un modelo puede equivocarse con total seguridad (lo que se conoce como [alucinación](#/biblioteca/conceptos/alucinacion)), y la responsabilidad de lo que se ejecuta y se afirma es tuya, bajo el control humano del que hablaba la Práctica 3 ([human-in-the-loop](#/biblioteca/conceptos/human-in-the-loop)).

:::precision Una herramienta no es una prueba
Que un escáner marque algo como «vulnerable» es un indicio, no una demostración. Se convierte en evidencia cuando puedes explicar qué comprobó, qué respondió el objetivo y por qué esa respuesta implica el fallo.
:::
