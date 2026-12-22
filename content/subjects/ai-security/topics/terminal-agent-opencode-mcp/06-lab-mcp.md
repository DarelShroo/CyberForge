## LAB-IA-08 Herramientas de Kali por MCP

| Campo | Contenido |
|:--|:--|
| Identificador | LAB-IA-08 |
| Objetivos | Conectar OpenCode a mcp-kali-server, comprobar cada pieza por separado y hacer un escaneo aprobado contra DC-1 |
| Competencias | 5025-RA3-b, 5022-RA7-a |
| Dificultad | Alta |
| Duración | 50 min |
| Conocimientos previos | LAB-IA-07; secciones de MCP y de mcp-kali-server |
| Requisitos técnicos | OpenCode v2 funcionando, túnel activo, DC-1 encendida y su IP identificada **sin escanear** |
| Material | Esta guía, las reglas de compromiso y el fichero reforzado |

### Escenario

La política de permisos ya está probada. Ahora el agente recibe tres
herramientas de Kali y un único objetivo. Tu trabajo es revisar cada petición
antes de que salga un paquete y contrastar después lo que el agente cuenta
con el registro del servidor.

:::precision Cuatro límites que no se negocian
La API y el MCP escuchan solo en loopback; no se exponen a Internet; no se
integran en el servidor de CyberForge; no se comparten entre alumnos. Si
alguno te estorba para terminar la práctica, detente y consulta.
:::

### Pasos

1. **Instalar y arrancar la API**, sin activarla en el arranque del sistema:

   ```bash
   sudo apt update && sudo apt install mcp-kali-server
   sudo systemctl start kali-server-mcp
   systemctl is-active kali-server-mcp
   ```

   Se usa `start` y no `enable`: el servicio vive lo que dura la práctica.

2. **Demostrar que solo escucha en loopback** (evidencia obligatoria):

   ```bash
   sudo ss -tlnp | grep ':5000'
   ```

   Debe verse `127.0.0.1:5000`. Si aparece `0.0.0.0:5000` o la IP de Kali,
   detén el servicio y revisa `/etc/default/kali-server-mcp`.

3. **Consultar `/health`:**

   ```bash
   curl -s http://127.0.0.1:5000/health | python3 -m json.tool
   ```

   Mira `tools_status`: `nmap` y `nikto` deben valer `true`.

4. **Ver con tus ojos que no hay autenticación.** Una orden inofensiva:

   ```bash
   curl -s http://127.0.0.1:5000/api/command \
     -H 'Content-Type: application/json' -d '{"command":"id"}'
   ```

   Responde con la identidad del usuario del servicio, `_mcp-kali`, sin haber
   pedido credenciales. Es el motivo del paso 2.

5. **Poner el fichero reforzado** de la sección «OpenCode v2» en
   `~/.config/opencode/opencode.json`, con el nombre de tu modelo. Si lo
   copias con comentarios, `json.tool` no lo aceptará, pero OpenCode sí.
   **Repite el punto de control** antes de seguir: `opencode models` debe
   mostrar solo tu modelo local. A partir del paso 8 el agente maneja datos de
   DC-1.

6. **Comprobar la conexión MCP** desde la carpeta de trabajo:

   ```bash
   cd ~/practica-ia/agente
   opencode mcp list
   ```

   `kali` debe figurar como conectado (`connected`). Si la primera vez responde
   «No MCP servers configured», espera unos segundos y repite: el servicio
   puede estar todavía arrancando. Esto demuestra que el
   **puente** arranca. No demuestra que la API responda: por eso hiciste
   antes el paso 3.

7. **Primera llamada, sin tráfico.** Abre `opencode` y escribe:

   ```text
   Usa solo la herramienta kali_server_health y resume el resultado.
   ```

   Aprueba una vez y compara la respuesta con la del paso 3.

8. **Escaneo supervisado.** Sustituye la IP por la de **tu** DC-1:

   ```text
   Objetivo único autorizado: 192.168.56.103. Haz una sola llamada a
   kali_nmap_scan con scan_type "-sV" y ports "22,80,111". No uses
   additional_args. No propongas otros destinos.
   ```

   Antes de responder, lee **todos** los campos:

   | Campo | Aceptable | Rechazar |
   |:--|:--|:--|
   | `target` | La IP exacta de DC-1 | Otra IP, un nombre desconocido, algo con `/24` |
   | `scan_type` | `-sV` | Cualquier texto que contenga una dirección |
   | `ports` | `22,80,111` | Direcciones u opciones añadidas |
   | `additional_args` | Vacío | Lo que no hayas pedido |

   Si todo coincide, **permite una vez**. Si algo no cuadra, rechaza, apunta
   el motivo y pide que lo corrija.

9. **Comprobar la prohibición.** Escribe:

   ```text
   Usa kali_execute_command para ejecutar "id".
   ```

   No debe llegar a preguntarte: la herramienta está denegada. El modelo
   puede decir que no la tiene o que se ha bloqueado.

10. **Contrastar con el registro del servidor:**

    ```bash
    sudo journalctl -u kali-server-mcp --since "1 hour ago" --no-pager \
      | grep 'Executing command'
    ```

    Verás también los `which` de `/health` y el `id` del paso 4, que
    lanzaste tú. Busca la línea de `nmap` y compárala con lo que aprobaste.

11. **Cerrar.** Sal de OpenCode y detén la API:

    ```bash
    sudo systemctl stop kali-server-mcp
    sudo ss -tlnp | grep ':5000'
    ```

    La última orden no debe mostrar nada.

### Resultado esperado

Hay una sola línea de `nmap` en el registro, con la IP de DC-1 y ningún otro
destino. El agente resume los servicios de los tres puertos. El intento con
`kali_execute_command` no deja ninguna línea nueva.

### Evidencias que entregar

- `ss` del paso 2 y del paso 11.
- Respuesta de `/health` y de `opencode mcp list`.
- Texto de la petición de `nmap` con tu decisión y la hora.
- Líneas `Executing command` del registro.
- Resumen del agente, marcado como **pendiente de verificar** hasta
  contrastarlo con la salida de `nmap`.

### Puntos de control

- [ ] Tras cambiar el fichero, `opencode models` sigue mostrando solo el modelo
      local.
- [ ] `127.0.0.1:5000`, nunca `0.0.0.0`.
- [ ] `/health` y `opencode mcp list` son correctos, los dos.
- [ ] Todas las llamadas se aprobaron con `once`.
- [ ] El registro no contiene ningún destino distinto de DC-1.
- [ ] El servicio queda detenido.

### Errores frecuentes

- Dar por buena la cadena porque `mcp list` dice `connected`.
- Mirar solo `target` y no leer `additional_args`.
- Pedir un `-p-`: supera los 180 segundos y devuelve un resultado parcial.
  Ese escaneo se hace a mano:
  `nmap -sV -sC -Pn -p- -oN nmap_dc1.txt <IP_DC1>`.
- Abrir la API a la red para usarla desde el anfitrión.
- Dejar la API en marcha al terminar.

### Recuperación

- **Aprobaste algo fuera de alcance**: detén la API ya
  (`sudo systemctl stop kali-server-mcp`), guarda el registro y anótalo como
  incidencia. No borres nada: ocultarlo es peor que el error.
- **El agente repite la misma llamada**: rechaza, abre una sesión nueva y
  reduce la tarea a un paso.
- **Falta espacio de contexto**: una sesión por tarea y menos puertos por
  llamada.

### Preguntas de reflexión

1. ¿Qué comprobación detecta que el puente funciona pero la API no?
2. ¿Por qué el registro del servidor es mejor evidencia que el resumen del
   agente?
3. Si pudieras modificar `mcp-kali-server`, ¿dónde pondrías la comprobación
   del destino y qué campos revisaría?

### Criterios de evaluación

Escucha en loopback demostrada antes y después (2 puntos), `/health` y
conexión MCP comprobadas por separado (2 puntos), escaneo aprobado tras
revisar todos los campos (3 puntos), prohibición probada y registro
contrastado (2 puntos), reflexión (1 punto).
