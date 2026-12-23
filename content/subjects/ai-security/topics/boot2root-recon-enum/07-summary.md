## Resumen

- El objetivo se **identifica** (DHCP, MAC, `nmap -sn`, `arp-scan`); la IP de DC-1 es dinámica y nunca se presupone. El único objetivo autorizado es DC-1: descubrir no es autorizar.
- `nmap -sV -p-` revela servicios y versiones en todos los puertos. Cada parámetro responde a una necesidad: versión (`-sV`), puertos altos como el de `rpc.statd` (`-p-`), velocidad razonable (`-T4`).
- Una versión detectada es una **huella**, no una certeza; una versión antigua es una **hipótesis** de vulnerabilidad, no un hallazgo. Debian parchea sin cambiar el número de versión.
- Salida de DC-1: SSH (22), Apache (80), `rpcbind` (111) y `rpc.statd` en un puerto dinámico. El servicio web es la fuente más rica de enumeración.
- Cabeceras (`curl -I`), `whatweb` y `nikto` dan la huella web; nikto es ruidoso y sus avisos son hipótesis.
- El fuzzing (`gobuster`, `dirb`, `ffuf`) con wordlists de `/usr/share/wordlists` y SecLists descubre rutas no enlazadas pero accesibles. `200` existe, `301/302` redirige, `403` existe pero está prohibido, `404` no existe.
- Se confirma Drupal 7 por varias fuentes concordantes; la siguiente pregunta es **qué versión menor** y **qué se sabe de ella**, siempre contrastando.

### Para el informe

Guarda: la salida de descubrimiento (con la MAC), la de `nmap -sV`, las cabeceras y la salida de fuzzing; separa observaciones e hipótesis; clasifica cada candidato con su justificación.
