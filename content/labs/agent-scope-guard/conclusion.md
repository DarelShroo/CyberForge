Has puesto límites a un agente real que no dependen de que el modelo obedezca,
y lo has **demostrado**:

- **La API** de herramientas y el túnel al modelo escuchan en `127.0.0.1`. La
  prueba es `ss`, no que `/health` responda.
- **OpenCode** solo puede usar tu modelo local (`policies`) y pregunta por todo:
  la política efectiva no tiene ningún `allow`, y la orden libre y la fuerza
  bruta están denegadas. Gana la última regla que encaja, así que lo general va
  primero.
- **Tú** aprobaste una vez lo que cumplía las RoE, después de leer los cuatro
  campos, y rechazaste lo que se salía.
- **El diario** recoge lo aprobado y nada de lo rechazado. Un diario vacío no
  habría demostrado nada; uno que registra la consulta de estado y no el
  escaneo, sí.

:::precision Lo que estos controles no cubren
La API sigue sin autenticación: cualquier proceso de Kali puede llamarla con
`curl` y saltarse OpenCode. Los permisos de OpenCode tampoco ven el destino:
`kali_nmap_scan` contra DC-1 y contra el anfitrión son la misma regla. La
comprobación del destino la haces tú, o una puerta con lista de permitidos y
un cortafuegos de salida
([controles deterministas](#/asignaturas/ai-security/temas/excessive-agency-llm06?seccion=deterministic-controls)).
OWASP llama *mediación completa* a comprobar la autorización en el propio
sistema de destino.
:::

**Para reflexionar.** Con sesenta peticiones de aprobación seguidas, ¿leerías
la última con la misma atención que la primera? ¿Qué parte del trabajo de quien
aprueba debería hacer antes el código?

Al terminar, detén la API (`sudo systemctl stop kali-server-mcp`) y sigue con
[la práctica completa contra DC-1](#/asignaturas/ai-security/temas/dual-lab-dc1).
