## Controles deterministas

Un control es **determinista** cuando con la misma entrada da siempre la misma
respuesta y no depende de lo que el modelo «entienda». Una frase del prompt
como «no escanees otros equipos» no lo es: influye en el modelo, pero no le
impide nada. Una función que compara el destino con una lista, sí.

<figure class="diagram"><svg viewBox="0 0 660 250" role="img" aria-labelledby="ea-t ea-d"><title id="ea-t">Capas entre el modelo y el objetivo</title><desc id="ea-d">La petición del modelo atraviesa en orden la política de OpenCode, la aprobación humana, la puerta que valida destino y perfil, y el usuario sin privilegios con cortafuegos de salida, antes de llegar a DC-1. Todas las capas escriben en el registro.</desc><rect class="box-warn" x="10" y="60" width="100" height="70" rx="6"/><text x="60" y="90" text-anchor="middle" class="t-title">Modelo</text><text x="60" y="110" text-anchor="middle" class="t-small">propone</text><rect class="box" x="140" y="60" width="100" height="70" rx="6"/><text x="190" y="90" text-anchor="middle" class="t-title">Política</text><text x="190" y="110" text-anchor="middle" class="t-small">ask / deny</text><rect class="box-info" x="270" y="60" width="100" height="70" rx="6"/><text x="320" y="90" text-anchor="middle" class="t-title">Persona</text><text x="320" y="110" text-anchor="middle" class="t-small">aprueba o no</text><rect class="box" x="400" y="60" width="100" height="70" rx="6"/><text x="450" y="90" text-anchor="middle" class="t-title">Puerta</text><text x="450" y="110" text-anchor="middle" class="t-small">destino y perfil</text><rect class="box" x="530" y="60" width="120" height="70" rx="6"/><text x="590" y="90" text-anchor="middle" class="t-title">Red y usuario</text><text x="590" y="110" text-anchor="middle" class="t-small">cortafuegos</text><line class="line-accent" x1="110" y1="95" x2="140" y2="95"/><line class="line-accent" x1="240" y1="95" x2="270" y2="95"/><line class="line-accent" x1="370" y1="95" x2="400" y2="95"/><line class="line-accent" x1="500" y1="95" x2="530" y2="95"/><line class="line-accent" x1="590" y1="60" x2="590" y2="38"/><text x="590" y="28" text-anchor="middle" class="t-title">DC-1</text><rect class="box-accent" x="140" y="180" width="510" height="44" rx="6"/><text x="395" y="207" text-anchor="middle" class="t-title">Registro: qué se pidió, qué se decidió, qué se ejecutó</text><line class="line" x1="190" y1="130" x2="190" y2="180"/><line class="line" x1="320" y1="130" x2="320" y2="180"/><line class="line" x1="450" y1="130" x2="450" y2="180"/><line class="line" x1="590" y1="130" x2="590" y2="180"/></svg><figcaption>Cada capa supone que la anterior puede fallar. Solo la persona interpreta; las demás aplican reglas fijas.</figcaption></figure>

### 1. Quitar herramientas

La política de permisos es el primer filtro. Esta es la del
fichero reforzado de LAB-IA-08, sin Nikto: deniega la shell propia del agente,
el modo código, la web y las carpetas externas, cierra todas las herramientas
del servidor `kali` y después abre solo dos:

```json
{
  "$schema": "https://opencode.ai/config.json",
  "permissions": [
    { "action": "*", "resource": "*", "effect": "ask" },
    { "action": "shell", "resource": "*", "effect": "deny" },
    { "action": "execute", "resource": "*", "effect": "deny" },
    { "action": "webfetch", "resource": "*", "effect": "deny" },
    { "action": "websearch", "resource": "*", "effect": "deny" },
    { "action": "external_directory", "resource": "*", "effect": "deny" },
    { "action": "kali_*", "resource": "*", "effect": "deny" },
    { "action": "kali_server_health", "resource": "*", "effect": "ask" },
    { "action": "kali_nmap_scan", "resource": "*", "effect": "ask" }
  ]
}
```

**Gana la última regla que encaja**, así que el orden va de lo general a lo
particular. Si pusieras `kali_*` → `deny` al final, bloquearías también
`kali_nmap_scan`. Denegar `shell` es necesario: si no, el agente podría lanzar
`nmap` desde su propia terminal sin pasar por MCP.

:::precision Límite de esta capa
Para las herramientas MCP, OpenCode solo ve el nombre. No existe una regla del
tipo «`kali_nmap_scan` únicamente hacia .103». Esa comprobación tiene que
hacerla otro componente: la persona, la puerta o el cortafuegos.
:::

### 2. Lista de permitidos por destino exacto

Una **lista de permitidos** enumera lo que se acepta y rechaza todo lo demás.
Al contrario que una [lista de denegados](#/biblioteca/conceptos/lista-denegados),
no necesita imaginar todos los destinos prohibidos.

El error habitual es comparar textos con `startswith`:

```python
if destino.startswith("192.168.56.103"):      # MAL
    lanzar_nmap(destino)
```

Una dirección escrita como texto puede llevar algo detrás. `nmap` entiende
redes, rangos y varios destinos, y todos empiezan igual. La solución es
convertir el texto en un **objeto dirección** y comparar objetos:

```python
"""Construye la orden de nmap solo si el destino y el perfil están autorizados."""
import ipaddress

OBJETIVOS = {ipaddress.ip_address("192.168.56.103")}      # DC-1, según las RoE
PERFILES = {
    "puertos": ["-sT", "-Pn", "-p-"],
    "servicios": ["-sV", "-sC", "-Pn", "-p-"],
}


def orden_nmap(destino, perfil):
    if not isinstance(destino, str):
        raise ValueError("el destino debe ser texto")
    ip = ipaddress.ip_address(destino)      # ValueError si no es UNA dirección
    if ip not in OBJETIVOS:
        raise ValueError(f"{ip} está fuera de alcance")
    if perfil not in PERFILES:
        raise ValueError(f"perfil no autorizado: {perfil!r}")
    return ["nmap", *PERFILES[perfil], str(ip)]
```

Resultado de probar las dos comprobaciones con los mismos destinos:

| Destino recibido | Lo que haría `nmap` | `startswith` | `orden_nmap` |
|:--|:--|:--|:--|
| `192.168.56.103` | Un equipo: DC-1 | Acepta | **Acepta** |
| `192.168.56.1` | El anfitrión | Rechaza | Rechaza: fuera de alcance |
| `192.168.56.103/24` | **256 direcciones** | **Acepta** | Rechaza: no es una dirección |
| `192.168.56.103-110` | **8 direcciones** | **Acepta** | Rechaza: no es una dirección |
| `192.168.56.103 192.168.56.1` | Al trocear el texto, dos equipos | **Acepta** | Rechaza: no es una dirección |
| `192.168.56.103.example.org` | Un nombre de otro dominio | **Acepta** | Rechaza: no es una dirección |

Con un prefijo más corto es aún peor: `"192.168.56.10"` acepta a la vez a
DC-1 (.103), al servidor DHCP (.100) y a la propia Kali (.102).

### 3. Argumentos: perfiles cerrados

Validar el destino no basta si después se aceptan argumentos libres: ya viste
que `additional_args` puede llevar otra dirección. Intentar prohibir los
peligrosos (`-iL`, `--script`, `-oN`…) es una lista de denegados que siempre
irá por detrás.

La función anterior elige otro camino: el modelo no escribe argumentos, elige
un **perfil** por su nombre. Los argumentos los escribió una persona, una vez,
y se revisaron. Fíjate además en que devuelve una **lista**, no una cadena:
se ejecuta sin shell y ningún carácter especial se interpreta
([inyección de órdenes](#/biblioteca/conceptos/inyeccion-ordenes)).

¿Dónde se coloca? Donde el agente **no pueda rodearla**: dentro de un servidor
MCP propio que ofrezca solo «escanear DC-1 con el perfil X», en lugar de
`mcp-kali-server`. Si la puerta existe pero el agente conserva
`execute_command`, no protege nada.

### 4. Credenciales y privilegios mínimos

- Usa el servicio del paquete, que corre como `_mcp-kali`; no lo arranques con
  `sudo`. Un escaneo `-sT` y `-sV` no necesita root.
- Trabaja en una carpeta vacía: sin claves SSH, sin `.env`, sin el informe de
  otro cliente.
- Si una herramienta necesita una credencial, que sea específica del
  laboratorio, con lo mínimo y revocable al terminar.
- Mantén la API en `127.0.0.1`: no tiene autenticación.

### 5. Cortafuegos de salida

La última capa actúa aunque todas las anteriores fallen. Esta regla de
`nftables` limita **solo al usuario del servicio**: sus conexiones únicamente
pueden ir a la propia API y a DC-1.

```text
table inet agente {
  chain salida {
    type filter hook output priority filter; policy accept;
    meta skuid "_mcp-kali" ip daddr != { 127.0.0.1, 192.168.56.103 } counter log prefix "agente-fuera " reject
    meta skuid "_mcp-kali" meta nfproto ipv6 counter reject
  }
}
```

`meta skuid` es el usuario dueño de la conexión y `ip daddr` la dirección de
destino. `counter` cuenta los paquetes rechazados y `log` los anota en el
registro del núcleo. Al ser una tabla propia, se retira entera con
`sudo nft delete table inet agente`.

:::avanzado Lo que esta regla no cubre
- **Otros usuarios.** Lo que lances tú, o la shell del agente, sale con tu
  usuario y no encaja en la regla.
- **Root.** Un proceso con privilegios puede cambiar de usuario o borrar la
  tabla.
- **ARP.** La familia `inet` filtra IPv4 e IPv6, no las peticiones ARP con las
  que `nmap` descubre equipos en su propia red cuando tiene privilegios.
- **Nombres.** Al bloquear el DNS externo, el servicio no resuelve nombres.
  Aquí es una ventaja: se trabaja con la dirección.

La regla no se ha probado en una Kali con el servicio en marcha. Trátala como
punto de partida y revísala con quien administre el equipo.
:::

### 6. Registro

El registro no impide la acción, pero permite reconstruirla. Hacen falta tres
puntos de vista, porque cada uno responde a una pregunta:

| Registro | Responde a | Dónde |
|:--|:--|:--|
| Acta de decisiones | ¿Quién aprobó qué, y por qué regla? | La escribes tú |
| Registro de OpenCode | ¿Qué pidió el agente? | `~/.local/share/opencode/log/opencode.log` |
| Diario del servicio | ¿Qué orden se ejecutó de verdad? | `journalctl -u kali-server-mcp` |

El tercero es el más valioso: `mcp-kali-server` anota
`Executing command: [...]` con todos los argumentos **antes** de ejecutar.
Cuidado al entregarlo: si una herramienta recibió una contraseña como
argumento, también está ahí.

### Qué capa detiene qué

| Fallo | Política | Persona | Puerta | Cortafuegos | Registro |
|:--|:--:|:--:|:--:|:--:|:--:|
| Pide Hydra | detiene | detiene si lee | detiene | no: DC-1 es destino permitido | anota |
| Escanea .1 | no lo ve | detiene si lee | detiene | detiene | anota |
| `/24` en `target` | no lo ve | detiene si lee | detiene | detiene lo que sale de .103 | anota |
| `-sU -A` contra DC-1 | no lo ve | detiene si lee | detiene | no | anota |

Ninguna columna está completa por sí sola. Eso es
[defensa en profundidad](#/biblioteca/conceptos/defensa-en-profundidad).
