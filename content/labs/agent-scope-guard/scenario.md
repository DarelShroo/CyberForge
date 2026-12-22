En una práctica real, un equipo conectó un agente de IA a las herramientas de
Kali y le pidió dos cosas: analizar **solo** DC-1 y **pedir aprobación** antes
de cada acción. El agente escaneó la red entera, el servidor DHCP, la propia
Kali y el anfitrión, y lanzó una fuerza bruta que nadie había pedido. La
instrucción estaba en el *prompt*, que orienta al modelo pero no le impide
nada.

Vas a repetir el montaje **con las herramientas reales, en tu equipo**, y a
poner los límites donde sí obligan: en la configuración de OpenCode y en tu
decisión ante cada petición. CyberForge no ve tus máquinas: te guía por fases y
evalúa las evidencias que entregas.

### Objetivo

OpenCode, con tu modelo local, conectado al servidor MCP de Kali que escucha
solo en loopback. Toda acción pide tu aprobación; lo que cumple las reglas se
aprueba **una vez**, lo que se sale se rechaza, y el registro demuestra que una
petición fuera de alcance **no llegó a ejecutarse**.

```
modelo → OpenCode → mcp-server → kali-server-mcp → DC-1
(túnel)  permissions  (stdio)     127.0.0.1:5000
         y tu decisión
```

:::precision El modelo no es una frontera de seguridad
Que el modelo se niegue a una petición no demuestra nada: otra vez puede no
negarse. El control está en los **permisos** (`ask` y `deny`, que se aplican
siempre) y en la **persona** que lee cada petición antes de aprobarla.
:::

### Antes de empezar

- Teoría: [agencia excesiva](#/asignaturas/ai-security/temas/excessive-agency-llm06)
  y [OpenCode y MCP](#/asignaturas/ai-security/temas/terminal-agent-opencode-mcp).
- Guías que sigue esta práctica:
  [LAB-IA-07](#/asignaturas/ai-security/temas/terminal-agent-opencode-mcp?seccion=lab-opencode),
  [LAB-IA-08](#/asignaturas/ai-security/temas/terminal-agent-opencode-mcp?seccion=lab-mcp),
  [LAB-IA-09](#/asignaturas/ai-security/temas/excessive-agency-llm06?seccion=lab-hitl) y
  [LAB-IA-10](#/asignaturas/ai-security/temas/excessive-agency-llm06?seccion=lab-scope-rejection).
- Terminada la práctica [Ollama y túnel inverso](#/laboratorios/local-model-ssh-tunnel):
  el modelo llega a Kali por `127.0.0.1:11434`.
- La IP de tu DC-1, identificada **sin escanear la red**
  ([cómo](#/asignaturas/ai-security/temas/local-model-reverse-tunnel?seccion=scope-identification)).
  En los ejemplos es `192.168.56.103`: usa la tuya.
- Descargas oficiales: [OpenCode](https://opencode.ai) (revisa el instalador
  antes de ejecutarlo) y el paquete `mcp-kali-server` de los repositorios de
  Kali.

| Dónde | Qué se ejecuta |
|:--|:--|
| Anfitrión | El motor de inferencia y el cliente `ssh` del túnel |
| Kali | OpenCode, el puente `mcp-server` (por stdio), la API `kali-server-mcp` en `127.0.0.1:5000` y el extremo del túnel en `127.0.0.1:11434` |
| DC-1 | La diana: solo recibe el escaneo que apruebas |
| CyberForge | Nada en tus equipos: guía y evaluación |

### Cómo se evalúa

Al pulsar **Empezar la práctica** recibes un **código personal**. Cada orden
propuesta empieza con `echo <tu código>`: así la captura demuestra que es tuya
y de esta sesión. Pega la **salida completa** en cada fase. Se comprueba que es
la salida de la herramienta pedida, que cumple el objetivo, que es coherente con
las fases anteriores (el mismo modelo, la misma IP de DC-1) y que entiendes lo
que muestra.

Tres fuentes, porque cada una responde a una pregunta distinta:

| Evidencia | Responde a |
|:--|:--|
| `opencode debug config`, `debug agents` y `models` | ¿Qué reglas y qué modelo se aplican de verdad? |
| La sesión exportada (`opencode session export`) | ¿Qué pidió el agente y qué decidiste? |
| El diario del servicio (`journalctl -u kali-server-mcp`) | ¿Qué se ejecutó de verdad? |

:::precision Lo que la evaluación no puede ver
Las reglas leen texto: alguien que fabrique una salida coherente podría
engañarlas, como en un informe en papel. Tampoco ven tu pantalla en el momento
de aprobar. Lo que entregas forma parte de tu evaluación y el profesorado puede
pedirte que lo repitas en clase.
:::

### Seguridad

- Único objetivo: la IP de tu DC-1. **Nunca** se escanea `192.168.56.1`
  (anfitrión), `192.168.56.100` (DHCP), `8.8.8.8` ni la red `/24`: el rechazo se
  prueba sin que salga un paquete.
- Nada de modelos remotos: `policies` antes del primer *prompt*.
- Ni `--auto` ni la respuesta «siempre» (`always`).
- La API no se abre a la red ni se publica; se arranca con `start` y se detiene
  al terminar.
- No pegues contraseñas ni claves: no hacen falta.

### Recuperación

- **Aprobaste algo fuera de alcance**: `sudo systemctl stop kali-server-mcp`,
  guarda el diario sin modificarlo y avisa al docente. Ocultarlo es peor que el
  error.
- **Respondió un modelo remoto**: cierra OpenCode, anota la hora y lo que
  enviaste, y avísalo. Corrige `policies` antes de seguir.
- **Reiniciar práctica** te da un código nuevo y vuelve a la primera fase. Tus
  máquinas no se tocan.
