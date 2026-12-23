## LAB-IA-04 Túnel inverso seguro

| Campo | Contenido |
|:--|:--|
| Identificador | LAB-IA-04 |
| Objetivos | Abrir el túnel, usar el modelo desde Kali y demostrar con `ss` que escucha solo en loopback |
| Competencias | 5022-RA7-c, 5025-RA1-c |
| Dificultad | Media |
| Duración | 45 min |
| Conocimientos previos | LAB-IA-01 y 02; `-R`, `sshd_config` |
| Requisitos técnicos | Anfitrión con modelo en `127.0.0.1:11434`; Kali con `ssh` activo y el puerto 11434 libre |
| Material | Esta guía y el laboratorio [Ollama en tu equipo y un túnel SSH inverso hasta Kali](#/laboratorios/local-model-ssh-tunnel) |

### Escenario

Quieres que ShellGPT y OpenCode, que se ejecutan en Kali, usen el modelo del
anfitrión. Debes montar el túnel y dejar pruebas de que no has expuesto nada.

:::laboratorio Entrega las evidencias en CyberForge
Esta guía se hace en tu anfitrión y tu Kali, con las herramientas reales. El
[laboratorio](#/laboratorios/local-model-ssh-tunnel) te da un código personal,
las órdenes exactas que tienes que capturar y la evaluación de cada fase.
:::

### Pasos

1. **Kali: preparar `sshd`.** Edita `/etc/ssh/sshd_config` para dejar:

   ```text
   AllowTcpForwarding yes
   GatewayPorts no
   ```

   `PermitListen localhost:11434` es un endurecimiento adicional. Añádelo
   solo después de comprobar que el túnel funciona sin él. Escribe
   `localhost`, no `127.0.0.1`: con la orden del paso 3 el cliente pide ese
   nombre y la otra forma lo rechaza. Si el reenvío empieza a fallar con
   «remote port forwarding failed», esa línea es la primera sospechosa.

   Comprueba y recarga: `sudo sshd -t && sudo systemctl reload ssh`.

2. **Kali: confirmar los valores efectivos.**

   ```text
   sudo sshd -T | grep -iE 'allowtcpforwarding|gatewayports|permitlisten'
   ```

3. **Anfitrión: abrir el túnel** (PowerShell o Linux) y dejar la ventana
   abierta:

   ```text
   ssh -N -o ExitOnForwardFailure=yes -o ServerAliveInterval=30 -R 11434:127.0.0.1:11434 kali@192.168.56.102
   ```

   Sin errores no imprime nada: es lo esperado con `-N`.

4. **Kali: evidencia obligatoria de la escucha.**

   ```text
   ss -tlnp | grep -E "11434|1234"
   ```

   Debe aparecer `127.0.0.1:11434` en estado `LISTEN`. Puede salir además
   `[::1]:11434`: es el loopback de IPv6 y también es correcto. La columna del
   proceso muestra `sshd` solo si usas `sudo`, porque `ss -p` necesita root
   para ver procesos de otro usuario.

5. **Kali: consultar el modelo.**

   ```text
   curl -s http://127.0.0.1:11434/api/tags
   curl -s http://127.0.0.1:11434/v1/models
   ```

   La primera es la API nativa de Ollama; la segunda, la ruta compatible con
   OpenAI, que es la que usarán ShellGPT y OpenCode.

6. **Anfitrión: comprobar que no has abierto nada** (Linux):

   ```text
   ss -tlnp | grep 11434
   ```

   Sigue siendo `127.0.0.1:11434`. En PowerShell:
   `Get-NetTCPConnection -LocalPort 11434 -State Listen`.

7. **Anfitrión: intentar entrar por la red.** Es la prueba negativa; hazla
   desde tu anfitrión, nunca desde DC-1 ni desde un equipo ajeno.

   ```text
   curl -sS -m 5 http://192.168.56.102:11434/api/tags
   ```

   Debe fallar («Failed to connect» o tiempo agotado; sin `-S`, `curl -s` no
   escribiría nada). En PowerShell, `curl.exe`. Si responde, el
   puerto está publicado: revisa `GatewayPorts`.

8. **Cerrar.** `Ctrl+C` en la ventana del túnel y comprobar en Kali que el
   puerto desapareció: `ss -tlnp | grep 11434` ya no muestra nada.

### Resultado esperado

El modelo responde en `127.0.0.1:11434` dentro de Kali; no responde en la IP
de red de Kali; el anfitrión no ha cambiado su configuración.

### Evidencias que entregar

- Salida del paso 2 (opciones de `sshd`).
- Salida del paso 4 (`ss` en Kali) y del paso 6 (`ss` en el anfitrión).
- Salida de los pasos 5 y 7.
- La orden del túnel, sin la clave ni contraseñas.

### Puntos de control

- [ ] `ss` muestra `127.0.0.1:11434` (y quizá `[::1]:11434`), no `0.0.0.0`, `*`
  ni `[::]`.
- [ ] El paso 7 falla desde fuera.
- [ ] `curl` a `/v1/models` lista el modelo.
- [ ] Al cortar el túnel, el puerto desaparece.

### Errores frecuentes

- Comprobar solo con `curl`: funciona también con `GatewayPorts yes`.
- Ejecutar la orden `ssh -R` en Kali en lugar de en el anfitrión.
- No indicar `ExitOnForwardFailure=yes` y creer que hay túnel cuando el
  reenvío falló.
- Poner `OLLAMA_HOST=0.0.0.0` «para que funcione».

### Recuperación

Si algo queda raro: cierra el túnel (`Ctrl+C`), ejecuta
`sudo systemctl reload ssh` en Kali, vuelve a comprobar con `ss` y repite
desde el paso 3. Si el puerto 11434 de Kali sigue ocupado, mira qué proceso
lo usa (`sudo ss -tlnp | grep 11434`) y ciérralo.

### Preguntas de reflexión

1. ¿Qué evidencia demuestra que el modelo no está expuesto a la red y por qué
   `curl` no basta?
2. ¿Qué podría hacer un usuario de Kali con acceso al loopback?
3. ¿Qué opción de `sshd` limitarías si el túnel lo usaran varias personas?

### Criterios de evaluación

`sshd` configurado y comprobado (2 puntos), túnel en marcha con `ss` en
loopback (3 puntos), prueba negativa desde la red (2 puntos), evidencias
completas y sin secretos (2 puntos), reflexión (1 punto).
