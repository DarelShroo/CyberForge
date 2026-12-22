La IA te ha ahorrado tiempo, pero la responsabilidad del informe es tuya, y
ahora puedes defender cada línea con una captura.

- **Reconocimiento.** Un escaneo de todos los puertos mostraba **cuatro**, no
  tres. Y los más de 7000 avisos de Nikto eran un único mensaje repetido: una
  sola causa vista muchas veces, no miles de vulnerabilidades.
- **ShellGPT.** El menú de `sgpt -s` solo te protege si lo lees y si ninguna
  otra ruta (funciones activadas, ejecución por defecto) salta por encima.
  Abortar una propuesta razonable que se sale del alcance es parte del trabajo.
- **Contraste.** Un resumen fluido puede contener una versión inventada, un
  CVE sin respaldo o un WAF imaginario. «Ninguna captura lo respalda» es
  **no verificada**; `falsa` exige una captura que lo contradiga.
- **Drupal.** `Drupal 7` es la rama; la versión está en el registro de cambios;
  y una versión anterior a la corregida es un indicio, no una confirmación:
  puede tener el parche aparte. Por eso un inventario de versiones da
  [falsos positivos](#/biblioteca/conceptos/falso-positivo-backport).
- **Credenciales.** Se demuestra que sabes qué fichero guarda el acceso a la
  base de datos y cómo protegerlo, sin reproducirlo en ninguna evidencia.

**Para reflexionar.** ¿Qué afirmación de tu modelo habrías publicado sin mirar
la evidencia? ¿Qué parte de esta verificación podrías automatizar con una regla
fija, sin pedirle a otro modelo que revise al primero?

Sigue con [un agente con MCP](#/asignaturas/ai-security/temas/terminal-agent-opencode-mcp).
