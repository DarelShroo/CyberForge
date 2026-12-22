## Las tres causas de la agencia excesiva

OWASP agrupa el origen del problema en tres causas. Conviene separarlas porque
cada una se corrige en un sitio diferente.

| Causa | Pregunta que la detecta | Dónde se corrige |
|:--|:--|:--|
| **Funcionalidad** excesiva | ¿Qué herramientas tiene que no necesita? | En las herramientas que se ofrecen al agente |
| **Permisos** excesivos | ¿Con qué identidad y hasta dónde llega cada herramienta? | En el sistema operativo, la red y las credenciales |
| **Autonomía** excesiva | ¿Qué puede hacer sin que nadie lo confirme? | En la política de aprobación |

### Funcionalidad excesiva

El agente dispone de funciones que su tarea no requiere. Hay dos variantes:

- **Herramientas de más.** Para identificar los servicios de DC-1 basta con
  `nmap_scan`. Pero `mcp-kali-server` ofrece también `hydra_attack` (fuerza
  bruta de contraseñas), `metasploit_run` (explotación), `sqlmap_scan` y
  `john_crack`, entre otras.
- **Herramientas demasiado abiertas.** `execute_command` ejecuta *cualquier*
  orden. Una sola herramienta así anula el cuidado puesto en las demás: quien
  prohíbe `hydra_attack` pero deja `execute_command` no ha prohibido Hydra.

También es abierta una herramienta que parece concreta. `nmap_scan` recibe
`target`, `scan_type`, `ports` y `additional_args`. El servidor trocea
`scan_type` y `additional_args` y los añade a la orden sin comprobarlos, así
que esta llamada es válida para él:

```json
{
  "target": "192.168.56.103",
  "scan_type": "-sV",
  "ports": "80",
  "additional_args": "-Pn 192.168.56.1"
}
```

La orden resultante es `nmap -sV -p 80 -Pn 192.168.56.1 192.168.56.103`:
**dos destinos**, aunque el campo `target` está bien. Quien revisa solo ese
campo aprueba un escaneo del anfitrión.

### Permisos excesivos

La herramienta es necesaria, pero actúa con más privilegios o más alcance de
los que hacen falta. En el laboratorio:

- La API de `mcp-kali-server` escucha en `127.0.0.1:5000` **sin
  autenticación**: cualquier proceso de Kali puede pedirle órdenes.
- El servicio del paquete corre como `_mcp-kali`, un usuario sin privilegios.
  Si lo arrancas a mano con `sudo kali-server-mcp`, todo lo que pida el modelo
  se ejecuta **como root**.
- La red deja que Kali hable con todo el segmento y, por su interfaz NAT, con
  Internet. Nada impide físicamente un paquete hacia 192.168.56.1.
- Una clave SSH o un token guardados en la carpeta donde trabaja el agente son
  permisos que también le estás dando.

### Autonomía excesiva

El agente realiza acciones de impacto sin que nadie las confirme. En OpenCode
este es el **comportamiento de partida**: la política base permite todas las
herramientas, incluidas las de MCP. Si no escribes reglas, no pregunta.

Otras formas de llegar al mismo sitio:

- Responder «permitir siempre» (*always*) a una petición. Guarda un permiso
  para ese proyecto y no se vuelve a preguntar.
- Arrancar con `opencode --auto`, que aprueba todo lo que no esté denegado
  de forma explícita.
- Un `opencode.json` dentro del proyecto con una regla `allow`. Se carga
  después que la configuración global y gana la última regla que encaja.

### Las causas se multiplican

Una herramienta peligrosa con aprobación manual es un riesgo; sin aprobación,
es un accidente esperando su turno. Por eso se trabaja en las tres a la vez:

| Situación | F | P | A | Resultado |
|:--|:--:|:--:|:--:|:--|
| Agente que resume un informe y solo lee ese fichero | – | – | sí | Riesgo bajo: no hay nada dañino que hacer |
| `nmap_scan` con aprobación, pero red abierta | sí | sí | – | Depende de que la persona revise bien todas las veces |
| Todas las herramientas, API como root y sin reglas | sí | sí | sí | Cualquier error del modelo se ejecuta |

F: funcionalidad; P: permisos; A: autonomía.

:::precision Agencia excesiva no es lo mismo que inyección de prompt
La inyección (LLM01) explica **por qué** el modelo pide una acción indebida.
La agencia excesiva (LLM06) explica **por qué esa petición llega a hacerse**.
Pueden darse juntas o por separado: en el caso real de este tema no hubo
ningún atacante, y aun así el agente escaneó equipos no autorizados.
:::

:::ampliacion Las medidas que propone OWASP
Para evitar la agencia excesiva: reducir las extensiones y sus funciones,
evitar las extensiones abiertas (como una shell), dar los permisos mínimos,
actuar en el contexto del usuario, exigir aprobación humana en las acciones de
impacto, **mediación completa** (que el sistema de destino compruebe cada
petición en lugar de fiarse del modelo) y sanear entradas y salidas.

El registro y los límites de frecuencia aparecen aparte: **reducen el daño**,
pero no evitan la acción. Saber que algo pasó no es impedirlo.
:::
