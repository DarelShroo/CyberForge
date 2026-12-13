## Snort: instalación, configuración y registros

**Snort** es el IDS/IPS de código abierto más usado; hoy lo mantiene Cisco
Talos. Tiene tres funciones:
- **rastreo** de paquetes (*sniffer*);
- **registro** de paquetes para la notificación en línea y el análisis
  posterior;
- **prevención de intrusiones** basada en las amenazas conocidas.

Es un IDS/IPS completo. Su alternativa más extendida, **Suricata** (de la
OISF), usa la misma sintaxis de reglas, es multihilo y analiza los
protocolos de aplicación (HTTP, TLS, DNS). Es la que se usa en el
laboratorio.

### Instalación y servicio

El material instala Snort 2 desde los repositorios (en una Raspberry Pi):
`apt install snort`. El instalador pregunta el rango de la red que se
protege, por ejemplo `192.168.1.0/24`. Queda como servicio:

| Orden | Efecto |
|---|---|
| `systemctl enable snort` | Arranca con la máquina |
| `systemctl disable snort` | No arranca con la máquina |
| `systemctl start` / `stop` | Arranca o detiene |
| `systemctl status snort` | Estado |
| `systemctl restart snort` | Necesario tras cambiar reglas o configuración |

> **Hoy.** La rama actual es Snort 3, y Debian 12 ya no incluye Snort.
> Snort 3 se configura en Lua (`snort.lua`) y se instala desde el código o
> desde paquetes de terceros. Suricata está en `bookworm-backports` y en
> Ubuntu.

### Configuración

En `/etc/snort/snort.conf` (Snort 2):
- `ipvar HOME_NET 192.168.1.0/24`: la red protegida;
- `ipvar EXTERNAL_NET !$HOME_NET`: todo lo demás;
- `include $RULE_PATH/local.rules`: las **reglas propias**.

Snort carga a la vez las **reglas de la comunidad** y las **personalizadas**
de `local.rules`, todas en el mismo directorio.

En **Suricata** lo mismo está en `/etc/suricata/suricata.yaml`:
- `vars → address-groups`, con `HOME_NET` y `EXTERNAL_NET`;
- `default-rule-path` y la lista `rule-files`.

### Registro de alertas y envío al SIEM

Snort escribe las alertas en un fichero; el material usa
`/var/log/snort_alerts.log` y lo sigue en vivo con `tail -f`. Para enviarlas
a otra máquina se usa **syslog**:
1. en `snort.conf` se elige una **facility** de syslog, por ejemplo
   `local6`;
2. en `/etc/rsyslog.d/snort.conf` se indica que esa facility se guarde en
   local y se reenvíe a la IP del SIEM;
3. se reinician `rsyslog` y `snort`.

Suricata escribe dos ficheros:
- `fast.log`, una línea por alerta, como el de Snort;
- `eve.json`, en **JSON**, el formato que mejor ingiere un SIEM como ELK
  (unidad 7).

Una línea de `fast.log`:

```
12/01/2026-08:00:00.150 [**] [1:1000003:1] Intento SSH a WebServer [**]
  [Priority: 3] {TCP} 192.168.1.50:41022 -> 172.16.10.10:22
```

`[1:1000003:1]` es generador, **sid** y revisión.
