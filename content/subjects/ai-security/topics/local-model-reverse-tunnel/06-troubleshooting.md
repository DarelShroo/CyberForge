## Incidencias frecuentes

Diagnostica de fuera hacia dentro: ¿hay conexión SSH?, ¿se creó el reenvío?,
¿escucha el extremo?, ¿responde el motor? Una orden por capa evita adivinar.

| Síntoma | Causa | Comprobación | Solución |
|:--|:--|:--|:--|
| `Connection refused` al abrir el túnel | `sshd` parado en Kali, o IP equivocada | En Kali, `systemctl is-active ssh`; `ip -br address` | `sudo systemctl start ssh`; usar la IP de la tarjeta solo-anfitrión |
| `Permission denied (publickey)` | La clave no está autorizada o es otra | `ssh -v ...` y ver qué clave ofrece | Añadir la `.pub` a `authorized_keys`; permisos 700 en `~/.ssh` y 600 en `authorized_keys` |
| `remote port forwarding failed for listen port 11434` | `AllowTcpForwarding no` o `local`, o `PermitListen` no lo permite | `sudo sshd -T \| grep -iE 'allowtcp\|permitlisten'` | `AllowTcpForwarding yes`, `PermitListen localhost:11434` (no `127.0.0.1`), recargar |
| Lo mismo, pero el puerto sí está ocupado | Otro proceso (o un túnel anterior) usa el 11434 de Kali | `sudo ss -tlnp \| grep 11434` en Kali | Cerrar ese proceso o túnel; reintentar |
| `curl` en Kali da `Failed to connect` o `Connection refused` | Nadie escucha en Kali: el túnel no está abierto | En Kali, `ss -tlnp \| grep 11434` no muestra nada | Abrir el túnel desde el anfitrión |
| `curl` en Kali conecta, pero da `Recv failure: Connection reset` o `Empty reply` | El túnel existe, pero el motor del anfitrión está parado | La ventana de `ssh` dice `connect_to 127.0.0.1 port 11434: failed`; en el anfitrión, `ss -tlnp \| grep 11434` | Arrancar el motor; no cambiar el túnel |
| `curl` funciona desde Kali y desde otro equipo | `GatewayPorts yes`: el puerto está publicado | `ss -tlnp` en Kali muestra `0.0.0.0:11434` | `GatewayPorts no`, recargar, reabrir el túnel |
| `404` o `page not found` en la API | Ruta incorrecta: falta `/v1` con clientes compatibles con OpenAI | `curl .../v1/models` frente a `.../models` | Usar `http://127.0.0.1:11434/v1` como URL base |
| `model not found` | El nombre pedido no existe en el motor | `ollama list` en el anfitrión | Pedir el nombre exacto o crear el modelo |
| El túnel se cae al rato | Conexión inactiva cortada por NAT o suspensión del equipo | Mensajes de `ssh`; el proceso ha terminado | Mantener `ServerAliveInterval=30`; evitar suspender; reabrir |
| `ss` no muestra el proceso | Falta de privilegios | Ejecutar `ss -p` sin `sudo` | Usar `sudo ss -tlnp` |
| En PowerShell, `curl` da otro formato de error | `curl` es un alias de `Invoke-WebRequest` | `Get-Command curl` | Usar `curl.exe` |

### Orden de diagnóstico

1. `ss -tlnp | grep 11434` en el **anfitrión**: ¿escucha el motor y en
   `127.0.0.1`?
2. `ssh -v ...`: ¿llega a autenticarse y a pedir el reenvío?
3. `ss -tlnp | grep 11434` en **Kali**: ¿existe el extremo del túnel y a quién
   escucha?
4. `curl` local en Kali a `/api/tags` y a `/v1/models`: ¿responde el motor?
5. `curl` desde fuera de Kali: no debería responder.

Si la respuesta de un paso no es la esperada, no avances: arregla ese paso.

## Cierre del entorno

Al terminar la sesión deja todo como estaba:

1. Cierra el túnel (`Ctrl+C`) y comprueba en Kali que ya no escucha el 11434.
2. En Kali, detén el servidor SSH si no lo necesitas:
   `sudo systemctl stop ssh`. Si lo habías activado para arrancar siempre,
   `sudo systemctl disable ssh`.
3. Restaura las opciones de `sshd_config` que cambiaste (o guarda las nuevas
   si son las definitivas) y comprueba con `sshd -T`.
4. Guarda las evidencias en una carpeta fuera de Kali y sin claves privadas.
5. Apaga DC-1 y Kali. Si no vas a seguir con la práctica, para el motor del
   anfitrión o quita variables que hayas cambiado.
6. Comprueba que el anfitrión no tiene puertos nuevos abiertos
   (`ss -tlnp`).
