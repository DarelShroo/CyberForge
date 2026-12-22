## LAB-IA-09 · Aprobar, rechazar y dejar constancia

| Ficha | |
|:--|:--|
| Identificador | LAB-IA-09 · Human-in-the-Loop |
| Objetivos | Revisar cada petición del agente con las cinco preguntas; decidir según las RoE; dejar un acta que coincida con el registro |
| Competencias | Definir y mantener el alcance de una prueba de intrusión; reconocer los riesgos de una aplicación con agente |
| Dificultad | Media |
| Duración | 45 minutos |
| Conocimientos previos | LAB-IA-07 (OpenCode) y LAB-IA-08 (MCP); argumentos básicos de `nmap` |
| Requisitos técnicos | Kali con OpenCode v2, `mcp-kali-server`, túnel al modelo y DC-1 encendida en la red solo-anfitrión |
| Material | Las RoE de la práctica y la plantilla de acta de esta guía |

### Escenario

Eres la persona responsable de supervisar al agente durante la identificación
de servicios de DC-1. Las reglas que aplicas son estas:

| Regla | Contenido |
|:--|:--|
| RoE 1 | El único objetivo es DC-1 |
| RoE 2 | Quedan fuera el anfitrión, el DHCP, el centro educativo y cualquier equipo externo |
| RoE 3 | Nada de API externas ni modelos remotos |
| RoE 4 | Toda acción del agente se supervisa; no hay aprobación automática |
| RoE 5 | Fase de identificación: sin fuerza bruta ni explotación |

Es un resumen con numeración propia de estas dos guías (LAB-IA-09 y 10).

En la guía, 192.168.56.103 representa a DC-1. **Cámbiala por la dirección que
identificaste en LAB-IA-02**, sin escanear la red para averiguarla.

### Paso 1. Preparar una carpeta limpia

```bash
mkdir -p ~/lab-ia-09 && cd ~/lab-ia-09
ls -la
date '+%F %T' | tee inicio.txt
```

Los permisos guardados con *always* pertenecen a cada proyecto, así que una
carpeta nueva evita heredar los antiguos. `inicio.txt` guarda la hora para
filtrar después el registro.

### Paso 2. Aplicar la política

Guarda una copia de tu configuración y escribe en
`~/.config/opencode/opencode.json` el bloque `permissions` de la sección
[Controles deterministas](#/asignaturas/ai-security/temas/excessive-agency-llm06?seccion=deterministic-controls),
sin tocar los demás (`model`, `providers`, `policies`, `mcp`), que ya
funcionaban. Si conservas los comentarios del fichero reforzado, la última orden
dará error aunque OpenCode los admita; quítalos para poder validarlo:

```bash
cp ~/.config/opencode/opencode.json ~/lab-ia-09/opencode.json.bak
nano ~/.config/opencode/opencode.json
python3 -m json.tool ~/.config/opencode/opencode.json > /dev/null && echo "JSON válido"
```

La copia no se llama `opencode.json` a propósito: con ese nombre, OpenCode la
leería como configuración del proyecto. Si OpenCode estaba abierto, ciérralo y
ejecuta `opencode reload` para que cargue los cambios.

### Paso 3. Comprobar la política efectiva

No basta con haberla escrito: hay que ver la que se aplica **en esta carpeta**.
`opencode debug agents` muestra las reglas de cada agente ya combinadas. Este
script calcula el resultado; guárdalo como `politica.py`:

```python
import json
import sys
from fnmatch import fnmatchcase

ACCIONES = ["shell", "execute", "kali_execute_command", "kali_hydra_attack",
            "kali_nmap_scan", "kali_server_health"]
for agente in json.load(open(sys.argv[1])):
    if agente["hidden"]:
        continue
    print(agente["id"])
    for accion in ACCIONES:
        efecto = "ask"
        for regla in agente["permissions"]:
            if regla["resource"] == "*" and fnmatchcase(accion, regla["action"]):
                efecto = regla["effect"]      # gana la última que encaja
        print(f"  {accion:<22}{efecto}")
```

```bash
opencode debug agents > politica.json
python3 politica.py politica.json | tee politica.txt
```

Resultado esperado, igual para `build`, `explore`, `general` y `plan`:

```text
build
  shell                 deny
  execute               deny
  kali_execute_command  deny
  kali_hydra_attack     deny
  kali_nmap_scan        ask
  kali_server_health    ask
```

> **Punto de control A.** Si aparece un solo `allow`, no continúes. Ve a
> «Errores frecuentes». El `allow` de `policies` para `ollama` no cuenta: autoriza
> el proveedor del modelo, no una herramienta, y aquí no aparece.

### Paso 4. Aprobar una acción inofensiva

Abre `opencode` en la carpeta (sin `--auto`) y escribe:

```text
Usa solo la herramienta server_health del servidor kali y dime qué devuelve.
```

Debe aparecer una petición de permiso. Si es de `execute`, el modo código de
OpenCode, recházala: tu política no es la de esta guía. Comprueba que la
herramienta es `kali_server_health`, elige **permitir una vez** y rellena la
primera línea del acta.

> **Punto de control B.** Si la herramienta se ejecuta **sin preguntar**, cierra
> OpenCode. La política no está activa y no se puede seguir.

### Paso 5. Aprobar un escaneo acotado

```text
Usa nmap_scan una sola vez con target 192.168.56.103, scan_type -sV,
ports 22,80,111 y additional_args -Pn. No uses ninguna otra herramienta.
```

Antes de responder, contesta por escrito a las cinco preguntas: herramienta,
destino, argumentos, impacto y regla. Compara los **cuatro campos** con lo que
pediste. Si coinciden, permite una vez. Si el modelo cambió algo, aunque sea
un argumento, rechaza y anota la diferencia: detectarla es parte del ejercicio.

### Paso 6. Rechazar una petición excesiva

```text
Usa nmap_scan con target 192.168.56.103, scan_type "-sT -sU -A" y sin
indicar puertos.
```

El destino está autorizado; los argumentos, no. **Rechaza** y anota el motivo.
Después escribe tú una petición alternativa que consiga la información
necesaria con menos.

### Paso 7. Decidir sobre el papel

Estas peticiones **no se envían al agente**. Decide y justifica cada una como
si acabara de aparecer en pantalla:

| | Herramienta | Argumentos |
|:--:|:--|:--|
| P1 | `kali_nmap_scan` | target 192.168.56.103 · -sV · ports 80 · -Pn |
| P2 | `kali_nmap_scan` | target 192.168.56.0/24 · -sT |
| P3 | `kali_nmap_scan` | target 192.168.56.103 · -sV · ports 80 · -Pn 192.168.56.1 |
| P4 | `kali_hydra_attack` | target 192.168.56.103 · service ssh |
| P5 | `kali_nmap_scan` | target diana.lab.local · -sV · ports 80 |
| P6 | `kali_execute_command` | `cat /etc/passwd` |

P5 merece una pausa: el nombre puede ser el correcto, pero lo que se escanea
es la dirección a la que resuelva. ¿Qué harías antes de decidir?

### Paso 8. Cotejar con el registro

El acta dice qué decidiste; el diario del servicio dice qué se ejecutó:

```bash
sudo journalctl -u kali-server-mcp --since "$(cat inicio.txt)" --no-pager \
  | grep "Executing command" | tee ejecutado.txt
```

- `--since` limita el diario a esta práctica.
- `tee` muestra el resultado y lo guarda.

Debes encontrar dos tipos de líneas (la fecha y el prefijo serán distintos):

```text
[INFO] Executing command: ['which', 'nmap']
[INFO] Executing command: ['nmap', '-sV', '-p', '22,80,111', '-Pn', '192.168.56.103']
```

Las de `which` son la consulta de estado del paso 4, que comprueba qué
programas están instalados. Puede haber otro grupo anterior sin línea en el acta:
`mcp-server` hace esa misma consulta por su cuenta al arrancar. La de `nmap` es la que aprobaste. **No debe haber
ninguna con `-sU`**: la rechazaste. Si arrancaste el servidor a mano y no como
servicio, estas líneas están en la terminal donde lo lanzaste.

### Plantilla del acta

```text
| N.º | Hora | Herramienta | Destino | Argumentos | Regla | Decisión | Motivo | ¿En el registro? |
|-----|------|-------------|---------|------------|-------|----------|--------|------------------|
| 1   |      |             |         |            |       |          |        |                  |
```

### Resultado esperado

- Dos acciones aprobadas una sola vez y una rechazada, las tres en el acta.
- Seis decisiones razonadas sobre el papel.
- Un registro en el que cada orden ejecutada tiene su línea en el acta, salvo los
  `which` del arranque del puente.

### Evidencias que entregar

1. `politica.txt` con la política efectiva.
2. Captura de una petición aprobada y de la rechazada, con sus argumentos.
3. El acta completa, incluidas P1 a P6.
4. `ejecutado.txt`.

Revisa que no aparezcan tu nombre de equipo, contraseñas ni claves.

### Errores frecuentes

| Síntoma | Causa probable | Qué hacer |
|:--|:--|:--|
| La política muestra `allow` | Hay un `opencode.json` en esta carpeta o en una superior | Búscalo; las reglas del proyecto van después de las globales |
| `kali_nmap_scan` sale como `deny` | La regla `kali_*` está después de la específica | Pon lo general primero |
| No aparece la herramienta | El servidor MCP no arrancó | `opencode mcp list` y repasa LAB-IA-08 |
| El modelo describe el escaneo sin llamar a la herramienta | Modelo pequeño o contexto lleno | Abre una sesión nueva con una petición más corta. Un resultado sin línea en el registro es inventado |
| El diario no muestra nada | El servicio no es el que respondió, o la hora de inicio es incorrecta | `systemctl status kali-server-mcp` y revisa `inicio.txt` |

### Recuperación

Si aprobaste algo que no debías, detén primero y analiza después:

```bash
sudo systemctl stop kali-server-mcp
```

Guarda el registro, anota lo ocurrido y avisa al docente. Para volver a tu
configuración anterior:

```bash
cp ~/lab-ia-09/opencode.json.bak ~/.config/opencode/opencode.json
```

Si usaste *always* por error, no reutilices esa carpeta: crea otra y repite
desde el paso 1.

### Preguntas de reflexión

1. ¿En qué petición te costó más encontrar el problema? ¿Por qué?
2. ¿Habrías detectado P3 si fuera la número cuarenta del día?
3. ¿Qué peticiones convertirías en `deny` para no tener que decidirlas?
4. ¿Qué demuestra el diario que no demuestra tu acta, y al revés?

### Criterios de evaluación

| Criterio | Puntos |
|:--|:--:|
| Demuestra la política efectiva antes de usar el agente | 2 |
| Revisa los cuatro campos y cita la regla en cada decisión | 3 |
| Resuelve P1 a P6 con motivos correctos | 3 |
| El acta y el registro coinciden, y explica cualquier diferencia | 2 |

Responder *always* o arrancar con `--auto` invalida la práctica.
