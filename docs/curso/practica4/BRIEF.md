# Brief para subagentes — Práctica 4 (Boot2Root DC-1)

Contrato técnico para producir contenido **validable** de CyberForge. Trabajas
en el worktree `/home/psych/projects/CyberForge-p4` (rama
`practica-4-boot2root`). Lee primero la fuente técnica:
`docs/curso/classes/2026-12-21-practica4-boot2root.md`. Mira ejemplos reales en
`content/subjects/secure-deployment/topics/git-secure-release/` (tema) y
`content/labs/auditoria-permisos-suid/` + `content/labs/isolated-lab-kali-dc1/`
(labs) y sus specs en `tests/e2e/labs/`.

## Reglas duras (las comprueba el validador; romperlas tumba la build)

1. **Idioma:** texto didáctico en **español**; ids, ficheros y código en inglés.
   Ids `^[a-z0-9][a-z0-9-]*$`.
2. **Nada de relleno.** Contenido real y revisado. Cada sección `.md` > 100
   caracteres.
3. **No reveles la solución.** Caja negra: no publiques valores de banderas,
   rutas exactas de la solución (`/var/www/flag1.txt`, `/root/thefinalflag.txt`,
   `nid=2`…) ni la contraseña de BD en el texto del alumno, enunciados, pistas
   nivel ≤3 ni respuestas visibles. Las pistas orientan por nivel (1 concepto →
   4 explicación). Las rutas/valores solo pueden vivir en validadores del
   servidor (patrones `input`) o en material docente de `docs/`.
4. **Sin sección «Fuentes»** en el contenido (decisión del usuario). La
   trazabilidad va en `docs/curso/`.
5. **Conceptos:** no redefinas términos; **enlaza** con
   `[texto](#/biblioteca/conceptos/<id>)`. En el campo `concepts:` de una
   pregunta usa **solo ids de la lista blanca de abajo** (existen en este
   worktree). Los ids del peer (P3) úsalos **solo en texto markdown**, nunca en
   `concepts:` (aún no existen aquí; se integran después).
6. **CSP:** nada de HTML en línea con `style`/`script`. Markdown normal. Los
   bloques por nivel: `:::ampliacion Título`, `:::avanzado`, `:::precision`,
   `:::referencia`, `:::laboratorio` … cerrados con `:::` (no se anidan).
7. **CE obligatorios:** cada tema y cada actividad/lab declara `ce` con códigos
   **existentes** en `content/curriculo.json`. Usa exactamente los asignados
   abajo. Todo tema debe tener `unit` y `ce` no vacío.
8. **Respuestas solo en el servidor:** van en `topic.json` (`answer`,
   `explanation`, `solution`), nunca en los `.md`.

## Formato `topic.json`

Campos: `order` (int), `title`, `level` (`Inicial|Intermedio|Avanzado`),
`estimatedMinutes` (int), `summary`, `unit` (`ia4`), `ce` (lista),
`sources` (lista; ver abajo), `objectives` (lista), `sections` (lista de
`{id,title,file}`), `exercises` (lista de preguntas), `assessment`
(`{passScore:int 0-100, questions:[…]}`), `labs` (lista de ids de lab).

`sources` (el validador exige `kind` ∈ material|complementario|correccion|
ampliacion|clase y `covers` no vacío; sin `file` sensible):
```json
"sources": [
  { "kind": "clase", "file": "docs/curso/classes/2026-12-21-practica4-boot2root.md",
    "pages": "<apartados, p.ej. F2, 3>", "covers": "<qué cubre, 1 frase>" },
  { "kind": "ampliacion", "covers": "<qué se amplía respecto a la fuente>" }
]
```

Tipos de pregunta (ver `backend/src/catalog/questions.ts`):
- `choice`: `options` (≥2), `answer` (índice).
- `multi`: `options`, `answer` (lista de índices).
- `input`: `answer:{patterns:[regex anclados, sin distinguir mayúsculas]}`,
  opcional `accepted` (debe casar con un patrón), `placeholder`.
- `order`: `items` (3–10, sin repetir).
- `match`: `pairs` ([izq,der], 3–10), opcional `distractors` (derechas extra
  sin repetir).
- `case`: `title,objective,context,instructions,expected,criteria[],solution`
  y `questions[]` (simples anidadas). Úsalo para casos prácticos y escenarios de
  decisión.
Campos comunes útiles: `prompt` (obligatorio), `explanation` (se muestra al
acertar), `hint`, `origin:"cyberforge"`, `difficulty` (`basica|media|avanzada`),
`concepts` (lista blanca), `ce` (opcional por pregunta).

Cantidades por tema: 6–8 secciones, **16–22 ejercicios** variados (no todo
`choice`; incluye `input`, `order`, `match`, `multi` y al menos 1–2 `case`),
evaluación con **18–26 preguntas** (`passScore` 80), explicaciones para
correctas e incorrectas donde aporte. Enlaza conceptos en cada sección.

## Formato lab (`lab.json`, `runtime/`, spec e2e)

Sigue `content/labs/auditoria-permisos-suid/` y el README (§«Cómo añadir un
laboratorio»). Claves de `lab.json`: `title,summary,level,estimatedMinutes,
subjectId:"ai-security",topicId:<tema>,ce[],scenarioFile,conclusionFile,
environment{os,user,software,network,resources[,hostname,notAvailable,platform]}
,suggestedCommands[],activities[{id,check,title,description,hints[],
suggestedCommands[],ce?}]`.

`runtime/setup.sh`: ejecutable, **idempotente**, ≤60 s, `source
/labs/_common/base.sh` + `cf_reset_base`. `runtime/checks/<check>.sh`:
ejecutable; **última línea** = mensaje para el alumno; `exit 0` supera.
Convención `pass`/`fail` de `_common/base.sh`. `chmod +x` setup y checks.

**Restricciones del entorno (críticas):** microVM Kata con
**`no-new-privileges`** (un SUID **no** da euid 0: diséñalo como el lab
`auditoria-permisos-suid` — identificar/evidenciar/razonar/remediar, no
«rootear» de verdad); `/exec` ≤15 s; agente en `0.0.0.0:7070` (si escaneas,
ocúltalo con nft como en `isolated-lab-kali-dc1`); sin Internet; sin la API
desde la máquina; 256 MB RAM / 0,5 CPU / 256 procesos; núcleo sin `dummy` (usa
`bridge`); red `192.168.56.0/24` simulada con `/32` + ruta blackhole. Capacidades
de red extra **solo** si imprescindibles: añádelas a
`lab-runner/internal/lab/policy.go` con su motivo y **avísame** (no las des por
tu cuenta). **Ejecuta cada comando de las instrucciones en el entorno antes de
publicarlo** no es posible aquí (sin QEMU en este equipo): deja el lab y su spec
listos y **marca en tu informe final que la validación en Kata queda
pendiente**; no afirmes que lo ejecutaste.

Spec e2e `tests/e2e/labs/<id>.json`: `{lab, tools[], initial[{cmd,equals|match}],
negative[{label,check,cmds[],message}]}` y, si procede, la solución completa.
Mira `tests/e2e/labs/inyeccion-sql-directorio.json`.

## Lista blanca de conceptos para `concepts:` (existen en este worktree)

**Nuevos (los creo yo en `content/concepts/pentesting-ctf.json`):** boot2root,
ctf, bandera-ctf, enumeracion, fingerprinting, fuzzing-web, wordlist, seclists,
gobuster, searchsploit, rce, reverse-shell, listener, fifo-mkfifo,
consolidacion-acceso, post-explotacion, suid, sgid, permiso-octal,
permiso-simbolico, gtfobins, find-exec, lpe, uid-gid, root-superusuario,
remediacion.

**Existentes reutilizables:** nmap, metasploit, msfvenom, exploit-db,
meterpreter, pivotar, caja-negra, caja-gris, caja-blanca, reconocimiento-activo,
reconocimiento-pasivo, elevacion-privilegios, falso-positivo, cve, cwe, cvss,
permisos-posix, http-403, http-401, kali-linux, opsec, roe, bastionado,
superficie-ataque, informe-tecnico-auditoria, informe-ejecutivo,
minimo-privilegio, webshell, inyeccion-ordenes, puerto, http, defensa-en-profundidad.

**Del peer (P3) — SOLO en markdown, no en `concepts:`:** drupal, drupalgeddon2,
nikto, whatweb, mcp, servidor-mcp, cliente-mcp, prompt-injection,
inyeccion-indirecta, excessive-agency, human-in-the-loop, shell-gpt, opencode,
agente-ia, tool-calling, lista-permitidos-agente, modelo-local,
tunel-ssh-inverso, alucinacion, soberania-datos.

Si necesitas un concepto que no está en ninguna lista, **no lo inventes en
`concepts:`**: úsalo en prosa y anótalo en tu informe final para que yo lo
valore.

## Autovalidación antes de terminar

- `python3 -c "import json,glob; [json.load(open(f)) for f in glob.glob('content/**/*.json',recursive=True)]"` (tu JSON parsea).
- Revisa a mano: ids válidos, `concepts:` solo de la lista blanca, `ce` de la
  tabla, secciones >100 chars, sin valores de banderas en el texto del alumno.
- **No** ejecutes `npm`/tests del bundle completo (fallarán por piezas de otros
  agentes aún ausentes): de eso me encargo yo al integrar.
- Informe final (al terminar): qué ficheros creaste, decisiones/supuestos,
  conceptos que te faltaron, y qué queda pendiente de validar.
