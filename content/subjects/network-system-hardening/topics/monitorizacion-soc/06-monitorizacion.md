## Monitorización de sistemas y dispositivos

La seguridad no termina al aplicar las medidas preventivas: necesita
**mejora continua** y **vigilancia**. La monitorización es esa vigilancia.

### Principios

- **Dimensionarla** a los recursos: monitorizar más dispositivos no es más
  eficaz si no hay **personal** que trate las alertas.
- **Automatizar** el tratamiento de los incidentes más comunes con un
  **SOAR** (*Security Orchestration, Automation and Response*), que ejecuta
  los *playbooks* (enriquecer la alerta, bloquear la IP, abrir el ticket…).
- Primera tarea: **configurar** dispositivos y software para que **registren**
  su actividad de forma que se puedan detectar actividades maliciosas e
  intrusiones.
- Todas las fuentes aportan, pero las de **seguridad** (cortafuegos, proxy,
  IDS/IPS, EDR, antivirus) dan la información **más específica y crítica**,
  porque controlan el acceso a lo más importante. Ejemplo de la unidad: la
  configuración de *logging* de un cortafuegos Check Point.
- La tendencia es detectar **antes** en la *kill chain*: por eso han ganado
  peso los **EDR**, y que se pueda activar la monitorización de los equipos
  es un requisito de bastionado.

### Proteger la propia monitorización

El atacante intentará **desactivarla** para que la información no llegue al
SOC ni al equipo **DFIR**. Hay que:

- Configurarla de forma segura (agentes protegidos, envío cifrado).
- Crear reglas que detecten su **desactivación** o la **falta de la
  información habitual** (una fuente que deja de enviar).

| Señal | Dónde |
|:--|:--|
| Registro de seguridad borrado | Windows, evento **1102** (Seguridad) / **104** (Sistema) |
| Servicio de auditoría detenido | Linux: `auditd`/`rsyslog` parado; ausencia de eventos de un equipo |
| Agente EDR desinstalado o sin informar | Consola del EDR |

### Caso de la unidad: vigilar PowerShell

Los administradores consiguieron que se permitiera **PowerShell**; ahora hay
que **vigilar su uso** durante un mes. En el Visor de eventos de Windows
(registro *Windows PowerShell*):

| Evento | Qué indica |
|:--|:--|
| **400** | Se ha iniciado el motor de PowerShell (cada sesión; incluye la versión, útil para detectar el *downgrade* a la versión 2) |
| **800** | Detalle de ejecución de la canalización (*pipeline*): los comandos ejecutados |

Ampliación: en el registro *Microsoft-Windows-PowerShell/Operational*, con
las directivas de **registro de módulos** (evento **4103**) y de **bloques
de *script*** (evento **4104**, el contenido de lo ejecutado, incluso
ofuscado) la visibilidad es mucho mayor.

```powershell
Get-WinEvent -LogName 'Windows PowerShell' |
  Where-Object Id -in 400,800 | Select-Object TimeCreated, Id, Message -First 20
```

### Monitorizar también la disponibilidad

Herramientas como Zabbix, Nagios o Prometheus vigilan que los servicios
**funcionen** (tarea del **NOC**); sus métricas (picos de tráfico, CPU,
conexiones) también son señales de seguridad (un DDoS empieza como una
alarma de rendimiento).

### Errores frecuentes

- Monitorizar «todo» sin capacidad para revisarlo.
- No vigilar que las fuentes sigan enviando.
- Activar registros detallados sin protegerlos (contienen información
  sensible).

> **Resumen.** Monitorizar es configurar los registros, centrarse en los
> dispositivos de seguridad, automatizar lo común con SOAR, proteger la
> propia monitorización y vigilar usos concretos (PowerShell: eventos 400 y
> 800; 4103 y 4104 con registro ampliado).
