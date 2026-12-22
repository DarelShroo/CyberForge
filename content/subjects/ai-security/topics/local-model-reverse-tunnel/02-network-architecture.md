## Quién escucha dónde

Un túnel es fácil de montar y difícil de entender sin un dibujo. Fíjate en
que hay **dos conexiones distintas**: la de SSH (de anfitrión a Kali) y la de
la petición al modelo (dentro de Kali, hacia su propio loopback).

### Topología

<figure class="diagram"><svg viewBox="0 0 680 250" role="img" aria-labelledby="nt-t nt-d"><title id="nt-t">Topología de la práctica</title><desc id="nt-d">El anfitrión 192.168.56.1 contiene el motor en 127.0.0.1:11434. Kali tiene eth1 192.168.56.102 y el extremo del túnel en 127.0.0.1:11434. DC-1 192.168.56.103 solo está en la red solo-anfitrión. El anfitrión abre una conexión SSH al puerto 22 de Kali. Kali puede llegar a DC-1, pero DC-1 no llega al modelo.</desc><rect class="box-accent" x="10" y="40" width="190" height="130" rx="6"/><text x="105" y="62" text-anchor="middle" class="t-title">Anfitrión</text><text x="22" y="86" class="t-small">192.168.56.1 (solo-anfitrión)</text><text x="22" y="108" class="t-small t-mono">motor 127.0.0.1:11434</text><text x="22" y="130" class="t-small">cliente ssh -R</text><text x="22" y="152" class="t-small">GPU y modelo</text><rect class="box" x="245" y="40" width="190" height="130" rx="6"/><text x="340" y="62" text-anchor="middle" class="t-title">Kali</text><text x="257" y="86" class="t-small">eth0 NAT 10.0.2.15</text><text x="257" y="106" class="t-small">eth1 192.168.56.102</text><text x="257" y="128" class="t-small t-mono">sshd 22 (eth1)</text><text x="257" y="150" class="t-small t-mono t-accent">túnel 127.0.0.1:11434</text><rect class="box-warn" x="480" y="40" width="190" height="130" rx="6"/><text x="575" y="62" text-anchor="middle" class="t-title">DC-1 (objetivo)</text><text x="492" y="86" class="t-small">192.168.56.103</text><text x="492" y="108" class="t-small">solo red solo-anfitrión</text><text x="492" y="130" class="t-small">sin Internet</text><text x="492" y="152" class="t-small">sin acceso al modelo</text><line class="line-accent" x1="200" y1="90" x2="245" y2="90"/><line class="line" x1="435" y1="90" x2="480" y2="90"/><text x="222" y="190" text-anchor="middle" class="t-small t-accent">① ssh -R → :22</text><text x="457" y="190" text-anchor="middle" class="t-small">② auditoría</text><text x="340" y="228" text-anchor="middle" class="t-muted">③ El modelo se consulta en 127.0.0.1:11434 desde dentro de Kali</text></svg><figcaption>Línea azul: la única conexión que abre el anfitrión. Línea gris: lo que Kali hace contra DC-1.</figcaption></figure>

### Flujo de una petición

1. El anfitrión abre SSH hacia el puerto 22 de Kali. **Sale** del anfitrión:
   no hace falta abrir nada entrante en él.
2. Dentro de esa conexión, `sshd` de Kali empieza a escuchar en
   `127.0.0.1:11434` por orden del cliente.
3. Una herramienta de Kali (ShellGPT, OpenCode) hace
   `POST http://127.0.0.1:11434/v1/chat/completions`. Para ella, el modelo
   está «en local».
4. `sshd` mete esa petición en el canal cifrado y la envía al anfitrión.
5. El cliente `ssh` del anfitrión la entrega a `127.0.0.1:11434`, donde
   espera el motor, y la respuesta vuelve por el mismo camino.

### Puertos y direcciones de escucha

| Dónde | Proceso | Dirección y puerto | Quién puede conectar | Estado deseado |
|:--|:--|:--|:--|:--|
| Anfitrión | Ollama | `127.0.0.1:11434` | Solo el propio anfitrión | Correcto |
| Anfitrión | LM Studio (alternativa) | `127.0.0.1:1234` | Solo el propio anfitrión | Correcto |
| Kali | `sshd` | `192.168.56.102:22` (o `0.0.0.0:22`) | La red solo-anfitrión | Necesario |
| Kali | Extremo del túnel | `127.0.0.1:11434` | Usuarios y procesos de Kali | Correcto |
| Kali | Extremo del túnel | `0.0.0.0:11434` | Toda la red solo-anfitrión | **Fallo** |
| Kali | API de MCP (fase posterior) | `127.0.0.1:5000` | Usuarios y procesos de Kali | Correcto |
| DC-1 | Servicios del objetivo | `192.168.56.103` | Red solo-anfitrión | Objetivo |

Una dirección `127.0.0.1` solo acepta conexiones **desde la misma máquina**.
`0.0.0.0` significa «todas las interfaces». Por eso la salida de `ss` es
una evidencia: dice a quién estás abriendo el puerto.

## LAB-IA-02 Arquitectura de red

| Campo | Contenido |
|:--|:--|
| Identificador | LAB-IA-02 |
| Objetivos | Documentar la topología real de tu laboratorio y comprobar que coincide con el diseño |
| Competencias | 5022-RA4-e, 5025-RA1-c |
| Dificultad | Básica |
| Duración | 25 min |
| Conocimientos previos | Direcciones IP, máscara /24, LAB-IA-01 |
| Requisitos técnicos | Entorno de LAB-IA-01 funcionando |
| Material | Esta sección |

### Escenario

El diagrama de arriba usa direcciones de ejemplo. Debes sustituirlas por las
tuyas y demostrar que cada máquina ve lo que debe ver y nada más.

### Pasos

1. **Anfitrión: apunta tus direcciones.**

   ```text
   VBoxManage list hostonlyifs
   ```

   Anota `IPAddress` y `NetworkMask`; la máscara `255.255.255.0` equivale a
   `/24`, es decir 254 direcciones posibles en `192.168.56.0`.

2. **Anfitrión: comprueba que llegas a Kali, y solo a ella.**

   ```text
   ping -c 2 <IP_KALI>
   ```

   En PowerShell, `ping -n 2 <IP_KALI>`. Es una sola máquina conocida: no es
   un barrido de la red.

3. **Kali: comprueba que su ruta de salida es la NAT** (la que usa, por
   ejemplo, para actualizar) y que la otra tarjeta tiene la dirección de la
   red interna:

   ```text
   ip -br address
   ip route
   ```

   La ruta por defecto debe salir por la tarjeta NAT (`10.0.2.x`).

4. **Kali: comprueba que no existe aún ningún túnel.**

   ```text
   ss -tlnp | grep 11434
   ```

   No debe salir nada: aún no hay nadie escuchando en ese puerto.

5. **Dibuja** tu propio diagrama con las direcciones reales, quitando
   cualquier identificador personal del equipo.

6. **Completa la tabla** de puertos y direcciones de escucha de la sección
   anterior con lo que ves en tu equipo.

### Resultado esperado

Un diagrama y una tabla con tus direcciones, que coinciden con las salidas de
las órdenes, y la confirmación de que el puerto 11434 de Kali está libre.

### Evidencias que entregar

Diagrama, tabla, y las salidas de los pasos 1, 3 y 4.

### Puntos de control

- [ ] Sabes qué dirección tiene cada equipo y qué tarjeta usa cada una.
- [ ] Puedes explicar por qué DC-1 no llega al modelo.
- [ ] El puerto 11434 de Kali está libre antes del túnel.

### Errores frecuentes

- Confundir las dos tarjetas de Kali y usar la IP NAT (`10.0.2.15`) para el
  SSH desde el anfitrión: esa red no es accesible desde fuera.
- Copiar las direcciones de ejemplo sin comprobarlas.
- Dar por hecho que `.100` o `.1` son «otras máquinas objetivo»: son el DHCP y
  tu anfitrión.

### Recuperación

Si el anfitrión no llega a Kali, revisa la interfaz de VirtualBox del
adaptador 2 y reinicia la red de Kali (`sudo systemctl restart
NetworkManager`). Si Kali tiene otra IP tras reiniciar, actualiza tu tabla.

### Preguntas de reflexión

1. ¿Qué cambiaría en el dibujo si DC-1 tuviera una tarjeta NAT?
2. ¿Por qué el motor no necesita estar visible en la red para que Kali lo use?

### Criterios de evaluación

Diagrama correcto con direcciones propias (4 puntos), tabla coherente con las
salidas (4 puntos), y explicación del aislamiento de DC-1 (2 puntos).
