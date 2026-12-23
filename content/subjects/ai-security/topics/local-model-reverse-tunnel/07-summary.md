## Resumen

- El anfitrión tiene el modelo en `127.0.0.1:11434`; Kali lo recibe por un
  túnel SSH inverso, sin abrir puertos ni usar `OLLAMA_HOST=0.0.0.0`.
- `-R puerto_remoto:destino:puerto` abre un puerto en el servidor SSH (Kali)
  y reenvía hacia un destino que ve el cliente (anfitrión). `-L` hace lo
  contrario. La orden se ejecuta **en el anfitrión**.
- `-N`, `ExitOnForwardFailure=yes` y `ServerAliveInterval=30` hacen el túnel
  solo-túnel, que falle de forma visible y que detecte caídas.
- `sshd` de Kali decide: `AllowTcpForwarding` (permite o impide `-R`),
  `GatewayPorts` (con `yes` publica el puerto: fallo silencioso) y
  `PermitListen` (limita puertos; con esta orden, `localhost:11434`).
- La evidencia obligatoria es `ss -tlnp | grep -E "11434|1234"`: `curl`
  funciona aunque el puerto esté publicado.
- Loopback protege de la red, no de otros usuarios de Kali.
- DC-1 se identifica por su MAC y su concesión DHCP, sin escanear el
  segmento. `nmap -sn /24` sale del alcance.
- Se diagnostica por capas: motor, SSH, reenvío, escucha, respuesta.

### Para ampliar

- [Manual de `ssh(1)`](https://man.openbsd.org/ssh)
- [Manual de `sshd_config(5)`](https://man.openbsd.org/sshd_config)
- [Documentación de Ollama: variables de entorno y FAQ](https://docs.ollama.com/faq)
- [Manual de VBoxManage](https://www.virtualbox.org/manual/topics/vboxmanage.html)
