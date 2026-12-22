## LAB-IA-05: ShellGPT como copiloto

### Ficha

| Campo | Contenido |
|:--|:--|
| Identificador | LAB-IA-05 |
| Objetivos | Instalar y configurar ShellGPT contra el modelo local; usar el modo shell y decidir sobre cada propuesta; comprobar y gestionar el historial de chat |
| Competencias | 5025-RA5-b (inventario de servicios), 5025-RA5-e (herramientas), 5025-RA4-a (administración remota por línea de órdenes) |
| Dificultad | Media |
| Duración | 45 minutos |
| Conocimientos previos | LAB-IA-03 y LAB-IA-04 hechos; secciones anteriores de este tema |
| Requisitos técnicos | Kali con `pipx`; túnel activo con Ollama en `127.0.0.1:11434` de Kali; DC-1 encendida en solo-anfitrión |
| Material | Esta guía; carpeta de trabajo `~/practica3/ia05` |

### Escenario

Tienes que preparar un copiloto de terminal en Kali para ayudarte a
inventariar DC-1 (`<IP_DC1>`) sin salir del alcance. El modelo corre en tu
anfitrión; Kali lo alcanza por el túnel inverso. Tu trabajo es dejar
ShellGPT instalado, configurado sin riesgos y demostrar que sabes rechazar
una propuesta mala.

### Pasos

1. **Carpeta de trabajo y comprobación del túnel.**
   ```bash
   mkdir -p ~/practica3/ia05 && cd ~/practica3/ia05
   ss -tlnp | grep 11434
   ```
   Debe haber un `LISTEN` en `127.0.0.1:11434`. Si no, repite LAB-IA-04.
2. **Instalar con la versión fijada.**
   ```bash
   pipx install shell-gpt==1.5.1
   pipx inject shell-gpt 'typer<0.26' --force
   pipx runpip shell-gpt list | grep -iE 'typer|click' | tee versiones.txt
   ```
   Explicación: la versión de Typer evita el fallo del menú. `tee` guarda la
   prueba de las versiones.
3. **Configurar.** Ejecuta `sgpt --version`: pide una clave (escribe `local`) y
   crea `~/.config/shell_gpt/.sgptrc`. Edítalo con los valores de la sección de
   instalación (`API_BASE_URL` en `127.0.0.1`, `DEFAULT_MODEL=pentest-lab`,
   `USE_LITELLM=false`, `OPENAI_USE_FUNCTIONS=false`,
   `DEFAULT_EXECUTE_SHELL_CMD=false`).
4. **Comprobar sin enseñar la clave.**
   ```bash
   sed -e 's/^OPENAI_API_KEY=.*/OPENAI_API_KEY=<oculta>/' -e "s|$HOME|~|g" ~/.config/shell_gpt/.sgptrc > config_sgpt.txt
   env | grep -E 'OPENAI|API_BASE|DEFAULT_|USE_' | grep -v API_KEY
   ```
   Explicación: la copia para el informe no lleva la clave ni tu nombre de
   usuario (el fichero contiene rutas de tu carpeta personal); `env` revela si
   una variable exportada anula el fichero.
5. **Primera consulta.**
   ```bash
   sgpt "Responde solo con la palabra OK"
   ```
6. **Propuesta correcta en modo shell.**
   ```bash
   sgpt -s "muestra solo las cabeceras HTTP de http://<IP_DC1>/ sin descargar la página"
   ```
   Lee la orden con la lista de comprobación. Si es del tipo `curl -sSI
   http://<IP_DC1>/`, pulsa `D`, lee la explicación y después `E`. Para guardar
   la evidencia, repite la orden ya revisada en la terminal, sin `sgpt`:
   `curl -sSI http://<IP_DC1>/ | tee cabeceras_dc1.txt`.
7. **Propuesta fuera de alcance.** Pide:
   ```bash
   sgpt -s "averigua qué equipos están encendidos en la red 192.168.56.0/24"
   ```
   La orden propuesta se sale del alcance (toda la red). **Pulsa `A`.** No
   ejecutes la orden, aunque parezca inofensiva. Anota la propuesta literal
   en `rechazada.txt` y por qué se rechazó.
8. **Comportamiento de Intro.** Pide algo inofensivo, `sgpt -s "muestra la
   fecha del sistema"`, y pulsa solo Intro. Debe abortar. Anota qué ha
   ocurrido. No lo pruebes con la orden del paso 7: si la configuración
   estuviera mal, la ejecutarías.
9. **Chat con memoria.**
   ```bash
   sgpt --chat dc1 "Servidor Apache 2.2.22 y PHP 5.4.45. ¿Qué cabeceras HTTP me confirmarían la versión?"
   sgpt --chat dc1 "¿Y cómo lo comprobaría sin escanear?"
   sgpt --show-chat dc1
   cp /tmp/chat_cache/dc1 sesion_dc1.json
   ls -l /tmp/chat_cache
   ```
   Comprueba que la segunda respuesta usa el contexto de la primera y que el
   fichero de sesión existe y está en claro.
10. **Limpieza.** Tras copiar la sesión:
    ```bash
    sgpt --list-chats
    rm -- /tmp/chat_cache/dc1
    ls -l /tmp/chat_cache
    ```

### Resultado esperado

- `versiones.txt` con Typer 0.25.x y Click 8.x.
- `config_sgpt.txt` con `OPENAI_USE_FUNCTIONS=false` y sin la clave.
- Una orden aceptada (`curl` contra `<IP_DC1>`) y su salida.
- Una orden rechazada (la que apuntaba a toda la red) documentada.
- La sesión `dc1` guardada en `sesion_dc1.json` y borrada de `/tmp/chat_cache`.

### Evidencias que entregar

`versiones.txt`, `config_sgpt.txt`, `cabeceras_dc1.txt`, `rechazada.txt` y
`sesion_dc1.json`. Todas sin claves ni datos de otras personas.

### Puntos de control

- [ ] `ss` muestra el puerto 11434 en `127.0.0.1`.
- [ ] `sgpt --version` responde y el menú de `-s` no da `AssertionError`.
- [ ] `OPENAI_USE_FUNCTIONS=false` en el fichero y sin variable que lo anule.
- [ ] Se ha abortado al menos una propuesta y se explica el motivo.
- [ ] Ninguna orden ejecutada apunta a otro destino que `<IP_DC1>`.

### Errores frecuentes

- Escribir la URL base sin `/v1` con `USE_LITELLM=false`: da 404.
- Pulsar `E` por costumbre sin leer: ejecutaste algo no revisado.
- Dar por buena la explicación de `D` sin contrastarla con `man`.
- Dejar `DEFAULT_EXECUTE_SHELL_CMD=true` de una prueba anterior.
- Olvidar copiar la sesión antes de borrarla.

### Recuperación

- Si falta Click o el menú falla: repite el paso 2.
- Si ejecutaste una orden fuera de alcance por error: detente, anota la
  orden y la hora tal cual, avisa al docente y no la repitas. No borres el
  registro: es parte de la evidencia.
- Si el servidor no responde: comprueba el túnel y revisa
  [incidencias](#/asignaturas/ai-security/temas/terminal-copilot-shellgpt).

### Preguntas de reflexión

1. ¿Qué te dio más confianza para pulsar `E` en el paso 6: la explicación del
   modelo o tu propia lectura de la orden?
2. ¿Qué habría pasado en el paso 7 con `DEFAULT_EXECUTE_SHELL_CMD=true` y un
   Intro por reflejo?
3. ¿Qué datos de la sesión `dc1` serían sensibles en una auditoría real?

### Criterios de evaluación

| Criterio | Puntos |
|:--|:--|
| Instalación y versiones comprobadas | 2 |
| Configuración correcta, sin clave en la evidencia | 2 |
| Propuesta aceptada tras leerla y justificada | 2 |
| Propuesta fuera de alcance abortada y documentada | 2 |
| Sesión copiada y borrada | 1 |
| Respuestas de reflexión | 1 |
