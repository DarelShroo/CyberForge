## Preparar los tres equipos

Antes del túnel hay que saber qué tienes. Esta sección es la guía **LAB-IA-01**
y no termina hasta que las comprobaciones den el resultado esperado.

### Piezas del escenario

| Equipo | Papel | Red | Qué tiene |
|:--|:--|:--|:--|
| Anfitrión | Tu PC (Windows 11 o Linux), usuario estándar | Solo-anfitrión: `192.168.56.1` | GPU, Ollama o LM Studio, VirtualBox, cliente SSH |
| Kali | Máquina virtual de auditoría | NAT `10.0.2.15` y solo-anfitrión (p. ej. `192.168.56.102`) | Herramientas, `sshd` |
| DC-1 | Máquina virtual objetivo | Solo solo-anfitrión (p. ej. `192.168.56.103`) | Servicios vulnerables a propósito |

Las direcciones de Kali y DC-1 son **ejemplos**: el servidor DHCP de la red
[solo-anfitrión](#/biblioteca/conceptos/red-solo-anfitrion) reparte
`192.168.56.101` a `.200` y las tuyas pueden ser otras. La `.100` es del
propio servidor DHCP. DC-1 no tiene Internet ni acceso al modelo.
Kali es una máquina [dual-homed](#/biblioteca/conceptos/dual-homed): una
tarjeta NAT para salir a Internet y otra en la red interna.

## LAB-IA-01 Preparación del entorno

| Campo | Contenido |
|:--|:--|
| Identificador | LAB-IA-01 |
| Objetivos | Dejar anfitrión, Kali y DC-1 listos y verificados |
| Competencias | 5022-RA7-c, 5025-RA1-c |
| Dificultad | Básica |
| Duración | 30 min |
| Conocimientos previos | Usar una terminal; VirtualBox básico |
| Requisitos técnicos | VirtualBox 7.x, 16 GB de RAM libres recomendados, 40 GB de disco, cliente OpenSSH |
| Material | Kali y DC-1 importadas, red solo-anfitrión creada |

### Escenario

Vas a auditar DC-1 con ayuda de un modelo que corre en tu equipo. Primero
dejas la infraestructura lista y compruebas cada pieza por separado, porque un
fallo de red mezclado con uno de SSH es muy difícil de diagnosticar.

### Pasos

1. **Anfitrión: comprobar el cliente SSH.** Windows (PowerShell) o Linux:

   ```text
   ssh -V
   ```

   Muestra la versión de OpenSSH. Si Windows no lo reconoce, instala la
   característica opcional «Cliente de OpenSSH».

2. **Anfitrión: comprobar que el motor escucha solo en loopback.** En
   Linux:

   ```text
   ss -tlnp | grep 11434
   ```

   En PowerShell:

   ```text
   Get-NetTCPConnection -LocalPort 11434 -State Listen
   ```

   Debe aparecer `127.0.0.1` como dirección local. Si ves `0.0.0.0`, `*` o `::`
   alguien ha puesto `OLLAMA_HOST=0.0.0.0`: quítalo y reinicia el motor.

3. **Anfitrión: comprobar el modelo.**

   ```text
   ollama list
   curl http://127.0.0.1:11434/api/tags
   ```

   La primera orden lista los modelos; la segunda, la misma información por
   la API HTTP. En PowerShell usa `curl.exe` (el alias `curl` es otra orden).

4. **Anfitrión: comprobar la red solo-anfitrión.**

   ```text
   VBoxManage list hostonlyifs
   ```

   Ha de existir una interfaz con `192.168.56.1` y el servidor DHCP activo
   (`VBoxManage list dhcpservers`). En VirtualBox 7 el nombre de la
   interfaz puede ser `vboxnet0` (Linux) o «VirtualBox Host-Only Ethernet
   Adapter» (Windows).

5. **Kali: arrancar y ver sus direcciones.**

   ```text
   ip -br address
   ```

   Anota la dirección de `eth1` (la de `192.168.56.x`): es la IP_KALI de las
   guías siguientes.

6. **Kali: activar el servidor SSH**, desactivado por defecto:

   ```text
   sudo systemctl start ssh
   systemctl is-active ssh
   ```

   Si quieres que arranque siempre, `sudo systemctl enable ssh`; en una
   máquina de laboratorio basta con arrancarlo al empezar la sesión.

7. **Kali: ver la configuración efectiva de `sshd`** (la usarás después):

   ```text
   sudo sshd -T | grep -iE 'allowtcpforwarding|gatewayports|permitlisten'
   ```

   Anota los tres valores tal como están.

8. **DC-1: arrancarla y no tocarla.** Solo debe estar encendida y conectada a
   la red solo-anfitrión. No hace falta iniciar sesión en ella.

### Resultado esperado

- Motor del anfitrión escuchando en `127.0.0.1:11434` y un modelo en la lista.
- Kali con `ssh` activo y una dirección `192.168.56.x`.
- DC-1 encendida, sin comprobar aún su dirección.

### Evidencias que entregar

- Salida del paso 2 (escucha del motor).
- Salida de `ip -br address` de Kali, con el nombre de equipo y el
  identificador de máquina tachados si aparecen.
- Salida del paso 7.

### Puntos de control

- [ ] El motor no escucha en `0.0.0.0`.
- [ ] `systemctl is-active ssh` responde `active` en Kali.
- [ ] Sabes cuál es tu IP_KALI.

### Errores frecuentes

- Poner la red de Kali en «Red interna» en vez de «Solo-anfitrión»: el
  anfitrión no la verá.
- Olvidar que el DHCP puede dar otra dirección tras reiniciar.
- Usar `curl` de PowerShell, que no es curl: da errores que no son de red.

### Recuperación

Si Kali no tiene dirección `192.168.56.x`, apaga la máquina y revisa el
adaptador 2 en VirtualBox (modo Solo-anfitrión y la interfaz correcta). Si el
motor escucha donde no debe, corrige la variable `OLLAMA_HOST` y reinicia.

### Preguntas de reflexión

1. ¿Por qué se comprueba cada pieza antes de montar el túnel?
2. ¿Qué dos riesgos ves en que `sshd` de Kali esté siempre activo?

### Criterios de evaluación

Se valora que las tres comprobaciones estén hechas y documentadas (4 puntos),
que la escucha del motor sea correcta (3 puntos) y que las evidencias estén
sin datos personales (3 puntos).
