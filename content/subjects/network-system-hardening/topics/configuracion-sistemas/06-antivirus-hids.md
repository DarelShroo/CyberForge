## Prevención y protección frente a virus e intrusiones

**Caso práctico.** Los usuarios de la empresa «CJ» descargan de fuentes no
confiables, pinchan todos los enlaces, se apuntan a sorteos con el correo
corporativo… La empresa busca un **agente** que se instale en los equipos y
sea capaz de buscar vulnerabilidades, detectar actividad sospechosa (accesos
anómalos, fuerza bruta, escalada de privilegios), recopilar y analizar la
información y detectar anomalías de comportamiento. Eso es un **EDR**.

### Herramientas activas y pasivas

Los sistemas de protección deben ser **complementarios**, dar información
sobre el equipo ante un incidente y, si es posible, **reaccionar** solos.

| Tipo | Qué hace | Ejemplos |
|:--|:--|:--|
| **Activas** (proactivas) | Aplican **contramedidas** para que el código malicioso no logre su objetivo | Antivirus en tiempo real, EDR, **IPS**, cortafuegos |
| **Pasivas** | Solo **avisan** de una situación anómala | **IDS**, HIDS de integridad (AIDE, Tripwire) |

***Active response*** es la capacidad de un HIDS de **reaccionar** ante
ciertos eventos (bloquear una IP, desactivar una cuenta). Las reglas se
ajustan al entorno. **OSSEC** y su evolución **Wazuh** son ejemplos libres.

Los mecanismos de protección necesitan **actualizaciones** y deben poder
**parametrizarse**; cada **excepción** se documenta y se analiza antes de
aplicarla.

### Varios motores, mejor que uno

Existen técnicas de **evasión de antivirus**. Tener **varios motores** en la
red (por ejemplo, uno en la pasarela de correo y otro en el puesto) obliga al
atacante a evadirlos todos. VirusTotal muestra a diario que una misma muestra
la detectan unos motores y otros no. Un antivirus **no** nos deja a salvo de
cualquier ataque. Conviene además **simular ataques** (con técnicas de
evasión incluidas) para comprobar si el EDR o el antivirus los detectarían.

### IDS e IPS

- Un **IDS** analiza el tráfico que recibe y **alerta** según sus reglas;
  necesita un **procedimiento** de gestión de las alertas. Un **IPS**
  además **bloquea**.
- Reglas por **firmas** (patrones conocidos; Snort las clasifica por
  categorías) o por **comportamiento** (hay que conocer el funcionamiento
  normal para detectar anomalías).
- Cómo llega el tráfico al IDS: **port mirroring** (SPAN: el conmutador copia
  el tráfico de unos puertos a otro) o un **TAP**, un dispositivo que se
  intercala en el enlace y copia el tráfico de forma pasiva.

> **Precisión.** El material describe el TAP como «antiguos hub». No es lo
> mismo: un **hub** reenvía cada trama a todos sus puertos (y comparte el
> medio), mientras que un **TAP** copia el tráfico de un enlace hacia el
> sistema de monitorización sin alterarlo.

### HIDS de integridad: AIDE (ampliación de CyberForge)

Un HIDS como **AIDE** (o Tripwire) guarda una **base de referencia** con los
atributos de los ficheros críticos (permisos, dueño, tamaño, fechas, hash) y
después **compara**:

```text
aide -c /etc/aide/aide.conf --init      # crea aide.db.new: la referencia
mv /var/lib/aide/aide.db.new /var/lib/aide/aide.db
aide -c /etc/aide/aide.conf --check     # compara; código de salida: 1 añadidos + 2 eliminados + 4 cambiados
aide -c /etc/aide/aide.conf --update    # nueva referencia tras cambios legítimos
```

- La referencia se crea con el sistema **limpio** y se actualiza solo
  **después** de revisar los cambios; si se actualiza con la intrusión
  dentro, el intruso pasa a ser «lo normal».
- La base y el binario se guardan **fuera del alcance** del intruso (medio de
  solo lectura u otro equipo): con root, podría regenerarlas.
- AIDE es **pasivo**: detecta, no bloquea. El laboratorio *Superficie de
  exposición, HIDS con AIDE y copias 3-2-1* lo usa para investigar una
  intrusión real.

### Parches, inventario y dispositivos móviles

- Los parches se gestionan junto con el **inventario de activos y software**:
  hay que saber qué tenemos para saber qué vulnerabilidades nos afectan.
- Las actualizaciones se **fuerzan** en días programados (no dependen del
  usuario) e incluyen el **reinicio**, porque muchas no se aplican hasta
  entonces.
- También se actualizan las **firmas** de las herramientas de detección:
  antivirus, HIDS, NIDS (dominios, hashes, IP…).
- En **dispositivos móviles** (y en redes **BYOD**), un **MDM** actualiza los
  equipos y controla las aplicaciones permitidas.
- Lo que **pierde soporte** se sustituye.
- Básicos: descargar de **sitios oficiales**, **comprobar la integridad** de
  la descarga, probar en **preproducción** si se puede… y mejor actualizar que
  esperar a tener una seguridad del 100 %.
