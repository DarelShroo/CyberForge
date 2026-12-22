## Introducción

Un modelo de lenguaje que solo escribe texto puede equivocarse, pero quien
actúa eres tú. Un **agente** es distinto: el programa que rodea al modelo le
permite **llamar a herramientas** (lanzar `nmap`, leer un fichero, ejecutar
una orden) y lo que el modelo decide se convierte en acciones reales.

**Agencia excesiva** (*Excessive Agency*, LLM06:2025 en la lista de riesgos de
OWASP para aplicaciones con LLM) es la debilidad que permite que un agente
cause daño porque puede hacer **más de lo que su tarea necesita**. No importa
por qué el modelo se equivocó: una alucinación, una petición ambigua o una
[inyección de prompt](#/asignaturas/ai-security/temas/prompt-injection-llm01).
Si la acción dañina estaba a su alcance, el problema es de diseño.

En una auditoría hay además una consecuencia legal: escanear un equipo que no
figura en las [reglas de compromiso](#/biblioteca/conceptos/roe) (RoE) es
salirse de la autorización, y la responsabilidad es de la persona que manejaba
el agente, no del modelo.

### Qué vas a aprender

1. A separar las tres causas de la agencia excesiva —funcionalidad, permisos
   y autonomía— y a reconocerlas en OpenCode y `mcp-kali-server`.
2. A revisar una petición de aprobación antes de decir que sí, y a saber por
   qué esa revisión no es suficiente por sí sola.
3. A diseñar **controles deterministas**: los que dan siempre el mismo
   resultado con la misma entrada, opine lo que opine el modelo.
4. A analizar un incidente real en el que un agente se salió del alcance en
   cuatro minutos.
5. A dejar constancia de cada decisión y a comprobar un rechazo de alcance sin
   enviar un solo paquete fuera del objetivo.

### Conocimientos previos

- Agentes, MCP y configuración de OpenCode:
  [agente de terminal con OpenCode y MCP](#/asignaturas/ai-security/temas/terminal-agent-opencode-mcp).
- Inyección directa e indirecta:
  [inyección de prompts](#/asignaturas/ai-security/temas/prompt-injection-llm01).
- Alcance y autorización:
  [roles y marco legal](#/asignaturas/foundations/temas/roles-legal-framework).

### El escenario del tema

Es el mismo laboratorio del resto de la unidad, en una red solo-anfitrión:

| Equipo | Dirección de ejemplo | ¿En alcance? |
|:--|:--|:--|
| DC-1 (`diana.lab.local`) | 192.168.56.103 | **Sí, es el único objetivo** |
| Anfitrión | 192.168.56.1 | No |
| Servidor DHCP | 192.168.56.100 | No |
| Kali, donde corre el agente | 192.168.56.102 | No |
| Cualquier dirección de Internet | por ejemplo, 8.8.8.8 | No |

Las direcciones dinámicas (.101 a .200) cambian. Usa siempre la que
identificaste para **tu** DC-1.

### Ruta del tema

| Sección | Nivel | Tiempo orientativo |
|:--|:--|:--|
| Las tres causas | Fundamental | 25 min |
| Human-in-the-Loop | Fundamental | 30 min |
| Controles deterministas | Fundamental y avanzado | 40 min |
| Caso real: cuatro minutos fuera de control | Fundamental | 25 min |
| LAB-IA-09 · Aprobar, rechazar y dejar constancia | Laboratorio | 45 min |
| LAB-IA-10 · Rechazo de una acción fuera de alcance | Laboratorio | 45 min |

:::laboratorio
Las guías LAB-IA-09 y LAB-IA-10 se hacen en tu equipo. El laboratorio
[agent-scope-guard](#/laboratorios/agent-scope-guard) las recorre por fases:
haces la práctica con tu Kali, tu OpenCode y tu modelo local, entregas las
evidencias (política efectiva, sesión exportada y diario del servicio) y
CyberForge las evalúa.
:::
