## Resumen

- La práctica se hace bajo **RoE escritas**: un único objetivo (DC-1), sin
  APIs externas, con toda acción del agente supervisada y sin aprobación
  automática de MCP.
- DC-1 se **identifica sin escanear** (concesión DHCP de VirtualBox por MAC);
  el `nmap -sn` sobre el segmento del material original alcanza otros equipos
  y se descarta.
- El guion tiene **14 fases** en orden: modelo, túnel, ShellGPT, tuberías,
  sesiones, OpenCode, MCP, HITL, LLM06, LLM01, Drupal sin explotación,
  verificación, informe y reflexión. No se avanza sin su criterio.
- Un **copiloto** propone y tú ejecutas; un **agente** encadena y ejecuta, y
  por eso necesita política `ask`, `deny` y un servidor que valide destinos.
- El **informe** tiene siete apartados, rúbrica sobre 10 y ningún secreto ni
  dato personal; cada afirmación lleva un estado y una evidencia.
- Un buen control es el que **no depende** de que el modelo obedezca.
- Al terminar se **cierra el entorno** y se comprueba que nada queda
  escuchando.

Cada concepto se explica en su tema; este tema solo los une.
