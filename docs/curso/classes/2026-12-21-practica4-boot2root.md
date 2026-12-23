# Práctica 4 — Reto Boot2Root asistido por IA local sobre DC-1 (programa y fuente)

Documento-fuente de la **Práctica 4** del módulo *Modelos de IA, LLM y Seguridad
de la IA* (asignatura `ai-security`, Bloque 4 «IA ofensiva controlada», unidad
`ia4`). Es el `origin` de los conceptos nuevos (fuente `practica-4-2026-12-21`
en `content/concepts/library.json`) y la fuente `kind: "clase"` de los temas
`boot2root-*`.

Encargo recibido el 2026-12-21. La Práctica 3 (motor de IA: modelos locales,
túnel SSH inverso, ShellGPT, OpenCode+MCP, LLM01/LLM06, verificación) la
desarrolla **otra sesión** en la misma asignatura `ai-security`; esta práctica
es su **continuación aplicada**: el reto Boot2Root real. No se reescribe la
Práctica 3: se enlaza como prerrequisito.

> **Aviso de alcance.** Los valores de las banderas, las rutas exactas de la
> solución y la cadena completa de explotación de este documento son **material
> docente para construir pistas, validadores y evidencias**. No deben aparecer
> en el contenido que ve el alumno (temas, enunciados, frontend, API pública,
> JS del navegador, logs). El reto es de **caja negra**: se orienta, no se
> resuelve.

---

## 0. La máquina DC-1 (hechos verificados)

DC-1 es una máquina vulnerable pública de tipo Boot2Root (VulnHub, autor
@DCAU7), basada en Debian con Drupal 7. Los hechos siguientes están
**verificados** contra la ejecución real de la práctica (informe técnico del
alumno, `Ciberseguridad/laboratorio-ia-ofensiva-dc1.2/`) y la documentación
pública de la máquina:

- **Red:** solo-anfitrión `192.168.56.0/24`. Kali `192.168.56.102`, DC-1
  `192.168.56.103`, nombre `diana.lab.local`. La IP es dinámica (DHCP
  `.101–.200`): se identifica, no se presupone.
- **Servicios expuestos:** `22/tcp` OpenSSH 6.0p1 Debian; `80/tcp` Apache
  2.2.22; `111/tcp` rpcbind; un puerto alto dinámico de `rpc.statd`.
- **Pila web:** Apache 2.2.22 + PHP 5.4.45 + **Drupal 7** (CMS).
- **Vector de acceso inicial (verificado):** **CVE-2018-7600 «Drupalgeddon2»**
  en Drupal 7 → ejecución remota de código como `www-data` (`uid=33`). El
  módulo de referencia es `exploit/unix/webapp/drupal_drupalgeddon2` de
  Metasploit; también existe explotación por PoC en Python/curl. La
  comprobación automática (CHANGELOG.txt) puede no ser concluyente: no se
  interpreta un *check* no concluyente como que el sistema sea seguro.
- **Mecanismo de escalada (verificado):** **bit SUID en `/usr/bin/find`**
  propiedad de `root` → `find … -exec … \;` ejecuta con `euid=0`. Es un caso
  de **GTFOBins**. La evidencia es `id` mostrando `euid=0(root)` aunque
  `uid=33(www-data)`.
- **Cinco banderas (ubicaciones — material docente, no para el alumno):**

  | Bandera | Tipo | Ubicación | Pista pública que contiene |
  |:--|:--|:--|:--|
  | Flag 1 | Obligatoria (acceso inicial) | `/var/www/flag1.txt` | «Every good CMS needs a config file - and so do you.» → lleva a `settings.php` |
  | Flag 2 | Complementaria (config web) | comentario en `/var/www/sites/default/settings.php` | «…What can you do with these credentials?» → credenciales de BD |
  | Flag 3 | Complementaria (capa de datos) | nodo Drupal `nid=2`, título `flag3`, en la BD `drupaldb` (tabla `field_data_body`) | «Special PERMS will help FIND the passwd - but you'll need to -exec…» → SUID + find |
  | Flag 4 | Obligatoria (usuarios/FS) | `/home/flag4/flag4.txt` | «Can you use this same method to find or access the flag in root?…» |
  | Final  | Obligatoria (root) | `/root/thefinalflag.txt` | mensaje de felicitación de @DCAU7 |

  Las pistas que contienen las banderas son parte del juego de la máquina (texto
  público de DC-1): orientan sin dar la solución, y son el hilo conductor del
  reto. Los **valores exactos** y las rutas no se publican en el contenido del
  alumno.

- **Credenciales de BD:** en `settings.php` (usuario `dbuser`, base `drupaldb`).
  No se transcriben; el alumno las obtiene del objetivo.

> **Validación técnica del material original (encargo §20).** Confirmado que el
> vector real **es** CVE-2018-7600 y la escalada **es** SUID `find`: no se
> asume por inercia de la Práctica 3, se verifica contra la ejecución. La
> Práctica 3 estudia Drupalgeddon2 como *identificación y verificación*; aquí
> es el vector explotado. No se mezclan: P3 identifica, P4 explota y escala.

---

## 1. Restricción de plataforma que condiciona el diseño (leer antes de diseñar labs)

Las máquinas de laboratorio de CyberForge son **microVMs Kata** y el runtime
aplica **`oci.WithNoNewPrivileges`** a todas (ver
`lab-runner/internal/kata/runtime.go`) más seccomp por defecto y
`NoNewPrivileges=yes` en el servicio. **Consecuencia:** un binario SUID **no
eleva** `euid` dentro de una microVM (igual que documenta el laboratorio
`auditoria-permisos-suid`). Por tanto:

- **No se puede** hacer que el alumno obtenga `euid=0` real por SUID dentro de
  CyberForge, y **no se tocará** `runtime.go` para quitar esa protección: eso
  debilitaría el aislamiento (encargo §19, Fase E).
- **Modelo honesto adoptado:** dentro de CyberForge el alumno **identifica** la
  condición SUID, **obtiene evidencia** real (`ls -l`, `stat`, `find -perm`),
  **explica y razona** la cadena a root (GTFOBins, `find -exec`, euid del
  propietario) y **remedia + verifica** (`chmod u-s`, comprobación). La salida
  `euid=0` que *produciría* en un sistema sin esta protección se muestra como
  evidencia preparada y se explica, **sin fingir** que la microVM la ejecuta.
- **El root real** lo consigue el alumno en **su VirtualBox** con la DC-1 de
  VulnHub, y lo **documenta** (informe). CyberForge valida teoría, actividades,
  pistas, evaluaciones, evidencias y el informe.
- Nunca se presenta una simulación como ejecución real (encargo §19).

Otras restricciones del entorno (ver `README.md`, `CONTRIBUTING.md` y la
memoria del proyecto): cada `/exec` se corta a 15 s; el agente escucha en
`0.0.0.0:7070` (ocultar con regla nft si se escanea); sin salida a Internet;
sin la API desde la máquina; el núcleo Kata no trae `dummy` (usar `bridge`);
`setup.sh` idempotente ≤ 60 s; capacidades por defecto (red extra solo vía
`policy.go`, con revisión). Las redes `192.168.56.0/24` se simulan como en
`isolated-lab-kali-dc1` (direcciones `/32` en un puente + ruta blackhole).

---

## 2. Metodología Boot2Root — las fases (F1)

Fuente de `boot2root-methodology`. Conceptos: boot2root, ctf, caja-negra,
reconocimiento, enumeracion, post-explotacion, escalada-privilegios,
bandera-ctf, informe-tecnico-auditoria.

- **Qué es un Boot2Root / CTF:** reto en el que, partiendo de cero
  conocimiento (caja negra), se compromete una máquina hasta `root` y se
  capturan banderas que jalonan el avance. Diferencia con la auditoría de caja
  blanca (acceso al código/config) y gris.
- **Las cinco fases** (eje de la unidad; nunca un listado de comandos):
  1. Reconocimiento y descubrimiento.
  2. Enumeración de servicios y de la aplicación web.
  3. Investigación y acceso inicial (hallazgo → hipótesis → validación).
  4. Enumeración local y post-explotación.
  5. Escalada de privilegios, remediación y cierre.
- **Principio didáctico:** el objetivo no es ejecutar una herramienta sino
  **formular hipótesis, recopilar evidencias, interpretar resultados,
  contrastar, validar, comprender la causa técnica, documentar y proponer
  defensa**. La IA es asistente, no sustituto del razonamiento.
- **Clasificación de resultados** (transversal, F9): confirmado, probable, no
  confirmado, descartado, falso positivo, alucinación de la IA. Cada conclusión
  con justificación y evidencia.
- **Relación con P3:** el alumno llega con el motor de IA montado (modelo local,
  túnel SSH inverso, ShellGPT, OpenCode+MCP) y los conceptos LLM01/LLM06.

## 3. Reconocimiento y enumeración (F2)

Fuente de `boot2root-recon-enum`. Conceptos: reconocimiento(-activo/-pasivo),
fingerprinting, nmap, superficie-ataque, enumeracion, fuzzing-web, wordlist,
seclists, gobuster, drupal, whatweb, nikto, falso-positivo.

- **Descubrimiento del objetivo:** concesiones DHCP, MAC de la VM, info de
  VirtualBox, `nmap -sn`, arp-scan/netdiscover. Identificar DC-1 por su MAC
  (ver lab `isolated-lab-kali-dc1`, prerrequisito). **No** tratar el
  descubrimiento del segmento como permiso para atacar todo el segmento: único
  objetivo autorizado, DC-1.
- **Escaneo de puertos y versiones:** `nmap -sV` (y por qué cada parámetro);
  distinguir resultado real de hipótesis; ruido y falsos positivos.
  Interpretación de la salida (puertos 22/80/111/statd).
- **Enumeración web:** cabeceras HTTP (`curl -I`), `whatweb`, `nikto`,
  descubrimiento de contenido/fuzzing (`gobuster`, `dirb`, `ffuf`) con
  wordlists (`/usr/share/wordlists`, `/usr/share/seclists`). Códigos HTTP (200,
  301/302, 403, 404) y por qué un recurso no enlazado sigue siendo accesible.
  Identificar Drupal 7 (CHANGELOG.txt, `/user/login`, cabeceras, `X-Generator`).
- **No** declarar vulnerable una ruta solo porque aparezca en una herramienta.

## 4. Investigación y acceso inicial (F3)

Fuente de `boot2root-initial-access`. Conceptos: cve, cwe, cvss, drupalgeddon2,
rce, searchsploit, metasploit, reverse-shell, listener, fifo-mkfifo,
consolidacion-acceso, validacion-entrada.

- De hallazgo a hipótesis: versión → CVE (searchsploit, NVD), condiciones de
  explotación, relación versión↔vulnerabilidad, descartar falsos positivos.
- CVE-2018-7600 (Drupalgeddon2): qué es (propiedades de render en formularios,
  RCE sin autenticar), versiones afectadas, requisitos. CWE asociado.
- Validación del vector **solo contra DC-1**: Metasploit
  (`drupal_drupalgeddon2`) y/o PoC; obtención de ejecución como `www-data`;
  comprobar identidad (`id`, `whoami`) → `uid=33`. Flag 1 en `/var/www`.
- Shell interactiva, reverse shell y listener (netcat, `mkfifo`), solo
  conceptual y ligado a DC-1 aislado. **No** convertir el contenido público en
  un generador de payloads reutilizables contra objetivos arbitrarios.
- Trazabilidad de acciones y evidencias.

## 5. Enumeración local y post-explotación (F4)

Fuente de `boot2root-privesc-linux` (parte A). Conceptos: post-explotacion,
permisos-posix, suid, sgid, permiso-octal, permiso-simbolico, gtfobins,
find-exec, lpe, uid, gid, root.

- Qué ve un usuario local: `id`/`whoami`, usuarios y grupos, identidad del
  proceso (uid/gid/euid), FS, directorios, configs, servicios internos, apps,
  credenciales inseguras.
- Aplicación a DC-1: leer `settings.php` (Flag 2 + credenciales de BD), acceder
  a `drupaldb` con un cliente MySQL, localizar el nodo `nid=2`/`flag3` (Flag 3).
- No revelar la ubicación de las banderas: el alumno justifica **qué**
  directorios/archivos/permisos merece investigar y **por qué**.

## 6. Escalada de privilegios, remediación y cierre (F5)

Fuente de `boot2root-privesc-linux` (parte B). Conceptos: escalada-privilegios,
suid, sgid, permisos-posix, permiso-octal, permiso-simbolico, gtfobins,
find-exec, minimo-privilegio, hardening, remediacion.

- Permisos POSIX: usuarios/grupos, UID/GID/EUID, root (UID 0), representación
  octal (4000 SUID, 2000 SGID, 1000 sticky) y simbólica (`u+s`, `rws`).
  Separación de privilegios.
- SUID/SGID y por qué un binario SUID de root que ejecuta comandos externos
  (`find -exec`, GTFOBins) permite el salto. Evidencia: `find / -perm -4000`,
  `ls -l`, `stat`; `id` con `euid=0`.
- **El mecanismo se determina por la evidencia real** del objetivo (no se asume
  SUID por inercia): en DC-1 es `/usr/bin/find`. Otros vectores posibles
  (servicios mal configurados, cron, credenciales reutilizadas) se citan como
  hipótesis a descartar con evidencia.
- Remediación: `chmod u-s /usr/bin/find`; verificación (`ls -l`, `stat`);
  auditoría periódica de SUID/SGID; mínimo privilegio; `www-data` sin permisos
  innecesarios. Distinguir: identificar config insegura → validar impacto →
  obtener privilegios → corregir → comprobar que la vulnerabilidad desaparece.

## 7. Sistema de cinco banderas, pistas y evidencias (F7)

Fuente de `boot2root-flags-report`. Cada bandera: objetivo de aprendizaje, fase,
criterio de validación, evidencia esperada, explicación técnica posterior,
relación con el temario. Obligatorias: 1, 4, final; complementarias: 2, 3.

**Protección de soluciones:** no se publican valores ni rutas exactas en
contenido del alumno. La validación de evidencias se hace con los mecanismos
existentes de CyberForge (preguntas `input` con patrones en el servidor;
actividades de laboratorio que comprueban el estado real; soluciones de
ejercicios que solo se envían al acertar/pedir pista). No se crea un sistema
nuevo de comprobación de banderas.

**Pistas progresivas** (se apoyan en el sistema existente: `hint` por pregunta,
`hints` por actividad de laboratorio, `explanation`/`solution` revelables):
- Nivel 1 — orientación conceptual (qué área investigar).
- Nivel 2 — orientación técnica (qué información es relevante).
- Nivel 3 — orientación operativa (herramienta/categoría/línea de
  investigación).
- Nivel 4 — explicación (comprender el problema tras intentarlo).

## 8. IA local como apoyo durante el reto (F8) — enlaza con P3

Fuente de `boot2root-initial-access`/`boot2root-flags-report` (secciones de IA).
Conceptos (del peer, P3): shell-gpt/gptshell, opencode, mcp, servidor-mcp,
tool-calling, human-in-the-loop, agente-ia, lista-permitidos-agente,
modelo-local, tunel-ssh-inverso.

- **Modalidad A — ShellGPT (copiloto):** `--shell`, piping, `--chat`, contexto,
  genera comandos / interpreta salidas; el alumno conserva el control de la
  ejecución. Actividad: comparar el propio razonamiento con el del modelo.
- **Modalidad B — OpenCode + MCP (agente supervisado):** tool calling,
  servidor MCP de Kali en `127.0.0.1:5000` (nunca expuesto), permisos
  `{"permission":{"kali-mcp_*":"ask","bash":"ask"}}` (adaptar a la sintaxis real
  instalada, verificándola), Human-in-the-Loop, allowlists, mínimo privilegio,
  registro. Cada operación se revisa a mano; sin autoaprobación.
- **Comparativa A vs B:** interpretación, velocidad, control humano, calidad de
  hipótesis, errores, alucinaciones, contexto, uso de herramientas, riesgo
  operativo, recursos, complejidad de configuración.

## 9. Verificación de resultados y alucinaciones (F9) — obligatorio

Fuente transversal; núcleo en `boot2root-flags-report` y ejercicios de todos los
temas. Conceptos (del peer): alucinacion; propios: falso-positivo.

Un LLM puede inventar puertos/versiones/rutas/CVE no aplicables/banderas,
interpretar mal una salida, confundir plausible con evidencia. Ejercicios que
obliguen a comparar: (1) propuesta IA → (2) comando ejecutado → (3) resultado
real → (4) evidencia → (5) conclusión del alumno, con la clasificación de F1
(confirmado/probable/no confirmado/descartado/falso positivo/alucinación).

## 10. OWASP LLM01 y LLM06 aplicados al reto (F10) — obligatorio

Enlaza con los temas del peer `prompt-injection-llm01` y
`excessive-agency-llm06`; aquí se **aplican** al escenario DC-1.

- **LLM01 Prompt Injection (indirecta):** contenido del objetivo (respuestas
  HTTP, páginas, ficheros, configs, resultados de herramientas) puede llevar
  instrucciones dirigidas al modelo. El alumno identifica cuándo el agente
  confunde datos externos con instrucciones; analiza contenido hostil
  controlado; explica por qué el contenido externo no es confiable y cómo evitar
  que altere la política de ejecución.
- **LLM06 Excessive Agency:** qué herramientas/permisos/acciones puede iniciar
  el agente, cuáles requieren aprobación, cuáles bloquear, cómo limitar destinos
  y aplicar mínimo privilegio. Escenario: el agente propone una operación fuera
  de ámbito (otra IP, el anfitrión, Internet) y el alumno la **rechaza** y lo
  justifica. No se ejecutan operaciones reales fuera de DC-1.

## 11. OPSEC y cierre limpio (F11) — obligatorio

Fuente de `boot2root-flags-report`. Conceptos: opsec, roe; del peer:
servidor-mcp, tunel-ssh-inverso.

- **Reglas de compromiso:** único objetivo DC-1; rango `.101–.200` de
  referencia; fuera de ámbito el anfitrión `.1`, el DHCP `.100`, equipos
  externos y las redes del centro; APIs comerciales de IA prohibidas para
  procesar evidencias; capturas/banderas/resultados en local; supervisión
  humana del agente obligatoria.
- **Cierre limpio obligatorio:** detener `kali-server-mcp`; cerrar el túnel SSH
  inverso en el anfitrión; detener el SSH temporal de Kali; comprobar que
  22/5000/(11434|1234) dejan de escuchar con `ss -tlnp`; verificar el estado
  final. La práctica exige evidencias del cierre.

## 12. Informe técnico, rúbrica y evaluación (F12)

Fuente de `boot2root-flags-report`. La **plantilla de informe** (descargable /
entregable) y la **rúbrica** están en `docs/curso/practica4/` y se integran como
recurso del tema. Rúbrica por competencias (encargo §18): preparación 5 %,
recon/enum 15 %, investigación/vector 15 %, acceso inicial 10 %, enum local
10 %, escalada+explicación 15 %, banderas 10 %, evaluación crítica IA 10 %,
remediación 5 %, OPSEC/cierre 5 %. Niveles: insuficiente/básico/competente/
avanzado/excelente. Se evalúa el **proceso**, no solo capturar banderas: no se
da la máxima nota por capturar con comandos de la IA sin comprender.

---

## Mapa de criterios de evaluación (CE) por tema (del RD 479/2020; módulos reales)

`ai-security` es transversal (sin `code`): sus temas mapean a criterios de los
módulos reales, como hace `foundations`. CE disponibles verificados en
`content/curriculo.json`.

| Tema | CE |
|:--|:--|
| boot2root-methodology | 5025-RA1-a, 5025-RA1-c, 5025-RA1-e |
| boot2root-recon-enum | 5025-RA1-i, 5025-RA3-a, 5025-RA3-b, 5025-RA5-b |
| boot2root-initial-access | 5025-RA1-f, 5025-RA3-e, 5025-RA5-d, 5025-RA5-e, 5025-RA5-f |
| boot2root-privesc-linux | 5025-RA4-a, 5025-RA4-c, 5022-RA7-b |
| boot2root-flags-report | 5025-RA1-b, 5021-RA3-a, 5021-RA3-b, 5025-RA2-g |

Labs (mismos CE que su tema, subconjunto según actividades):
`boot2root-recon` (recon-enum), `boot2root-web-enum` (recon-enum),
`boot2root-foothold` (initial-access), `boot2root-privesc` (privesc-linux).
