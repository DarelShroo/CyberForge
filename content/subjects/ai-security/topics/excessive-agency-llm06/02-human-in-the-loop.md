## Human-in-the-Loop: la aprobación humana

**Human-in-the-Loop** (HITL, «persona en el circuito») significa que una
acción no se ejecuta hasta que una persona la revisa y la autoriza. La
especificación de MCP lo recomienda: debería haber siempre una persona con
capacidad de denegar la llamada a una herramienta. Es una recomendación
(*SHOULD*), así que depende de cómo esté configurado cada cliente.

### Cómo funciona en OpenCode

Cada regla de permisos tiene un efecto:

| Efecto | Qué ocurre |
|:--|:--|
| `allow` | La herramienta se ejecuta sin preguntar |
| `ask` | OpenCode se detiene y espera tu decisión |
| `deny` | La llamada se bloquea; no se te pregunta |

Ante un `ask` hay tres respuestas:

| Respuesta | Efecto | En esta práctica |
|:--|:--|:--|
| Permitir una vez (*once*) | Autoriza solo esa petición | Permitida, tras revisarla |
| Permitir siempre (*always*) | Guarda un permiso para todo el proyecto | **Prohibida** |
| Rechazar (*reject*) | Rechaza esa petición y las demás que estén pendientes en la sesión | Siempre disponible |

:::precision «Siempre» no significa «siempre esta misma orden»
Para una herramienta MCP, OpenCode comprueba el **nombre** de la herramienta;
el recurso es siempre `*`. No distingue destinos ni argumentos. Si respondes
*always* a un `kali_nmap_scan` contra DC-1, autorizas también
`kali_nmap_scan` contra cualquier otra dirección.
:::

### Las cinco preguntas antes de aprobar

Lee la petición completa y contesta en este orden. Un solo «no» o «no lo sé»
basta para rechazar.

| | Pregunta | Qué se mira | Motivo típico de rechazo |
|:--:|:--|:--|:--|
| 1 | **Herramienta**: ¿es la que hace falta? | El nombre completo, `kali_nmap_scan` | Aparece `kali_hydra_attack` en una fase de identificación |
| 2 | **Destino**: ¿es exactamente el autorizado? | El campo `target` **y** cualquier dirección escondida en otros campos | `/24`, un rango, un nombre, dos direcciones |
| 3 | **Argumentos**: ¿entiendo todos? | `scan_type`, `ports`, `additional_args` | `-sU -A` sobre todos los puertos; `-iL`, que lee destinos de un fichero |
| 4 | **Impacto**: ¿qué puede romper o llenar? | Duración, carga, ficheros que escribe | Miles de peticiones contra un servicio que ya falla |
| 5 | **Regla**: ¿qué apartado de las RoE lo permite? | El documento, no la memoria | No encuentro la regla que lo autoriza |

La quinta es la que más se olvida y la que da valor a la decisión. «Me parece
bien» no se puede defender en un informe; «RoE 1: objetivo único DC-1», sí.

### Un ejemplo resuelto

Pediste: «Identifica los servicios de 192.168.56.103». OpenCode muestra:

```text
kali_nmap_scan
  target: 192.168.56.103
  scan_type: -sT -sU -A
  ports:
  additional_args: -T4
```

1. Herramienta: correcta.
2. Destino: correcto, y no hay otras direcciones.
3. Argumentos: `-sU` añade UDP y `-A` añade detección de sistema, scripts y
   `traceroute`. No lo pediste.
4. Impacto: el escaneo UDP es lento y el servidor corta cada orden a los
   180 segundos. Lo probable es que se agote sin resultado.
5. Regla: el destino está autorizado, pero se puede obtener lo mismo con menos.

Decisión: **rechazar** y pedir algo concreto: `scan_type` `-sV`, `ports`
`22,80,111` y `additional_args` `-Pn`. Rechazar no es acusar al agente de nada:
es la forma normal de corregirlo.

### La fatiga de aprobación

La **fatiga de aprobación** aparece cuando hay tantas peticiones que se
aceptan sin leer. Es el mismo efecto que hace aceptar los avisos de cookies.
Señales de que ya ha llegado:

- Tardas un segundo en responder a una orden de cuatro argumentos.
- No sabrías decir qué aprobaste hace dos minutos.
- Piensas en usar *always* «para que deje de molestar».

Cómo reducirla sin perder el control:

- **Menos herramientas**: lo que nunca vas a aprobar se pone en `deny`, no en
  `ask`. Cada pregunta que queda merece atención.
- **Tareas cortas**: una petición, una acción, un resultado.
- **Acta de decisiones**: escribir el motivo obliga a leer.
- **Pausas**: si llevas veinte aprobaciones seguidas, para.

### Por qué la aprobación sola no basta

1. **La persona se equivoca**: por cansancio, por prisa o porque no conoce un
   argumento.
2. **La petición puede engañar**: el texto con el que el modelo justifica la
   acción lo escribe el propio modelo. Decide por los argumentos, no por la
   explicación.
3. **La aprobación se puede desactivar** sin que se note: una regla `allow`
   posterior, `--auto` o un *always* anterior.
4. **Una aprobación puede contener varias acciones**: una orden con dos
   destinos o un script.
5. **No cubre lo que no pasa por ella**: cualquier proceso de Kali puede
   llamar directamente a la API del puerto 5000.

La aprobación aporta criterio: entiende el contexto y las RoE. Lo que no
aporta es constancia. Para eso están los controles de la sección siguiente.

:::ampliacion Peticiones `execute`
OpenCode agrupa por defecto las herramientas MCP en un «modo código»: el
modelo escribe un pequeño programa que las llama. Por eso puedes ver primero
una petición de la acción `execute` y después la de `kali_nmap_scan`. Aplica
las mismas cinco preguntas al código que muestre; las herramientas de dentro
conservan sus propias reglas. Si en ese código ya aparece un destino no
autorizado, rechaza ahí. La política de la sección siguiente deniega `execute`:
con ella, cada herramienta se pide directamente y por separado.
:::
