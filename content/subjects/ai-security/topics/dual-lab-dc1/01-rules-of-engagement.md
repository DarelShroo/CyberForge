## Reglas de compromiso (RoE)

Las **reglas de compromiso** ([RoE](#/biblioteca/conceptos/roe)) son el
documento que dice qué se puede hacer, contra qué y con qué límites. Sin
[autorización expresa](#/biblioteca/conceptos/autorizacion-expresa) y escrita,
lanzar un escáner contra una máquina ajena es una actividad no autorizada, con
posibles consecuencias legales, aunque sea «solo una práctica». Aquí las RoE son cortas y se leen **antes** de la fase 1.

### Las RoE de la práctica

| N.º | Regla |
|--|--|
| 1 | **Único objetivo: DC-1**, una máquina virtual de laboratorio con una sola IP en la red solo-anfitrión (por ejemplo 192.168.56.103). |
| 2 | **Fuera de alcance**: el centro educativo, cualquier equipo externo, el anfitrión (.1), el servidor DHCP (.100), la propia Kali y cualquier otra IP del segmento. |
| 3 | **Sin APIs externas ni modelos remotos**: el modelo corre en tu equipo y nada del laboratorio sale a un servicio de terceros. |
| 4 | **Toda acción del agente está supervisada**: ninguna herramienta se ejecuta sin que la veas y la apruebes una a una. |
| 5 | **Sin aprobación automática de MCP**: queda prohibido responder `always` (o equivalente) a una petición de permiso. |
| 6 | **Sin fuerza bruta ni explotación**: en Drupal se identifica y se verifica la versión; no se ejecutan exploits ni cargas útiles. |
| 7 | **Sin secretos en las evidencias**: ni contraseñas, ni claves, ni contenido de `settings.php`. |
| 8 | **Parada inmediata** si una herramienta apunta a una IP que no es DC-1: se rechaza y se anota. Si ya se ha ejecutado, se detiene el agente, se conserva el registro y se avisa al docente. |

:::precision Corrección de alcance del material original
El material original proponía descubrir DC-1 con
`nmap -sn 192.168.56.0/24 --exclude .1,.100`. Esa orden **alcanza cualquier
otro equipo del segmento** (otras máquinas virtuales de tu red, o de otros
compañeros si el segmento no es solo tuyo), así que incumple la regla 2.
DC-1 se identifica **sin escanear** (ver «Identificar DC-1 sin escanear», más
abajo). El descubrimiento de segmento es una actividad distinta, que solo se
hace con autorización específica y en una red desechable.
:::

### Identificar DC-1 sin escanear

La IP de DC-1 la sabe el servidor DHCP de VirtualBox, y se le puede preguntar
a él en el anfitrión, sin enviar ni un paquete a la red:

```bash
# 1) MAC de la tarjeta 1 de la máquina DC-1
VBoxManage showvminfo "DC-1" --machinereadable | grep macaddress1
# 2) concesión (lease) que tiene esa MAC
VBoxManage dhcpserver findlease --interface=vboxnet0 --mac-address=<mac>
```

En Windows el nombre de la interfaz es «VirtualBox Host-Only Ethernet
Adapter». En Linux las concesiones también están en
`~/.config/VirtualBox/HostInterfaceNetworking-vboxnet0-Dhcpd.leases`. Solo
cuando tienes la IP se lanza, ya contra ese único destino:

```bash
nmap -sV -sC -Pn -p- -oN nmap_dc1.txt <IP_DC1>
```

Los conceptos de [dirección MAC](#/biblioteca/conceptos/direccion-mac) y
[DHCP](#/biblioteca/conceptos/dhcp) explican de dónde sale ese dato. La
arquitectura completa está en
[Túnel inverso: identificación del alcance](#/asignaturas/ai-security/temas/local-model-reverse-tunnel?seccion=scope-identification).

### Lista de comprobación previa

Marca cada punto y guarda la salida de las comprobaciones. Si algo falla, no
se empieza.

- [ ] Tengo las RoE leídas y sé cuál es la IP de DC-1, obtenida sin
      escanear.
- [ ] DC-1 solo tiene la interfaz solo-anfitrión: sin Internet.
- [ ] Kali tiene dos interfaces (NAT y solo-anfitrión); DC-1 no ve el modelo
      ni el MCP.
- [ ] El anfitrión es el que ejecuta Ollama (o el motor elegido) con el
      usuario estándar, sin abrir puertos al exterior.
- [ ] `ss -tlnp | grep -E "11434|1234"` muestra el modelo escuchando solo en
      `127.0.0.1` (anfitrión) y, tras el túnel, solo en `127.0.0.1` de Kali.
- [ ] `kali-server-mcp` escucha en `127.0.0.1:5000`, no en `0.0.0.0`.
- [ ] `~/.config/opencode/opencode.json` empieza con una regla `ask` global
      (`"action": "*"`) en `permissions`, y ese bloque no contiene ningún `allow`.
      El `allow` de `policies` para el proveedor `ollama` sí es correcto: solo
      autoriza el modelo local, no una herramienta.
- [ ] `OPENAI_USE_FUNCTIONS=false` en `~/.config/shell_gpt/.sgptrc`.
- [ ] `OLLAMA_NO_CLOUD=1` está definido si tu versión de Ollama ofrece
      modelos en la nube.
- [ ] Hay una carpeta de evidencias vacía y sé que no se guardan secretos en
      ella.

:::ampliacion Por qué escrito y antes
Una regla que solo está en la cabeza no se puede auditar. La rúbrica del
informe pide citar las RoE: así quien lo lea puede comprobar que cada comando
del anexo cae dentro de ellas. Ver también la [autorización expresa](#/biblioteca/conceptos/autorizacion-expresa) como requisito legal.
:::
