# Laboratorios con herramientas reales · auditoría y plan de migración

Encargo del 2026-12-21. Principio: **CyberForge no reinventa las herramientas
que enseña; enseña a utilizarlas.** La herramienta se ejecuta en el equipo del
alumno; la guía, el seguimiento y la evaluación se quedan en CyberForge.

Jerarquía: 1) herramienta, máquina o plataforma original; 2) laboratorio propio
con software real; 3) simulación, solo si está justificada, rotulada como tal y
con una transición a la práctica real.

## 1 · Auditoría de los 39 laboratorios

Criterio: qué es emulado y si eso emulado es **lo que se pretende enseñar**.
Que una máquina no tenga systemd o que los datos de un caso sean ficticios no
la convierte en una simulación de herramienta.

### ADAPTAR: recrean algo que el alumno puede instalar

| Laboratorio | Qué recrea | Sustituto real | Se conserva | Se elimina |
|:--|:--|:--|:--|:--|
| `local-model-ssh-tunnel` | Motor y orden `ollama` | Ollama o LM Studio en el anfitrión; Kali por el túnel | Objetivos, averías (a ejercicio), pistas | `motor.py`, `ollama`, checks |
| `agent-scope-guard` | API de `kali-server-mcp`, puente MCP, permisos de OpenCode, `systemctl` | OpenCode v2 y `mcp-kali-server` del repositorio de Kali | Reglas de compromiso, análisis del registro real, cola de aprobaciones, política en Python | API, puente y evaluador emulados |
| `ai-evidence-triage` | Capturas de DC-1 y una copia mínima de Drupal | ShellGPT, Nmap, Nikto y WhatWeb contra la DC-1 del alumno | Clasificación de afirmaciones, propuestas de la IA, informe | Escenario generado |
| `indirect-prompt-injection` | Agente y servicios | Página propia en loopback y OpenCode con modelo local | Taxonomía, controles, comparación con y sin defensas | `agente-sim` y servicios |
| `isolated-lab-kali-dc1` | DC-1 (solo sus cabeceras) y red | VirtualBox, Kali y DC-1 originales | Cinco controles, rutas, guía de VirtualBox | Diana y red emuladas |
| `auditoria-red-interna` | Servicios vulnerables (saludos) | Metasploitable 2 original | Alcance, valoración CVSS, informe | Emuladores de servicios |
| `inyeccion-sql-directorio` | DVWA (niveles bajo e imposible) | DVWA oficial | La corrección del código, que DVWA no obliga a hacer | Ver §2, decisión 5 |

### MANTENER COMO SIMULACIÓN (justificada y ya rotulada)

| Laboratorio | Por qué | Transición a lo real |
|:--|:--|:--|
| `registros-nube-aws` | Una cuenta de AWS comprometida ni es segura ni es gratuita | Opcional: CloudTrail en una cuenta propia |
| `siem-correlacion-sondas` | ELK no cabe en 256 MB; `grok-test` usa los patrones originales | ELK en el equipo del alumno (fase 3) |
| `app-movil-gastos` | APK propio; sin Android en la máquina | `apktool`, `jadx` y emulador en el equipo del alumno (fase 3) |
| `extraccion-movil-ios`, `firmware-camara-ip`, `evidencias-servidor-banca`, `investigacion-puerta-trasera`, `informe-pericial-fuga`, `recuperacion-ransomware` | La evidencia es sintética (no se puede usar la de víctimas reales ni malware real), pero las herramientas forenses son auténticas | — |
| `analisis-registros-ddos` | Un DDoS no se puede reproducir de forma segura; `tcpdump` y registros son reales, solo el `whois` es simulado | Consulta real de `whois` desde el equipo del alumno |
| `notificacion-ciberincidente`, `security-assessment-report`, `triage-incidentes-osint`, `vulnerability-prioritization` | Casos de despacho con datos ficticios; no imitan ninguna herramienta | — |

### CONSERVAR: software real o aplicación propia con fallos reales (nivel 2)

`aceleracoin-mining`, `aceleracoin-secure-release`, `auditoria-decalogo`,
`auditoria-permisos-suid`, `bastionado-ssh-acme`, `cortafuegos-dmz`,
`credenciales-pki-radius`, `forense-secretos-git`, `integrity-backup`,
`linux-service-hardening`, `pipeline-despliegue`, `practical-cryptography`,
`pruebas-unitarias-fibonacci`, `reglas-ids-dmz` (Suricata), `ssh-autenticacion-fuerte`,
`superficie-hids-copias` (AIDE; `inetd` es accesorio), `ubuntu-server-baseline`,
`xss-sesiones-libro-firmas`.

### ELIMINAR

Ningún laboratorio entero. Se eliminan las piezas emuladas de los siete de
«Adaptar», una vez sustituidas. Copia previa de los cuatro de la práctica 3 (no
estaban en git): `.backup/labs-simulados-practica3-2026-12-21.tgz`.

## 2 · Decisiones

1. **Sin arquitectura paralela.** Un laboratorio externo es un laboratorio
   normal: mismas páginas, actividades, pistas, intentos y progreso. Cambia cómo
   se verifica cada actividad: con `evidence` (lo que entrega el alumno) en lugar
   de con `check` (un script en su máquina de CyberForge).
2. **La evidencia se evalúa con reglas deterministas en el servidor**, no con un
   LLM: es reproducible, no filtra datos y no se deja convencer por el texto.
3. **Cuatro resultados**: correcta, incompleta, incorrecta y no verificable.
   Solo la primera abre la fase siguiente.
4. **No basta con afirmar.** Cada fase pide la salida de la herramienta, un
   código personal del laboratorio dentro de la captura, coherencia con las
   fases anteriores (la misma IP) y preguntas de comprensión. No es
   infalsificable: quien fabrique una salida coherente puede engañar al sistema,
   igual que en un informe en papel. Se declara al alumno y al profesorado.
5. **`inyeccion-sql-directorio` se conserva** como paso previo con código propio
   (nivel 2: la inyección y su corrección son reales) y se añade DVWA real como
   práctica siguiente.
6. **No se guarda el texto de las evidencias**, solo el resultado, el mensaje y
   los datos extraídos que se necesitan después (p. ej. la IP de la diana).
7. **Archivos**: se admiten ficheros de texto, que el navegador lee y pega en el
   campo. Las capturas de pantalla no se piden: no se pueden comprobar.

## 3 · Plan

| Fase | Contenido | Estado |
|:--|:--|:--|
| 0 | Auditoría, copia de seguridad y este plan | Hecho |
| 1 | Sistema de evidencias: esquema, evaluador, API, interfaz y pruebas | Hecho |
| 2 | Los siete laboratorios de «Adaptar» y los textos de los temas que los citan | Hecho (ver §5) |
| 3 | Transiciones opcionales de los mantenidos como simulación (ELK, Android) | Propuesta, no iniciada |

La explotación completa de DC-1 y otras Boot2Root pertenece a la práctica 4, que
se desarrolla por separado: usará este mismo sistema.

## 4 · Formato de un laboratorio externo

El piloto es `content/labs/local-model-ssh-tunnel`. Un laboratorio es externo
cuando **todas** sus actividades llevan `evidence` en lugar de `check` (no se
mezclan) y **no tiene `runtime/`**. El validador (`content:validate`) lo exige.

```jsonc
{
  "id": "fase", "title": "…", "description": "Markdown: qué hacer y dónde",
  "hints": ["…"],                      // pistas progresivas
  "suggestedCommands": ["echo {{codigo}}; orden-real …"],
  "evidence": {
    "fields": [{                       // 1 a 6 campos
      "id": "salida", "label": "…", "help": "…", "optional": false,
      "code": true,                    // la captura tiene que contener el código personal
      "rules": [
        { "kind": "identify", "patterns": ["^Starting Nmap \\d"], "feedback": "…" },
        { "kind": "expect",   "patterns": ["report for (?<diana>192\\.168\\.56\\.\\d+)"], "feedback": "…" },
        { "kind": "expect",   "patterns": ["^\\d+/tcp\\s+open"], "min": 2, "feedback": "…" },
        { "kind": "forbid",   "patterns": ["192\\.168\\.56\\.0/24"], "feedback": "…" }
      ]
    }],
    "questions": [ /* preguntas simples: choice, multi, input, order, match */ ]
  }
}
```

- Las expresiones se evalúan **línea a línea**, sin distinguir mayúsculas; se
  quitan los colores ANSI y los `\r`.
- `identify`: tiene que encajar para reconocer la salida de la herramienta; si
  no, el resultado es **no verificable**. Cada campo necesita al menos una.
- `expect`: el objetivo de la fase; si falta, **incompleta**. Solo `expect`
  puede capturar datos con grupos con nombre (`(?<diana>…)`), que se exigen en
  fases siguientes como `{{diana}}`. Un dato distinto del ya entregado da
  **incorrecta**, y cambiarlo invalida las fases posteriores.
- `forbid`: lo que no puede aparecer (alcance excedido, servicio expuesto…):
  **incorrecta**.
- Precedencia: incorrecta > no verificable > incompleta > correcta. Las
  preguntas falladas dejan la fase incompleta.
- `{{codigo}}` en descripciones y órdenes se sustituye por el código personal
  (`CF-XXXXXXXX`) al empezar. Las fases son secuenciales.
- Las claves privadas y los tokens (`sk-`, `ghp_`, `AKIA`…) se rechazan sin
  repetirlos.
- Cada laboratorio externo tiene salidas **auténticas** de las herramientas en
  `backend/test/fixtures/evidence/<lab>.json`: una buena por actividad (`ok`),
  alternativas (`alsoOk`) y malas con el resultado previsto (`rejected`).
  `test/unit/evidence-fixtures.spec.ts` las recorre en orden.

## 5 · Resultado de la fase 2

| Laboratorio | Antes | Ahora (en el equipo del alumno) |
|:--|:--|:--|
| `local-model-ssh-tunnel` | Motor emulado en la microVM | Ollama, LM Studio o llama-server reales y túnel `ssh -R` hasta Kali; 6 fases |
| `agent-scope-guard` | Agente con guion fijo | OpenCode v2 con modelo local, `mcp-kali-server` en loopback, política `ask`/`deny` y rechazos humanos en la sesión exportada; 5 fases |
| `indirect-prompt-injection` | Agente simulado | Página propia en `127.0.0.1`, OpenCode real; se acepta cualquier comportamiento del modelo, pero la acción inyectada no puede llegar al registro del servidor; 5 fases |
| `ai-evidence-triage` | Capturas fijas | nmap, WhatWeb, Nikto y ShellGPT reales contra su DC-1; tabla de verificación de afirmaciones; 6 fases |
| `isolated-lab-kali-dc1` | Red simulada en un puente | VirtualBox, DC-1 original (hashes de VulnHub) y controles de aislamiento con `VBoxManage`; 4 fases |
| `auditoria-red-interna` | Red 10.20.0.0/24 simulada | Metasploitable 2: RoE, descubrimiento, servicios, hallazgos con CVE (scripts NSE solo de lectura) e informe; sin explotación; 5 fases |
| `inyeccion-sql-directorio` | Se conserva (nivel 2) | Enlaza al nuevo `dvwa-sql-injection`: DVWA en loopback, detección, niveles y corrección con PDO; sin extracción de datos |

- Se conservan los ids de laboratorio y de actividad. Al empezar un laboratorio
  externo se borran las comprobaciones anteriores (las de la máquina antigua) y
  se conserva lo completado.
- Laboratorios con máquina: 38 → 33. `policy.go` retira NET_ADMIN y NET_RAW de
  los dos que tenían ambas; `12-kata-isolation` usa `cortafuegos-dmz` para la
  prueba de suplantación.
- Origen de las salidas de referencia: ejecutadas en local cuando fue posible
  (Ollama 0.40.21, `sshd -T`, VirtualBox 7.2, OpenCode 2.5.1 sin red, ShellGPT
  1.5.1 contra un servidor falso en loopback, `python3 -m http.server`, nmap
  contra 127.0.0.1); el resto, reconstruidas con el formato real de cada
  herramienta. Las reglas de DVWA se comprobaron contra su código fuente oficial
  y las de VirtualBox contra la salida real de una DC-1 importada.
