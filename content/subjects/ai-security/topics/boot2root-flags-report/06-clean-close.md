## Cierre limpio

Al terminar, el entorno debe quedar como estaba: sin servicios abiertos que tú dejaste, sin túneles y sin un agente listo para actuar. El cierre limpio es **obligatorio** en la práctica y se evidencia: no basta con decir que se hizo.

### Los pasos, en orden

1. **Detener el servidor MCP** de Kali. Es lo que da herramientas al agente; sin él, el agente ya no puede actuar.
2. **Cerrar el túnel SSH inverso** en el anfitrión. Corta el acceso de la máquina de ataque al modelo local.
3. **Detener el SSH temporal de Kali**, abierto solo para la práctica.
4. **Comprobar los puertos** con `ss -tlnp`: ya no debe haber nada escuchando en el 22 de Kali, en el 5000 del servidor MCP ni en el 11434 del modelo local (o el puerto equivalente del servidor de modelos que hayas usado).
5. **Verificar el estado final** y guardar la evidencia: la salida de la comprobación y el estado de los servicios.

El orden importa: primero se retira la capacidad de actuar (MCP), luego los canales (túnel y SSH) y al final se comprueba. Si compruebas antes de cerrar, la evidencia no vale.

### Qué mostrar como evidencia

- La salida de `ss -tlnp` **antes** del cierre (para ver qué estaba abierto) y **después**.
- El estado de los servicios detenidos.
- La hora, para vincular el cierre al fin de la práctica.

Leer bien la salida es parte de la prueba. Con `-t` se listan los sockets TCP, `-l` los que están en escucha, `-n` en formato numérico y `-p` el proceso. Si tras el cierre aparece algún puerto de la lista, hay algo sin cerrar: averigua qué proceso es antes de dar la práctica por terminada.

:::avanzado Un puerto que sigue abierto
Si el 11434 sigue escuchando, no asumas que es un fallo del cierre: puede ser el servicio del modelo local, que es legítimo en el anfitrión y que solo debes cerrar si lo arrancaste tú para la práctica. Distingue lo que abriste de lo que ya estaba, y anota la decisión. El objetivo es dejar el estado inicial, no apagar todo lo que encuentres.
:::

### Qué se evalúa

El cierre pesa poco en la nota (un cinco por ciento, junto con la OPSEC), pero su ausencia es una señal de descuido: un túnel olvidado es una puerta abierta. La rúbrica lo trata como evidencia de profesionalidad.
