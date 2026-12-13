## Hardening de procesos y configuración segura

Infectar o secuestrar **procesos** es una de las técnicas más usadas por los
atacantes. Controlar y proteger los procesos del sistema es una defensa muy
eficaz contra el código malicioso.

### Principios de configuración segura

Para el sistema operativo y para cada programa instalado:

- **Eliminar los usuarios por defecto** y cambiar las **contraseñas por
  defecto**.
- Activar el **registro de eventos**.
- Gestionar usuarios por **roles y grupos**, con el **mínimo privilegio**.
- **Mensajes informativos** sobre las responsabilidades del usuario.
- **Bloqueo** del equipo tras un tiempo de inactividad.
- Solo los **puertos imprescindibles** abiertos, filtrados en el cortafuegos
  local y en los de red.
- **Antimalware** actualizado y todo el **software en su última versión**.

Además, la información se protege en sus tres estados: **en reposo**
(cifrado de datos), **en tránsito** (cifrado de las comunicaciones) y **en
uso** (seguridad de los procesos que la manejan).

### Control de la ejecución

- **Listas blancas de aplicaciones**: en Windows, **AppLocker** (o WDAC)
  decide qué programas pueden ejecutarse; en Linux, **AppArmor** o SELinux
  confinan lo que puede hacer cada programa.
- **AMSI** (*Anti-Malware Scan Interface*) de Windows entrega al antivirus el
  contenido de los *scripts* en el momento de ejecutarse en memoria, aunque
  lleguen ofuscados.
- Vigilar programas nuevos con un **HIDS**, y los comportamientos anómalos:
  cambios en claves de registro, jerarquía de procesos (un Word que lanza
  PowerShell), tiempos de ejecución… Es el trabajo del ***threat hunting***,
  cuyos hallazgos se convierten después en **reglas de detección**.
- Los **registros** son sensibles: revelan cómo es el sistema y son la
  evidencia de un incidente. Su acceso debe estar restringido.
- Herramientas de Sysinternals: **Process Monitor (Procmon)** muestra en
  tiempo real la actividad de los procesos (ficheros, registro, red);
  **Sysmon** registra eventos detallados de procesos para enviarlos al SIEM.

### Protección de la memoria

- **ASLR** (*Address Space Layout Randomization*): coloca en posiciones
  **aleatorias** la pila, el *heap*, las bibliotecas y el ejecutable. El
  atacante que explota una corrupción de memoria ya no sabe a qué dirección
  saltar.
- **DEP** (*Data Execution Prevention*) en Windows, **NX** en Linux: marca la
  pila y el *heap* como **no ejecutables**. Si un programa intenta ejecutar
  código de una zona de datos, se cierra. En Windows se configura en
  *Sistema → Configuración avanzada → Rendimiento → Prevención de ejecución
  de datos*. Usa siempre software compatible con DEP.

Juntas dificultan los *exploits* con direcciones fijas o técnicas como
*ret2libc*. No son infalibles: con direcciones predecibles (bibliotecas sin
ASLR) y **ROP** (*Return-Oriented Programming*, encadenar fragmentos de
código existente) un atacante puede, a veces, eludirlas.

### En Linux (ampliación de CyberForge)

El título del apartado incluye la **eliminación de información de
depuración en caso de errores**, que el material apenas desarrolla:

| Medida | Cómo | Para qué |
|:--|:--|:--|
| ASLR completo | `sysctl kernel.randomize_va_space=2` | Pila, *heap*, bibliotecas y mmap aleatorios |
| Sin volcados de memoria de programas SUID | `fs.suid_dumpable=0` | Un volcado (*core dump*) puede contener contraseñas o claves |
| Sin volcados en general | `ulimit -c 0`, `* hard core 0` en `limits.conf`, `Storage=none` en `coredump.conf` | Ídem |
| Ocultar punteros del núcleo | `kernel.kptr_restrict=2` | Dificulta *exploits* del núcleo |
| `dmesg` solo para root | `kernel.dmesg_restrict=1` | Menos información para el atacante |
| Sin trazas a otros procesos | `kernel.yama.ptrace_scope=1` o superior | Un proceso comprometido no lee la memoria de otro |
| Errores sin detalles al usuario | `display_errors=Off` en PHP, páginas de error genéricas en el servidor web | Las trazas revelan rutas, versiones y consultas |

Se aplican en `/etc/sysctl.d/*.conf` y se comprueban con `sysctl -a`. Los
binarios compilados con **PIE**, *stack protector* y **RELRO** aprovechan
mejor ASLR y NX (`checksec` lo comprueba).
