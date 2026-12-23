# Práctica 3 · IA ofensiva controlada: modelo local, copiloto, agente y verificación

Encargo recibido el 2026-12-21 («Modelos de IA, LLM y seguridad de la IA»).
Este documento recoge la auditoría previa, las decisiones, la matriz curricular,
las fases, la cobertura y la revisión de seguridad. El estado del trabajo se
anota también en `docs/curso/REGISTRO.md`. Programa por apartados:
`docs/curso/classes/2026-12-21-practica3-ia-ofensiva.md` (`C1`, `F1`–`F3`,
`S1`, `S2`, `E1`; fuente `practica-3-2026-12-21` de la biblioteca).

## 1 · Auditoría previa

| Contenido pedido | Estado previo |
|:--|:--|
| Terminología de pentesting, RoE, autorización expresa, alcance | Completo (`foundations/roles-legal-framework`, conceptos `roe`, `autorizacion-expresa`) |
| SSH, `nmap`, reconocimiento activo, falsos positivos, informe técnico | Completo como conceptos y en otros módulos |
| Inyección clásica (SQL, órdenes) y validación de entrada | Completo (`secure-deployment`, `inyeccion-ordenes`, `validacion-entrada`) |
| Modelos de lenguaje, inferencia, contexto, cuantización, modelos locales | **No existía** |
| Túnel SSH inverso, `GatewayPorts`, `AllowTcpForwarding` | **No existía** (solo SSH de administración) |
| Copiloto de terminal (ShellGPT) y agente con MCP | **No existía** |
| LLM01 (inyección de prompts) y LLM06 (agencia excesiva) | **No existía** |
| Alucinaciones, estados de una evidencia, soberanía de datos | **No existía** |

## 2 · Decisiones

- **Asignatura propia `ai-security`** sin `code`: no corresponde a ningún módulo
  del RD 479/2020 (como `foundations`), 4 unidades (`ia1`–`ia4`) y 8 temas.
- **Corrección de alcance.** El descubrimiento con
  `nmap -sn 192.168.56.0/24 --exclude .1,.100` alcanza cualquier otro equipo
  del segmento. DC-1 se identifica sin escanear (`VBoxManage showvminfo` y
  `dhcpserver findlease`) y solo después se hace `nmap` contra su IP.
- **Parche de ShellGPT.** No hace falta editar `sgpt/app.py`: basta fijar
  `typer<0.26` con `pipx inject`. Reproducido en un venv de Python 3.14, no en
  Kali.
- **Recomendación frente a requisito.** Contexto de 64k para agentes, `q8_0`
  para la caché KV o el modelo elegido son recomendaciones o ejemplos medidos,
  no requisitos.
- **Sin sección de fuentes del CETI.** Las referencias son documentación
  oficial (Ollama, OpenSSH, MCP, OWASP, OpenCode, Drupal), bajo «Para ampliar».
- **Modelos concretos.** Se describen como candidatos; Gemma RedTeam no se probó.

## 3 · Matriz curricular

Textos de los CE comprobados en `content/curriculo.json`. Los módulos 5021 a
5025 son los del RD 479/2020.

| Tema | Unidad | CE (texto resumido) |
|:--|:--|:--|
| 1 `llm-local-models` | ia1 | 5025-RA1-i herramientas disponibles en el mercado según la organización; 5022-RA1-a activos, amenazas y vulnerabilidades |
| 2 `prompt-injection-llm01` | ia2 | 5023-RA2-d riesgos de las aplicaciones desarrolladas; 5023-RA3-b riesgos de inyección en servidor y cliente; 5025-RA1-g tipos de ataque |
| 3 `ai-evidence-verification` | ia3 | 5025-RA1-f tipos de vulnerabilidades; 5025-RA1-h caracterizar las vulnerabilidades existentes; 5021-RA3-b análisis de evidencias |
| 4 `local-model-reverse-tunnel` | ia4 | 5022-RA7-c seguridad del acceso remoto SSH; 5025-RA1-c alcance y condiciones de un test de intrusión; 5022-RA4-e túnel seguro entre dos sedes |
| 5 `terminal-copilot-shellgpt` | ia4 | 5025-RA5-b inventario de equipos, protocolos y servicios de una aplicación web; 5025-RA5-e herramientas de búsqueda y explotación web; 5025-RA4-a administrar sistemas remotos por línea de comandos |
| 6 `terminal-agent-opencode-mcp` | ia4 | 5025-RA1-i; 5025-RA3-b inventario mediante técnicas activas; 5022-RA7-a eliminar programas y servicios innecesarios |
| 7 `excessive-agency-llm06` | ia4 | 5025-RA1-c; 5022-RA1-a; 5023-RA2-d |
| 8 `dual-lab-dc1` | ia4 | 5025-RA1-b conceptos éticos y legales; 5025-RA1-c; 5025-RA3-b |

Nota: 5025-RA5-e se declara por el uso de herramientas (Nikto, WhatWeb) sobre
DC-1, no por explotar nada: la práctica no incluye explotación.

## 4 · Las 14 fases y las 13 guías LAB-IA

Las 14 fases las fija el encargo (el runbook de `dual-lab-dc1` usa las mismas,
en este orden). Identificar DC-1 sin escanear es **preparación previa**, no una
fase: LAB-IA-01 (tema 4 `#lab-environment`), LAB-IA-02 (tema 4
`#network-architecture`) y la teoría de tema 4 `#scope-identification`.

| Fase | Contenido | Guía | Ubicación |
|:--|:--|:--|:--|
| 1 | Modelo local | LAB-IA-03 | tema 1 `#lab-local-model` |
| 2 | Túnel SSH inverso | LAB-IA-04 | tema 4 `#lab-tunnel` |
| 3 | ShellGPT (GPTShell) | LAB-IA-05 | tema 5 `#lab-copilot` |
| 4 | Tuberías | LAB-IA-06 | tema 5 `#lab-pipes` |
| 5 | Sesiones (chats) | sin guía propia | tema 5 `#chat-sessions` (teoría) |
| 6 | OpenCode | LAB-IA-07 | tema 6 `#lab-opencode` |
| 7 | MCP de Kali | LAB-IA-08 | tema 6 `#lab-mcp` |
| 8 | Human-in-the-Loop | LAB-IA-09 | tema 7 `#lab-hitl` |
| 9 | LLM06 agencia excesiva | LAB-IA-10 | tema 7 `#lab-scope-rejection` |
| 10 | LLM01 inyección de prompts | LAB-IA-11 | tema 2 `#lab-injection` |
| 11 | Drupal y CVE-2018-7600, sin explotación | sin guía propia | tema 3 `#drupal-cve` (teoría); se aplica en LAB-IA-12 |
| 12 | Verificación | LAB-IA-12 | tema 3 `#lab-verification` |
| 13 | Informe | LAB-IA-13 | tema 8 `#lab-report` |
| 14 | Reflexión | sin guía propia | tema 8 `#critical-reflection` |

Las 13 guías son las de la preparación (01, 02) y las de las fases con guía
(03–13 salvo las fases 5, 11 y 14, que no la tienen).

Cada guía es texto para el equipo del alumno (ficha, escenario, pasos,
evidencias, errores, recuperación y criterios) y lleva un ejercicio `case`
`lab-ia-NN`. Los laboratorios de la plataforma son cuatro microVM simuladas:
`local-model-ssh-tunnel`, `ai-evidence-triage`, `agent-scope-guard` e
`indirect-prompt-injection` (enlazados desde los temas indicados en cada
`topic.json`).

## 5 · Matriz de cobertura

| Apartado | Temas | Laboratorio de la plataforma | Guías |
|:--|:--|:--|:--|
| C1 | 1 | `local-model-ssh-tunnel` | 03 |
| F1 | 1, 4, 8 | `local-model-ssh-tunnel` | 01–04 |
| F2 | 5 | `ai-evidence-triage` | 05, 06 |
| F3 | 6, 8 | `agent-scope-guard` | 07, 08 |
| S1 | 7, 8 | `agent-scope-guard` | 09, 10 |
| S2 | 2, 8 | `indirect-prompt-injection` | 11 |
| E1 | 3, 8 | `ai-evidence-triage` | 12, 13 |

## 6 · Revisión de seguridad

- **Sin MCP ni Ollama en el servidor.** Nada de esto se instala ni se ejecuta
  en la plataforma ni en la imagen del laboratorio; los alumnos lo hacen en su
  equipo.
- **Sin capacidades nuevas.** `policy.go` solo pierde las de dos laboratorios
  que ya no tienen máquina (`auditoria-red-interna`, `isolated-lab-kali-dc1`);
  `lab-env/Dockerfile` no cambia.
- **Laboratorios en el equipo del alumno.** Los cuatro laboratorios de la
  práctica dejaron de ser simulados (ver `docs/curso/laboratorios-reales/`): el
  alumno usa Ollama, OpenSSH, ShellGPT, OpenCode, mcp-kali-server, nmap,
  WhatWeb y Nikto reales contra su propia DC-1, y CyberForge evalúa las
  evidencias que entrega con reglas deterministas. CyberForge no ejecuta nada en
  su equipo ni ve su red. La evaluación lee texto: no es infalsificable, y así
  se declara en cada escenario.
- **Agentes.** Política con `ask` por defecto y `deny` para la ejecución
  arbitraria; la acción inyectada o fuera de alcance tiene que aparecer
  **rechazada por la persona** en la sesión exportada. El modelo no se trata
  como frontera de seguridad.
- **Datos.** Sin datos personales, nombres de equipo ni identificadores de
  máquina; el caso del 2026-12-17 está anonimizado.
- **Sin explotación.** CVE-2018-7600 solo se identifica y se verifica; no hay
  payloads.
- **Escaneos.** Ninguno por parte de CyberForge ni de este trabajo; los `nmap`
  de las guías se dirigen solo a DC-1 en la red del alumno.

## 7 · Pruebas ejecutadas

Resultados del 2026-12-21, con los laboratorios ya en el equipo del alumno:

| Prueba | Resultado |
|:--|:--|
| `content:validate` | Válido |
| Backend: unitarias (incluye `evidence.spec` y las salidas de referencia de los 7 laboratorios externos) | 94/94 |
| Backend: integración (incluye `evidence.spec`: código personal, orden de fases, invalidación, final, reinicio, límites y secretos) | 106/106 |
| Backend: typecheck, lint, Prettier · Web: typecheck, lint, build · `npm test` raíz | Limpios · 3/3 |
| lab-runner: `go test ./internal/lab/` y gofmt | Correcto |
| e2e en la VM Kata desechable (33 laboratorios con máquina) | 163/164. El fallo es intermitente y ajeno: la comprobación `compras` de `app-movil-gastos` (no modificado) recibió 200 sin premium; al repetirlo falló otra prueba del mismo laboratorio por la misma causa |
| Playwright contra la pila de la VM (sin la prueba que usa `docker compose` local) | 81/83 y, tras actualizar las 2 capturas de referencia que cambian legítimamente (conceptos Drupal y Drupalgeddon2 relacionados con CVE), 6/6 en visual. Incluye `10-external-lab.spec.ts` |

No probado: los laboratorios de punta a punta con Kali, DC-1, Metasploitable o
DVWA reales; las salidas de referencia de esas máquinas están reconstruidas con
el formato real de cada herramienta (ver `docs/curso/laboratorios-reales/README.md` §5).
