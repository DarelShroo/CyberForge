Tienes un modelo local de verdad al servicio de Kali, y lo has **demostrado**:

- El motor y el extremo del túnel escuchan en `127.0.0.1`. La prueba es `ss`,
  no que `curl` responda: con `GatewayPorts yes` también respondería.
- Desde la red, el puerto de Kali no contesta.
- `ollama ps` dice cuánta memoria cuesta tu modelo y dónde corre: se mide, no
  se supone.

**Para reflexionar.** El puerto de loopback de Kali está al alcance de cualquier
usuario o proceso de Kali. ¿Qué pasaría si en esa máquina trabajaran varias
personas, o si un agente con ejecución de órdenes corriera en ella?

Sigue con [ShellGPT como copiloto](#/asignaturas/ai-security/temas/terminal-copilot-shellgpt).
