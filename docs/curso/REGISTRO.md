# Registro de trabajo — integración del curso en CyberForge

Registro persistente del encargo "Integración integral del curso de
ciberseguridad" (recibido el 2026-12-10). Se actualiza al terminar cada paso.
Nada se marca como hecho sin haberlo terminado y comprobado.

## Fuente

- Carpeta: `/home/psych/projects/CETI` (la ruta «CET y Latina» del encargo no existe; confirmado por el usuario) (repositorio git; **solo lectura**, nunca se modifica).
- Naturaleza: recopilación **personal y pública de un alumno** que cursó la
  especialización. No es material oficial del centro; su README avisa de que
  "los nombres y orden de los temas pueden variar según el centro".
- Tipos de documento por unidad (patrón regular):
  - `<COD>NN_<Título>.pdf` → **contenidos de la unidad** (material docente; fuente principal).
  - `Enunciado_<COD>NN_Tarea.pdf` → **tarea oficial** de la unidad.
  - `Examen para <COD>NN.pdf` → **modelo de examen** (cuestionario).
  - `garcia_muelas_juanAntonio_<COD>NN_Tarea.*` → **tarea resuelta por el alumno autor de la recopilación** (no es solución oficial; datos personales: no reproducir).
  - `MATERIAL COMPLEMENTARIO/`, guías INCIBE/CCN/AEPD/NIST/OWASP y chuletas de terceros → **material complementario**.
  - `Materiales/` → chuletas y manuales de terceros; `Materiales/propuestas-examen/` → preguntas de preparación de examen por asignatura.
- Códigos: BRS (Bastionado), PPS (Puesta en producción segura), HE (Hacking ético),
  AFI (Análisis forense), IDC/IC (Incidentes), NDC/NC (Normativa).

## Estado por fase

| Fase | Estado | Notas |
|:--|:--|:--|
| 1-4. Inventario, análisis, mapa, estructura | Hecho | Ver versiones anteriores de este registro (git) y `MAPA-CURRICULAR.md`. |
| 5. Finalización (encargo del 2026-12-10, 2.ª parte) | **En curso** | Plataforma ampliada; BRS en desarrollo unidad a unidad. |
| Clase del 2026-12-10 (encargo «Integración completa de los contenidos de ciberseguridad») | **Hecho** | 7 temas, 2 laboratorios, matriz de cobertura en `classes/2026-12-10-coverage.md`. |

Leyenda: **implementado** = escrito e integrado en la web · **probado** = pruebas
automáticas de contenido (`npm test`) en verde · **validado** = laboratorio
ejecutado de extremo a extremo en la pila aislada (`scripts/test-e2e.sh`):
estado inicial, errores típicos rechazados, solución completa, evaluación final
al 100 % y reinicio.

## Plataforma (2026-12-10)

| Cambio | Estado |
|:--|:--|
| Ejercicio tipo «caso práctico» (`type: case`): enunciado, objetivo, contexto, instrucciones, datos, resultado esperado, criterios, comprobaciones autocorregidas y solución separada | Implementado y probado (`grading.test.js`, `content.test.js`) |
| Solución de ejercicios: endpoint `POST …/exercises/:id/solution`, solo tras resolver o tras 2 intentos; consultarla antes de resolver queda registrado | Implementado; prueba e2e pendiente (bloque UI) |
| Imagen del laboratorio con herramientas de bastionado, PPS, forense e incidentes (413 MB) | Implementado |
| `content/labs/_common/base.sh`: reinicio común (procesos, cortafuegos, /etc y /root desde la imagen, datos de trabajo) | Implementado y validado (lab previo y nuevos) |
| Capacidades NET_ADMIN y NET_RAW (solo el espacio de red del contenedor) | Implementado y validado (`02-lab`, `05-firewall`) |
| Red de seguridad del cortafuegos («commit confirmed»): el agente revierte un ruleset que le corta el acceso | Validado (`05-firewall.test.js`) |
| Reglas NAT del DNS de Docker preservadas en los reinicios | Validado |
| Ejecutor genérico de validación de laboratorios (`tests/e2e/10-labs.test.js` + `tests/e2e/labs/*.json`, fuera de `content/` para no exponer soluciones al alumno) | Implementado |
| `cf_reset_routes` en `base.sh`: las rutas que añade un escenario (`proto static`) se eliminan en cada reinicio | Implementado y validado (suite e2e completa, 47/47) — 2026-12-10 |
| Reinicio del progreso (Progreso → «Reiniciar el progreso»: todo, una asignatura o un laboratorio): ya existía; ahora borra también el historial de consola que guarda el navegador | Implementado y validado (`04-ui`, `01-progress`) — 2026-12-10 |
| `04-ui.test.js`: la prueba de unidades asumía que solo BRS09 tenía temas; ahora comprueba BRS06 abierta y BRS08 «en preparación» | Corregido y validado — 2026-12-10 |
| **Biblioteca de conceptos** (`content/concepts/`, `server/services/concepts.js`, `server/routes/concepts.js`, `public/js/views/library.js`, `public/js/concept-search.mjs`): 205 conceptos en 15 categorías, fichas, búsqueda local, favoritos en `progress.json`, enlaces ficha ↔ sección del tema | Implementado, probado (`concepts.test.js`, `progress.test.js`, `content.test.js`: 38/38) y validado e2e (`06-concepts`, `04-ui`; suite completa 65/65) — 2026-12-11 |
| Fuente de tipo `clase` (apuntes de clase en `docs/curso/classes/`, con apartados en lugar de páginas): etiqueta «Apuntes de clase» en `public/js/views/topic.js` y validación en `tests/content.test.js` | Implementado y probado (`npm test` 25/25). La etiqueta en la instancia normal requiere `docker compose up -d --build` — 2026-12-10 |
| Nueva prueba de contenido: todos los enlaces internos `#/asignaturas/…/temas/…` y `#/laboratorios/…` de `content/` apuntan a contenido existente | Implementado y probado — 2026-12-10 |
| `03-persistence` y `04-ui`: con más temas publicados, una sección y un ejercicio redondean el progreso global a 0 %; las pruebas comprobaban `percent > 0` y esperaban el 0 % como señal del reinicio. Ahora comprueban temas empezados y esperan el aviso «Progreso reiniciado» | Corregido y validado (suite e2e completa 55/55) — 2026-12-10 |

## Unidades

| Unidad | Tema(s) | Ejercicios | Evaluación | Laboratorio | Estado |
|:--|:--|:-:|:-:|:--|:--|
| BRS01 | introduccion-bastionado | 8 + 2 casos | 10 | — (conceptual) | Implementado y probado |
| BRS02 | planes-securizacion | 7 + 3 casos | 12 | — (conceptual) | Implementado y probado |
| BRS03 | autenticacion-control-acceso | 6 + 3 casos | 11 | ssh-autenticacion-fuerte | Implementado, probado, **lab validado** |
| BRS04 | credenciales-acceso | 9 + 3 casos | 15 | credenciales-pki-radius | Implementado, probado, **lab validado** |
| BRS05 | redes-seguras | 11 + 3 casos | 15 | — (sin Snort/Suricata en Debian 12; wifi/VPN requieren hardware o módulos) | Implementado y probado |
| BRS06 | seguridad-perimetral | 15 + 3 casos | 17 | cortafuegos-dmz | Implementado, probado, **lab validado** |
| BRS07 | monitorizacion-soc (9 secciones) | 19 + 3 casos (4 autoevaluación, 5 de casos del material, 2 de la tarea, 11 complementarias; incluye 2 de ordenar y 4 de relacionar) | 33 (30 del modelo de examen + 3 de «Prepara tu examen de BRS») | analisis-registros-ddos | Implementado, probado, **lab validado** — 2026-12-11 |
| BRS08 | arranque-ficheros (5 secciones) | 14 + 3 casos (3 autoevaluación, 3 de casos del material, 1 de la tarea, 10 complementarias; incluye 1 de ordenar y 3 de relacionar) | 29 (modelo de examen) | auditoria-permisos-suid | Implementado, probado, **lab validado** — 2026-12-11 |
| BRS09 | linux-service-hardening (previo) | 5 | 5 | linux-service-hardening | Validado (previo) |
| BRS09 | configuracion-sistemas (9 secciones) | 19 + 4 casos (7 autoevaluaciones y 3 V/F del material, 3 casos del material, 1 de la tarea, 9 complementarias; 1 de ordenar y 3 de relacionar) | 30 (modelo de examen) | bastionado-ssh-acme, superficie-hids-copias | Implementado, probado, **labs validados** — 2026-12-11 |
| BRS01 (clase) | security-fundamentals | 6 + 3 casos | 12 | — (conceptual) | Implementado y probado |
| BRS01 (clase) | defense-architecture | 2 + 7 casos | 12 | — | Implementado y probado |
| BRS02 (clase) | risk-resilience | 2 + 5 casos (incl. dictamen integrador) | 12 | integrity-backup | Implementado, probado, **lab validado** |
| HE01 (clase) | roles-legal-framework | 3 + 3 casos | 10 | — | Implementado y probado |
| IC01 (clase) | social-engineering-malware | 2 + 2 casos | 10 | — (sin phishing ni malware reales) | Implementado y probado |
| IC05 (clase) | attack-lifecycle-incident-response | 4 + 2 casos | 10 | — | Implementado y probado |
| PPS01 | programacion-pruebas (5 secciones) | 15 + 1 caso (8 V/F de autoevaluación, 1 caso de la tarea, 7 complementarias; 1 de ordenar y 2 de relacionar) | 20 (modelo de examen, 2 intentos) | pruebas-unitarias-fibonacci | Implementado, probado, **lab validado** — 2026-12-11 |
| PPS02 | nivel-seguridad-aplicaciones (5 secciones) | 12 + 1 caso (4 V/F de autoevaluación, 1 caso de la tarea, 8 complementarias; 1 de ordenar y 2 de relacionar) | 26 (modelo de examen, 3 intentos) | inyeccion-sql-directorio | Implementado, probado, **lab validado** — 2026-12-11 |
| PPS02 (clase) | vulnerability-management | 2 + 3 casos | 11 | vulnerability-prioritization | Implementado, probado, **lab validado** |

## Laboratorios

| Laboratorio | Unidad | Actividades | Validado (e2e real) |
|:--|:--|:-:|:--|
| linux-service-hardening | BRS09 | 6 | Sí (`02-lab.test.js`) |
| ssh-autenticacion-fuerte | BRS03 | 4 | Sí (`10-labs`: 10 errores típicos, solución, final 100 %, reinicio) — 2026-12-10 |
| credenciales-pki-radius | BRS04 | 4 | Sí (`10-labs`: 15 errores típicos, solución, final 100 %, reinicio) — 2026-12-10 |
| cortafuegos-dmz | BRS06 | 4 | Sí (`10-labs`: 23 errores típicos, solución, final 100 %, reinicio) — 2026-12-10 |
| integrity-backup | BRS02 (clase) | 4 | Sí (`10-labs`: 16 errores típicos, solución, final 100 %, reinicio; comandos sugeridos ejecutados) — 2026-12-10 |
| analisis-registros-ddos | BRS07 | 7 | Sí (`10-labs`: 17 errores típicos, solución por API y tecleada en la terminal, final 100 %, reinicio) — 2026-12-11 |
| auditoria-permisos-suid | BRS08 | 6 | Sí (`10-labs`: 16 errores típicos, solución por API y tecleada en la terminal, final 100 %, reinicio) — 2026-12-11 |
| bastionado-ssh-acme | BRS09 | 8 | Sí (`10-labs`: 19 errores típicos, solución por API y tecleada en la terminal, final 100 %, reinicio) — 2026-12-11 |
| superficie-hids-copias | BRS09 | 5 | Sí (`10-labs`: 16 errores típicos, solución por API y tecleada en la terminal, final 100 %, reinicio) — 2026-12-11 |
| pruebas-unitarias-fibonacci | PPS01 | 5 | Sí (`10-labs`: 10 errores típicos, solución por API y tecleada en la terminal, final 100 %, reinicio) — 2026-12-11 |
| inyeccion-sql-directorio | PPS02 | 4 | Sí (`10-labs`: 13 errores típicos, solución por API y tecleada en la terminal, final 100 %, reinicio) — 2026-12-11 |
| xss-sesiones-libro-firmas | PPS03 | 8 | Sí (`10-labs`: 14 errores típicos, solución por API y tecleada en la terminal, final 100 %, reinicio) — 2026-12-11 |
| app-movil-gastos | PPS04 | 6 | Sí (`10-labs`: 17 errores típicos, solución por API y tecleada en la terminal, final 100 %, reinicio) — 2026-12-11 |
| pipeline-despliegue | PPS05 | 6 | Validado: `10-labs` 5/5 (18 errores típicos) — 2026-12-12 |
| evidencias-servidor-banca | AFI01 | 6 | Validado: `10-labs` 5/5 (14 errores típicos, solución por API y tecleada, reinicio) — 2026-12-12 |
| extraccion-movil-ios | AFI02 | 5 | Validado: `10-labs` 5/5 (9 errores típicos, solución por API y tecleada, reinicio) — 2026-12-12 |
| registros-nube-aws | AFI03 | 5 | Validado: `10-labs` 5/5 (9 errores típicos, solución por API y tecleada, reinicio) — 2026-12-12 |
| firmware-camara-ip | AFI04 | 6 | Validado: `10-labs` 5/5 (23 errores típicos, solución por API y tecleada, reinicio) — 2026-12-12 |
| informe-pericial-fuga | AFI05 | 4 | Validado: `10-labs` 5/5 (25 errores típicos, solución por API y tecleada, reinicio) — 2026-12-12 |
| triage-incidentes-osint | IC02 | 4 | Validado: `10-labs` 5/5 (21 errores típicos, solución por API y tecleada, reinicio) — 2026-12-12 |
| investigacion-puerta-trasera | IC03 | 6 | Validado: `10-labs` 5/5 (21 errores típicos, solución por API y tecleada, reinicio) — 2026-12-12 |
| recuperacion-ransomware | IC04 | 6 | Validado: `10-labs` 5/5 (29 errores típicos, solución por API y tecleada, reinicio) — 2026-12-12; revalidado 5/5 tras corregir la peligrosidad (alto) — 2026-12-12 |
| reglas-ids-dmz | IC06 | 5 | Validado: `10-labs` 5/5 (23 errores típicos, solución por API y tecleada, reinicio) — 2026-12-12 |
| siem-correlacion-sondas | IC07 | 5 | Validado: `10-labs` 5/5 (18 errores típicos, solución por API y tecleada, reinicio) — 2026-12-12 |
| notificacion-ciberincidente | IC05 | 5 | Validado: `10-labs` 5/5 (25 errores típicos, solución por API y tecleada, reinicio); además, 14 intentos aleatorios (8 de nivel muy alto y 6 de alto) en un contenedor desechable — 2026-12-12 |
| auditoria-decalogo | IC01 | 6 | Validado: `10-labs` 5/5 (24 errores típicos, solución por API y tecleada, reinicio); además, las 4 combinaciones de fallos × 3 intentos, en un contenedor desechable — 2026-12-12 |
| auditoria-red-interna | HE01 | 5 | Validado: `10-labs` 5/5 (27 errores típicos, solución por API y tecleada, reinicio); además, el spec en un contenedor desechable (0 problemas) y el cálculo CVSS probado con 7 vectores de referencia de FIRST — 2026-12-12 |
| vulnerability-prioritization | PPS02 (clase) | 4 | Sí (`10-labs`: 11 errores típicos, solución, final 100 %, reinicio; comandos sugeridos ejecutados) — 2026-12-10 |

## Problemas, contradicciones y decisiones

- 2026-12-10 · El material es una recopilación de un alumno, no oficial: la trazabilidad cita el fichero y la página exacta, y se distingue entre material docente (contenidos/enunciados), material complementario de terceros y ampliaciones propias.
- 2026-12-10 · Las tareas resueltas por el alumno autor se usan solo como referencia de lo que se pedía; no se copian ni se presentan como soluciones oficiales.
- 2026-12-10 · El tema de demostración "Bastionado básico de servicios Linux" y su laboratorio son anteriores al encargo y **no proceden del material**: deben reubicarse como ampliación o vincularse a la unidad BRS que corresponda (pendiente de decidir tras analizar BRS).
- 2026-12-10 · El progreso existente del usuario no se borra (copia en `.backup/progress-before-v2-*.json`).
- 2026-12-10 · HE02: el enunciado etiqueta su resultado como «RA1» (igual que HE01) y no transcribe el texto; se guardan solo sus criterios a)–g) con una nota, sin inventar el RA.
- 2026-12-10 · Títulos de unidad: se usa el nombre de carpeta salvo en BRS02, BRS04, BRS08, BRS09, HE02 e IC06, donde se toma el título de la primera página del PDF de contenidos (carpeta abreviada o sin tildes).
- 2026-12-10 · Errores del material detectados: BRS09 págs. 11-12 (SSH «versión 1»; `id_rsa` como clave pública). Corregidos en la trazabilidad del tema.
- 2026-12-10 · Sin laboratorio posible: IC06 (Snort no está en Debian 12), IC07 (ELK supera 256 MB), HE02/AFI02-04/PPS04/BRS05 (hardware, móviles, nube, módulos del núcleo).
- 2026-12-10 · TOTP: pam_oath rechaza reutilizar un código en el mismo intervalo; la comprobación reintenta con el siguiente (documentado en las pistas).
- 2026-12-10 · El alumno es root en el laboratorio y puede leer `/labs` (comprobaciones): las especificaciones con soluciones viven en `tests/e2e/labs`, no en `content/`.
- 2026-12-10 · BRS04: correcciones del material anotadas en el tema (rotación periódica frente a NIST SP 800-63B; la CA firma, no cifra; pass the hash/ticket no son phishing; TACACS+ es RFC 8907). El laboratorio cubre los criterios b–e del RA3 con OpenSSL y FreeRADIUS; la parte de router wifi/PAM de la tarea oficial queda descrita en la teoría.
- 2026-12-10 · Los laboratorios se prueban primero en un contenedor desechable de la imagen `cyberforge-lab` (sin red, mismas capacidades) y después con `scripts/test-e2e.sh`.
- 2026-12-10 · BRS05: los criterios a–c del RA4 (segmentación física, VLAN, subnetting) no están desarrollados en los contenidos; se cubren con un apartado de ampliación y ejercicios de cálculo. Correcciones anotadas (canales 1-13, ESS con un único SSID, párrafo RFC 3227 fuera de lugar, WPA3/TKIP, PPP en VPN).
- 2026-12-10 · BRS06: el laboratorio es el cortafuegos de host (nftables) del servidor web de la DMZ (criterios a y d del RA5, ENS mp.com.1). El análisis de registros de cortafuegos (RA5 c) se deja para BRS07, cuya tarea oficial trata precisamente de registros (DDoS y ataque web).
- 2026-12-10 · BRS06, método de comprobación: en un único contenedor no se puede generar tráfico entrante desde otras redes (todo lo local entra por `lo`) y un SYN descartado en `output` no devuelve error (el núcleo reintenta). Las comprobaciones recorren el ruleset activo (`nft -j list ruleset`) con paquetes de prueba mediante un evaluador propio (`_common/nftsim.py`: cadenas base por prioridad, jump/goto/return, conjuntos, mapas de veredictos, ct state, iif/oif, flags) y lo contrastan con tráfico UDP real (un drop en `output` devuelve EPERM). Lo que el evaluador no interpreta (p. ej. reglas «xt» de iptables) se informa, no se adivina. Se declara así en el escenario del laboratorio.
- 2026-12-10 · BRS06: el agente limita cada orden a 1000 caracteres; las pistas guían a construir el ruleset con `nft add` y poner la política drop al final. Las rutas 10.20.0.0/16 y por defecto (sin pasarela, red interna) solo existen para que la salida llegue al cortafuegos.
- 2026-12-10 · BRS06: correcciones anotadas en el tema (stateful no bloquea el equipo entero; no bloquear todo ICMP; WAF = capa 7; VLAN hopping; COPE/COBO; puertos 0-1023; ARP spoofing). OWASP Top 10:2025 comprobado en top10.owasp.org.
- 2026-12-10 · Los escenarios no pueden probarse ejecutando `setup.sh` a mano en un contenedor desechable: `cf_kill_leftovers` respeta solo al proceso padre si es el agente. Se prueban a través del agente (`POST /labs/<id>/reset`) desde un segundo contenedor de la misma red.
- 2026-12-10 · Clase del 2026-12-10: la única fuente es el inventario de conceptos recibido en el encargo (`classes/2026-12-10-security-fundamentals.md`); no se ha ampliado el temario con otras fuentes. Criptografía limitada a AES, TLS, SHA-256, cifrado, hash, firma digital, BitLocker, LUKS, SSH y VPN/WireGuard (comprobado que el material nuevo no menciona RSA, ECC, Diffie-Hellman, PKI, curvas elípticas ni modos de AES).
- 2026-12-10 · Clase: no se crea asignatura; cada bloque va a la unidad cuyo RA encaja (BRS01, BRS02, HE01, IC01, IC05, PPS02; tabla en `MAPA-CURRICULAR.md` §7). Ficheros y directorios nuevos en inglés; los IDs existentes en castellano no se renombran porque son claves de progreso. BRS09 no se modifica (comprobado por hash).
- 2026-12-10 · Clase: la estructura del encargo (README/00-roadmap/resources/projects/assessments por tema) no existe en CyberForge ni en los proyectos de referencia; se usa la estructura real (topic.json + secciones Markdown + ejercicios tipo caso con solución en servidor + laboratorios con especificación e2e fuera de `content/`).
- 2026-12-10 · Clase: Incidentes, Hacking ético y Puesta en producción segura pasan a tener temas y cuentan en el progreso global (media de asignaturas disponibles): el porcentaje global de un perfil existente baja aunque no se haya perdido nada.
- 2026-12-10 · Clase: `chattr +i` no es ejecutable en el laboratorio (sin `CAP_LINUX_IMMUTABLE`) ni LUKS (sin `dm-crypt`); no se añaden capacidades. Se explica en la teoría y en la conclusión de `integrity-backup`. En `vulnerability-prioritization` todos los datos son simulados; de CVE-2024-3094 solo se presentan como reales el identificador, las versiones 5.6.0/5.6.1 y el CVSS 10.0.
- 2026-12-10 · Clase: comprobado por hash que NestEducativo (127 ficheros) y Hadoop-Educativo (2372) no cambian, y que BRS09 y los laboratorios previos (49 ficheros) siguen idénticos.
- 2026-12-10 · ~~Siguiente paso: BRS07~~ → hecho el 2026-12-11 (ver «Expansión integral desde CETI»).

## Biblioteca de conceptos (encargo del 2026-12-10)

- **Fuente**: solo la clase del 2026-12-10 (`docs/curso/classes/2026-12-10-security-fundamentals.md`) y los 7 temas escritos a partir de ella. Cada concepto cita sus apartados (`origin`) y la sección del tema que lo desarrolla. Única adición ajena al texto: el desarrollo de siglas estándar (AES, TLS, LUKS, DNS…), que el encargo exige («sin acrónimos sin desarrollar»).
- **Contenido**: 205 conceptos (106 Inicial, 81 Intermedio, 18 Avanzado), 60 con sigla, 717 relaciones declaradas (se muestran en ambos sentidos), 254 enlaces a secciones de temas, 12 destacados.
- **Auditoría automática** (`tests/concepts.test.js`): integridad (ids únicos, ninguna etiqueta —nombre, sigla o alias— identifica a dos conceptos, relaciones y secciones existentes, límites de longitud); las 15 categorías en el orden del encargo; **230 términos del inventario de la clase**: todos incorporados y el buscador devuelve el concepto correcto en primer lugar; los ejemplos del encargo se encuentran por sigla y por nombre completo; cadenas CVE→CWE→CVSS→EPSS→KEV, RPO→RTO→Copia→3-2-1-1-0→WORM y AuthN→MFA→FIDO2→WebAuthn enlazadas; ningún concepto aislado; definiciones no circulares; nada fuera del alcance (RSA, ECC, Diffie-Hellman, PKI, curvas elípticas, modos de AES); cada sección de teoría de los 7 temas tiene conceptos.
- **Decisiones**:
  - Los glosarios de los resúmenes de los 7 temas (tablas con definiciones) se sustituyen por enlaces a las fichas: la definición vive solo en la biblioteca. La tabla «Glosario SOC» (contenido de la clase, apartado 2.8) se conserva y sus siglas enlazan a las fichas.
  - Cada sección de teoría muestra «Conceptos de esta sección», calculado desde la biblioteca; la última sección muestra todos los del tema. Las fichas enlazan a `…/temas/<tema>?seccion=<id>` (nuevo parámetro de la vista de tema).
  - Favoritos en `progress.json` (`favorites.concepts`), migración aditiva sin cambio de versión. Son marcadores, no progreso: «Reiniciar el progreso → Todo» los conserva (el diálogo lo dice).
  - «Últimas incorporaciones» ordena por `added`; en la carga inicial todos comparten fecha, así que muestra los últimos del orden de la biblioteca.
  - El validador detectó dos ambigüedades reales que se corrigieron: alias «worm» (gusano) frente a WORM y «autorización» (autorización expresa) frente a AuthZ.
- **Pendiente**: la instancia normal (`cyberforge`, puerto 8080) sigue con la imagen anterior; hay que reconstruirla (`docker compose up -d --build`) para ver la biblioteca. El contenido se monta, pero el código del servidor va en la imagen.

## Laboratorios: terminal interactiva y validación completa (2026-12-11)

- **Problema detectado por el usuario**: los laboratorios piden editar ficheros pero el contenedor no tenía editores. Causa de fondo: la consola ejecuta cada orden por separado sin TTY (`stdin=/dev/null`), así que nano/vim tampoco habrían funcionado instalados; los `lab.json` los declaraban «no disponibles».
- **Solución**:
  - Imagen `cyberforge-lab`: `nano`, `vim` (con `vi`) y `bash-completion`; `EDITOR=nano`.
  - Agente (`lab-env/agent.py`): shells reales sobre un PTY (`setsid --ctty bash --login`, `TERM=xterm-256color`), con salida por sondeo largo, entrada, redimensionado y cierre. Máximo 4 sesiones; se cierran al reiniciar un laboratorio y tras 30 min sin uso.
  - Red de seguridad del cortafuegos extendida a la terminal: el agente detecta cambios del ruleset hechos desde ella y aplica el mismo «commit confirmed» (la plataforma confirma; si pierde el acceso se revierte en ~20 s y la terminal lo avisa).
  - Web: rutas `/api/labs/:id/terminal` y `/api/terminal/:id/{output,input,resize,close}`, y pestaña **Terminal** junto a **Consola** con xterm.js (dependencia `@xterm/xterm` + `addon-fit`). La CSP estricta se mantiene: los estilos que xterm inyecta se convierten en hojas construibles (CSSOM).
  - Una orden interactiva (`nano`, `vim`, `less`, `top`, `su`, `passwd usuario`, `ssh` sin orden remota…) escrita en la Consola se abre sola en la Terminal.
- **Contenido**: se quitan los «editores interactivos» de *No disponible*. Se añade «Editores nano y vim» al software de los 6 laboratorios. Los escenarios de bastionado y SSH explican las dos pestañas, y las pistas de edición ofrecen nano además de sed. La teoría de SSH indica que en la Terminal ssh pide el TOTP de forma interactiva.
- **Validación** (pila aislada `cyberforge-e2e`):
  - `tests/e2e/10-labs.test.js` 25/25. Cada laboratorio con especificación (cortafuegos-dmz, credenciales-pki-radius, integrity-backup, ssh-autenticacion-fuerte, vulnerability-prioritization) se resuelve además **tecleando la solución completa en la terminal interactiva**, con 100 %.
  - `tests/e2e/07-terminal.test.js` 12/12:
    - linux-service-hardening completo desde la terminal, editando `sshd_config` pulsación a pulsación con nano (buscar, cortar, escribir, guardar) y con vim (`:%s`, `:wq`); las comprobaciones lo aceptan y queda al 100 %;
    - less, top, `passwd` con preguntas, Ctrl+C;
    - cortafuegos confirmado y cortafuegos que deja fuera a la plataforma, revertido solo;
    - límites, reinicio y ausencia de laboratorio preparado;
    - ssh interactivo con TOTP (código correcto entra, incorrecto no).
  - `tests/e2e/04-ui.test.js` 11/11: en Chrome real se abre la Terminal, se ejecuta una orden y `nano` escrito en la Consola se abre en la Terminal; se guarda un fichero y se comprueba su contenido, sin errores de consola ni violaciones de CSP.
  - `tests/terminal-commands.test.js` cubre la heurística de órdenes interactivas.
- **Pendiente**: reconstruir la instancia normal (`docker compose up -d --build`) para que tenga la nueva imagen del laboratorio y la terminal.

## Rediseño completo de la interfaz: Vue 3 + TypeScript (2026-12-11)

**Objetivo.** Sustituir la SPA en JavaScript sin compilar (`public/`) por una
interfaz profesional, accesible y probada en navegador, sin cambiar la API ni
el contenido.

**Arquitectura.** `web/` (Vue 3.5, vue-router en modo hash, TypeScript
estricto, Vite 8, Tailwind CSS 4). Componentes propios sobre Reka UI (diálogos,
pestañas, desplegables, tooltips), iconos Lucide, Motion for Vue (avisos),
VueUse, xterm.js empaquetado. Express sirve `web/dist` (recursos con hash
cacheados un año, `index.html` sin caché); el `Dockerfile` compila en dos
etapas. La CSP no cambia. Se conservan todas las rutas `#/…`, `?seccion=`,
`?tab=`, `?unidad=` y `?q=` que usa el contenido.

**Dirección visual.** Grafito profundo (no negro), acento lima contenido,
ámbar para avisos, rojo para errores, azul para información. IBM Plex Sans +
JetBrains Mono (mono solo en lo técnico). Sin degradados, sin cristal, sin
cuadrículas de tarjetas: listas divididas, tablas y documentación técnica.
Bloques de código con tipo («Terminal», «JSON», «Texto») y botón de copiar.
Paleta de órdenes Ctrl+K. Movimiento discreto y desactivado con
`prefers-reduced-motion`.

**Defectos encontrados y corregidos con Playwright.**
- tailwind-merge eliminaba el color del texto de los botones primarios y de
  peligro (confundía `text-small` con un color): texto claro sobre lima.
- Los diálogos de confirmación nunca confirmaban (Reka cierra el diálogo antes
  del clic de la acción): reiniciar progreso o laboratorio no hacía nada.
- Rejillas sin columna `minmax(0,1fr)`: desbordamiento horizontal en móvil en
  tema, laboratorio y progreso.
- Contraste insuficiente (axe): texto secundario 4.29:1 → 5.37:1; botón de
  peligro 3.67:1 → 5.2:1; nombre accesible del botón de búsqueda.
- Control segmentado que podía quedar sin opción (filtro vacío).
- Comillas invertidas sin procesar en resúmenes de definiciones.
- La sección leída no quedaba en la URL (ahora `?seccion=` se actualiza).

**Pruebas.** `tests/e2e/04-ui.test.js` (CDP sobre el DOM antiguo) se retira:
todas sus comprobaciones están en `tests/playwright/` (copia del original en
`.backup/`). Resultados en esta fecha: `npm test` 41/41, `scripts/test-e2e.sh`
72/72, `scripts/test-ui.sh` 74/74 (pila nueva), typecheck, lint y build sin
errores ni avisos. Capturas en `test-results/screenshots/`.

**Pendiente.** La instancia normal sigue con la interfaz anterior hasta
reconstruirla: `docker compose up -d --build` (el progreso está en el volumen
y se conserva).

## Publicación en el homelab (2026-12-11)

- Desplegado en la VM pública del homelab (VM 101, `192.168.1.6`) en
  `~/CyberForge`, puerto `192.168.1.6:10020` (`.env` de la VM), junto a Brevio
  (10010/10011) sin tocarlo.
- Publicado en `https://cyberforge.darelhomelab.duckdns.org/` mediante el
  proxy público (LXC 100, Nginx) con certificado Let's Encrypt propio, HSTS y
  límite de peticiones en `/api/`.
- Servicio permanente: `restart: unless-stopped` + Docker habilitado en systemd.
- Actualizaciones: `scripts/deploy-homelab.sh`.
- Verificado: HTTPS 200 con certificado válido, `/health` y `/api/environment`
  (laboratorio en línea) a través del dominio, navegación real sin errores de
  consola ni de CSP, Brevio sigue respondiendo 200.
- Procedimiento completo en el manual del homelab (Procedimiento 13).

## Expansión integral desde CETI (encargo del 2026-12-11)

Encargo: completar las 6 asignaturas con teoría completa, todos los ejercicios
de CETI (más tipos), laboratorios reales y material de repaso, sin romper
contenidos, laboratorios ni progreso. Se trabaja por bloques verificables.

### Plataforma

| Cambio | Estado |
|:--|:--|
| Tipos de ejercicio `order` (ordenar pasos) y `match` (relacionar, con distractores). El orden mostrado es una permutación determinista por ID que nunca coincide con la solución; la corrección es en el servidor | Implementado y probado (`grading.test.js`, `content.test.js`); UI validada con Playwright (`02-learning`) — 2026-12-11 |
| Campo `origin` en ejercicios y preguntas (`autoevaluacion`, `examen`, `tarea`, `caso`, `cyberforge`) con distintivo visible: lo complementario queda marcado como creado para CyberForge | Implementado, probado y validado (Playwright) — 2026-12-11 |
| **Sin apartado «Fuentes»** (petición expresa del usuario, 2026-12-11): la web ya no muestra «Fuentes y trazabilidad» en los temas, «Fuentes:» en las unidades ni «Procedencia» en la biblioteca, y la API no publica `sources`. Los datos de trazabilidad siguen en `topic.json`/`subject.json`/`library.json` y en este registro. Los resultados de aprendizaje siguen visibles en el tema. Solo se volverá a mostrar si el usuario lo pide | Implementado; pruebas actualizadas (`01-progress`, `06-concepts`, Playwright `02-learning`) — 2026-12-11 |

### BRS07 — Configuración de dispositivos y sistemas informáticos II

- Documentos revisados (todos): contenidos (39 págs.), enunciado de la tarea (6),
  examen (3 intentos × 10), tarea resuelta del alumno (solo para ver el formato
  de los datos; sin reproducir datos personales), mapa conceptual,
  `Materiales/propuestas-examen/Prepara tu examen de BRS.pdf` (preguntas de
  SIEM, SOAR, SYN flood y EDR).
- Tema `monitorizacion-soc`: endpoint/antiAPT, correo (puertos, cabeceras,
  SPF/DKIM/DMARC), registros y dimensionado, DoS/DDoS, cortafuegos/router/proxy
  (evasión con nmap, Cisco IOS, SNMPv3, Squid), monitorización (PowerShell),
  SIEM, NOC/SOC y fases de incidente, y análisis de registros en la práctica.
- Correcciones al material: el dimensionado de la pág. 12 (2592 GB son 30
  días, no 20); «SPF en modo monitor» (es DMARC `p=none`); «SOP» = *playbooks*;
  el apartado 5.1.1 trata de evasión de cortafuegos, no de antivirus;
  «smpcheck» → snmp-check; «TBC» → TCB. En «Prepara tu examen de BRS», la
  respuesta marcada para automatizar operaciones (C, VPN) es errónea: SOAR.
- Pregunta de examen sin solución en el material: «¿el NOC tiene que tener
  visibilidad de las alertas del SIEM?». Se reformula según el reparto de la
  unidad (el SOC atiende las alertas; el NOC opera y le informa).
- Laboratorio `analisis-registros-ddos`: los ficheros de la tarea (`.dat` de
  53 MB y `logs.zip`) **no están en CETI**. El escenario genera datos con la
  misma estructura (pcap real + exportación de tcpdump, Apache, OpenSSH,
  vsftpd) con IP y AS de documentación (RFC 5737/5398) y un `whois-offline`
  simulado y declarado como tal. 7 actividades: IP únicas, ISP/país,
  herramientas, páginas, usuarios por servicio, descargas y bloqueo con un
  conjunto nftables (reutiliza el evaluador `nftsim` de `cortafuegos-dmz`).

### BRS08 — Configuración de dispositivos y sistemas informáticos III

- Documentos revisados: contenidos (23 págs.), enunciado de la tarea, modelo
  de examen y su corrección.
- Tema `arranque-ficheros`: BIOS/UEFI y contraseñas de firmware, arranque y
  puertos (USB, PXE, dispositivos de ataque), arranque seguro (Secure Boot,
  TPM, GRUB), cifrado y borrado seguro, particiones/opciones de montaje y
  permisos especiales (SUID, SGID, sticky, ACL).
- Correcciones al material: `noauto` estaba descrito al revés; redacción de
  `nodev`; faltaba `nosuid` en las particiones de datos; AppArmor y SELinux son
  MAC (no DAC); el «modo seguro» no es Secure Boot.
- Laboratorio `auditoria-permisos-suid` (6 actividades: SUID/SGID con informe
  GTFOBins, ficheros escribibles por todos y tareas cron, PATH con «.»,
  directorio compartido con ACL, opciones de `/etc/fstab`, borrado seguro de
  una imagen ext4). Limitación declarada en `environment.notAvailable`: las
  máquinas tienen `no-new-privileges`, así que la escalada con SUID no se puede
  demostrar ejecutándola (se audita y se corrige), y no hay `mount` (sin
  SYS_ADMIN): `fstab` se valida en su contenido.

### Plataforma: máquinas de laboratorio aisladas por usuario (2026-12-11)

Encargo: «cada vez que un usuario levanta una máquina para el laboratorio esta
debe ser aislada y única», con limpieza de contenedores sin uso.

- Nuevo servicio `lab-manager` (`server/labmgr.js`, sin dependencias): único
  con acceso a `docker.sock`; crea por sesión del navegador (cookie `cf_sid`)
  un contenedor nuevo de `cyberforge-lab:latest` en su propia red interna
  (`10.213.N.0/24`; pruebas en `10.214`), con las mismas restricciones que el
  antiguo contenedor único. El servicio `lab` queda como plantilla
  (`replicas: 0`).
- Cada *Iniciar*/*Reiniciar* crea una máquina nueva. Limpieza: 30 min sin uso,
  4 h máximo, al reiniciar el progreso del laboratorio y al arrancar/parar el
  gestor; máximo 8 a la vez (variables `CYBERFORGE_LAB_*`).
- La API rechaza (403) peticiones desde el bloque de redes de laboratorio.
- Progreso: sigue siendo un perfil único; el de un laboratorio refleja la
  última máquina comprobada.
- Validación: e2e completa 88/89 (el fallo era de la propia prueba nueva, que
  consultaba la web durante su reinicio; corregido) y `11-isolation.test.js`
  7/7: cookies distintas, máquinas distintas, cambios no compartidos, redes
  separadas, reinicio = máquina nueva, borrado al reiniciar el progreso y
  limpieza por inactividad y al parar el gestor.
- Desplegado en el homelab el 2026-12-11 (comprobación de solo lectura: salud,
  cookie `Secure`, sin contenedor `lab` antiguo). Queda la red huérfana
  `cyberforge_labnet` en la VM (sin uso; se puede borrar a mano).

### BRS09 — Configuración de los sistemas informáticos (ampliación)

- Documentos revisados (todos): contenidos (41 págs., 8 apartados), enunciado
  de la tarea (10 medidas de SSH con rúbrica), examen (3 intentos × 10) y mapa
  conceptual. La tarea resuelta del alumno no se usa.
- Nuevo tema `configuracion-sistemas` (orden 2 de BRS09, junto al previo
  `linux-service-hardening`): servicios y protocolos (Telnet, FTP/TFTP,
  RSSH/SSH), bastionado de SSH paso a paso (la tarea), procesos y memoria,
  protocolos de red e ICMP, administración remota, antivirus/IDS/HIDS,
  parches, copias y Shadow IT/SaaS.
- Correcciones al material: SNMP no es TCP/25 (es SMTP; SNMP es UDP/161);
  WinSCP no es cliente telnet (PuTTY sí); SSH-1 es insegura (pedía «la versión
  1»); `id_rsa` es la clave privada; rssh está abandonado (se usa
  `internal-sftp` + `ChrootDirectory`); el TAP no es un hub; el *Patch
  Tuesday* es el **segundo** martes; la regla 3-2-1 pide una copia fuera de
  las instalaciones (y la variante 3-2-1-1-0 añade una desconectada o
  inmutable); PIM es gestión de identidades **privilegiadas**; Jenkins es
  CI/CD, no gestión de configuración. En la tarea: `ClientAliveInterval` no
  cierra sesiones inactivas (se usa `ChannelTimeout session=5m`, OpenSSH ≥ 9.2,
  o `TMOUT` readonly) y la directiva `Protocol` ya no existe.
- Ampliación propia (marcada en el texto): endurecimiento de procesos en
  Linux (sysctl: ASLR, volcados, kptr/dmesg/ptrace), filtrado de ICMP por
  tipos con nftables, AIDE y copias con tar/gpg/sha256sum.
- Laboratorio `bastionado-ssh-acme` (la tarea, 8 actividades que cubren las
  10 medidas): sshd heredado con root, contraseñas, rhosts/shosts.equiv,
  reenvíos, MAC débiles, sin banner y `LogLevel QUIET`; claves privadas con
  644/666 y un `.ssh` en 777. Cada comprobación usa conexiones reales (root y
  otras cuentas rechazadas, origen distinto del puesto de salto rechazado,
  `ssh -W` prohibido, `-m hmac-sha1` rechazado, banner visible, «Accepted
  publickey … SHA256» en `auth.log` mediante un receptor syslog mínimo
  declarado en el entorno). Acepta las alternativas válidas (`TMOUT` readonly,
  `Match Address`).
- Validación: e2e completa 98/99 (el fallo era una aserción de `01-progress` que suponía un único tema en BRS09; corregida y repetida 9/9) y Playwright 75/75. Desplegado en el homelab el 2026-12-11.
- Laboratorio `superficie-hids-copias` (5 actividades): inetd simulado
  (telnet, tftp, echo) a desactivar de forma persistente; ICMP filtrado por
  tipos (evaluado con `nftsim`); intrusión real posterior a la base de AIDE
  (script de copias con exfiltración, `/usr/local/bin/.sync`,
  `/etc/cron.d/sincronizador`, cuenta `mantenimiento` con UID 0) que hay que
  documentar, deshacer y después actualizar la referencia; copias 3-2-1 con
  copia local + copia cifrada con GnuPG en el «disco externo», `SHA256SUMS` y
  restauración comprobada.

### PPS01 — Introducción a la programación y pruebas de software

- Documentos revisados (todos): contenidos (15 págs.), enunciado de la tarea
  (PHPUnit, tabla de elementos, Fibonacci y credenciales en el código) y
  modelo de examen (2 intentos × 10). La tarea resuelta del alumno no se usa.
- Nuevo tema `programacion-pruebas` en «Puesta en producción segura» (orden
  1): fundamentos y niveles de los lenguajes, modelos compilado, interpretado
  e intermedio, elementos de un programa, tipos de pruebas y pruebas
  unitarias, y seguridad de los lenguajes (sandbox, credenciales).
- Correcciones al material: «examen de la unidad» es una mala traducción de
  *unit testing* (prueba unitaria); CPython compila a bytecode (no es
  interpretado «puro»); el diseño de C (memoria manual) también explica sus
  vulnerabilidades; en el examen, Go y Golang aparecen como opciones
  distintas pero son el mismo lenguaje; en Android hoy se recomienda Kotlin;
  en el fragmento PHP de la tarea, `$host`/`$dbname` vienen de
  `pdoconfig.php` y las líneas con credenciales son la 5 y la 6.
- Ampliación propia (marcada): pruebas de mutación, `assertRaises`,
  lenguajes con seguridad de memoria y análisis estático de secretos.
- Laboratorio `pruebas-unitarias-fibonacci` (5 actividades, en Python porque
  la imagen no incluye PHP; el esquema es el mismo que con PHPUnit):
  clasificar los elementos de un programa por línea, implementar Fibonacci
  con control de errores, escribir pruebas con `unittest` que pasen con una
  implementación correcta y fallen con un mutante, matar 5 mutantes, y sacar
  la contraseña escrita en `conexion.py` a variables de entorno o a un
  fichero con permisos 600 (comprobado con un analizador estático y una
  conexión real simulada).
- Validación: `npm test` 44/44; lab e2e 5/5 en la pila aislada.

### PPS02 — Determinación del nivel de seguridad requerido por aplicaciones

- Documentos revisados (todos): contenidos (12 págs.), enunciado de la tarea
  (CVE-2023-39417, requisito ASVS 5.3.4 y pruebas de inyección con DVWA),
  modelo de examen (3 intentos, 26 preguntas, sin respuestas en las de
  opción múltiple: se deducen del material) y ASVS 4.0.3 (material
  complementario, en inglés y español), del que se han comprobado los
  niveles, el formato de los identificadores y los requisitos citados. La
  tarea resuelta del alumno no se usa.
- Nuevo tema `nivel-seguridad-aplicaciones` (orden 1 de PPS02; el previo
  `vulnerability-management` pasa a orden 2): fuentes abiertas, OWASP Top 10,
  ASVS (objetivos, usos, niveles), capítulos V1–V14 con un requisito real de
  cada uno y su nivel, y la inyección SQL de la tarea.
- Correcciones: el Top 10 no es anual; «logado» es registro (*logging*).
  Ampliación propia (marcada): límites de «muchos ojos» (Heartbleed, XZ
  Utils), Top 10 de 2025, ASVS 5.0 y detalle de CVE-2023-39417.
- Laboratorio `inyeccion-sql-directorio` (4 actividades; DVWA, PHP y MySQL no
  están en la imagen, así que se reproduce la práctica en una aplicación
  propia en Python y SQLite con niveles bajo e imposible, código visible y
  registro de peticiones): sonda con comillas y reconstrucción de la consulta,
  tautología comparada en los dos niveles, cuentas dadas de baja (aleatorias
  en cada reinicio) reveladas comentando el filtro, y corrección con consultas
  parametrizadas. La corrección se comprueba con búsquedas legítimas
  (incluido O'Connor), ocho ataques y un análisis estático que rechaza el
  escapado manual de comillas. La base de datos se abre en solo lectura.
- Pendiente de plataforma: la biblioteca de conceptos solo admite conceptos
  de la clase del 2026-12-10; añadir OWASP Top 10, ASVS y consulta
  parametrizada requiere ampliar su modelo de fuentes.
- Validación: `npm test` 44/44; lab e2e 5/5 en la pila aislada.

### Auditoría integral (fase 1, 2026-12-11)

Auditoría del repositorio, de CETI y del currículo oficial (RD 479/2020, 178 CE) en
`docs/auditoria/` (índice e informe ejecutivo en `docs/auditoria/README.md`). Resultados:

- 23/178 CE cubiertos;
- 22 unidades sin tema;
- ≈ 750 preguntas de examen pendientes;
- 41 laboratorios propuestos.

Verificación: `npm test` 44/44 y `scripts/test-e2e.sh` 109/109 y Playwright 75/75. Riesgo crítico detectado:
la instancia pública no tiene autenticación y el progreso es compartido.

### Siguiente bloque

Seguir el plan director `docs/auditoria/J-plan-director.md`:

1. Fase 0: commit y despliegue de PPS01-02.
2. Perfiles y progreso.
3. Procedencia de conceptos y preguntas originales en lo publicado.
4. Unidades PPS03-05 → NDC → AFI → IC → HE.

Redesplegar el homelab al cerrar cada bloque.

## Fase 2 — Desarrollo integral (encargo del 2026-12-11)

Encargo: ejecutar el plan director (`docs/auditoria/J-plan-director.md`) sin
rediseñar la interfaz ni reconstruir la aplicación. Orden seguido: fase 1 del
plan (B1 + B11), fase 2 (B5a + B10 + B2) y después unidades por asignatura.
Decisiones generales:

- **Sin commits ni despliegue** al homelab sin petición expresa del usuario
  (riesgo R2 sigue abierto: todo está en el árbol de trabajo).
- Pruebas solo en la pila aislada (`cyberforge-e2e`, puerto 18080).

### Bloque P1 — Perfiles, progreso por perfil y porcentajes honestos (B1, B11)

| Cambio | Archivos | Estado |
|:--|:--|:--|
| Perfiles con contraseña (scrypt N=16384, sal propia), sesión por cookie `cf_auth` HttpOnly/SameSite=Lax/Secure tras HTTPS; en disco solo el SHA-256 del token; 30 días; cambiar la contraseña cierra las demás sesiones | `server/services/accounts.js`, `server/routes/auth.js` | Implementado y probado (`accounts.test.js` 8/8) |
| Toda la API salvo `/api/auth/*` exige perfil; cada petición se ejecuta sobre el documento del perfil (AsyncLocalStorage): `DATA_DIR/profiles/<id>/progress.json` | `server/services/progress.js`, `server/server.js` | Implementado, probado y validado e2e (`11-isolation`: sin sesión 401; un perfil no ve ni borra el progreso de otro) |
| **Migración sin pérdida**: el `progress.json` anterior (perfil único) no se asigna a nadie automáticamente. Al arrancar se genera un código de un solo uso (`DATA_DIR/legacy-claim-code.txt` y registro del servicio); quien lo introduce al crear su perfil recibe ese progreso y el original se conserva renombrado (`progress.legacy-claimed-*.json`) | `accounts.js`, `LoginView.vue` | Implementado y probado (`accounts.test.js`) |
| Máquina de laboratorio por **perfil** (antes por navegador): resuelve P2 (dos navegadores del mismo alumno comparten máquina y progreso; dos alumnos nunca) | `routes/auth.js` (`labKeyFor`) | Validado (`11-isolation` 10/10) |
| Límites de peticiones: acceso/registro 20 por IP cada 10 min; API 600 por perfil y minuto; `TRUST_PROXY` para usar la IP real detrás del proxy del homelab | `server/utils/rateLimit.js`, `docker-compose.yml` | Implementado |
| `CYBERFORGE_REGISTRATION=open|closed` | `docker-compose.yml` | Implementado |
| Interfaz: pantalla de acceso (entrar / crear perfil / código de recuperación), guardia de rutas, menú de perfil con «Cerrar sesión» | `LoginView.vue`, `ProfileMenu.vue`, `useAuth.ts`, `router.ts`, `App.vue` | Validado con Playwright (`09-auth`, axe sin infracciones) |
| P3/P4: el porcentaje de la asignatura se mide sobre **todas** sus unidades (las «en preparación» cuentan 0); `publishedPercent` aparte; una asignatura con unidades pendientes nunca está «completada» | `summary.js` | Probado (`progress.test.js`) |
| Global ponderado por horas del RD 479/2020 (80/95/65/65/65/30 = 400 h) sobre los seis módulos | `summary.overall` | Probado |
| P6: ejercicio resuelto tras consultar la solución cuenta la mitad y se marca «con solución» | `summary.js`, `ProgressView.vue` | Probado |

Pendiente de este bloque: **P7** (teoría declarativa, se mantiene) y **P9**
(aviso de «contenido nuevo»).

**Acción necesaria del propietario al desplegar**: tras reconstruir la
instancia, leer el código con
`docker compose exec web cat /data/legacy-claim-code.txt` y usarlo al crear su
perfil para recuperar el progreso anterior. En el homelab, fijar
`CYBERFORGE_TRUST_PROXY=1` en el `.env` de la VM.

### Bloque P2 — Banco de preguntas, exámenes de unidad/asignatura y cobertura (B10, B2, B5a)

| Cambio | Archivos | Estado |
|:--|:--|:--|
| Evaluación por intentos generados en el servidor: muestra del banco (15 por defecto o `assessment.size`), preguntas y opciones barajadas, intento pendiente que se reanuda (no se puede «volver a tirar»), entrega solo con el id del intento vigente (409 si no) | `server/services/exams.js`, `server/routes/exams.js` | Probado (`exams.test.js` 8/8) y validado e2e (`01-progress`) |
| Corrección: siempre qué preguntas fallaste; respuesta correcta y explicación solo al aprobar o desde el 3.er intento; puntos débiles por tema y CE | `exams.js`, `EvaluationRunner.vue` | Validado con Playwright (`02-learning`) |
| Historial de intentos, mejor nota y **nota del primer intento** | `progress.recordEvaluation` | Validado |
| **Examen de unidad** (20 preguntas repartidas entre sus temas) y **prueba integradora de asignatura** (30), nota de corte 60 % | `ExamView.vue`, `SubjectView.vue` | Validado con Playwright |
| Currículo oficial en `content/curriculo.json` (copia de `docs/auditoria/curriculo-rd479.json`); `code` en cada `subject.json`; horas en la API | `content.js` | Probado (`content.test.js`: 6 módulos, 400 h, 178 CE) |
| Campo `ce` en temas, preguntas, ejercicios, laboratorios y actividades, validado contra el currículo. Etiquetados los 19 temas y 12 laboratorios existentes según `matriz-curricular.json` | `content/**`, `tests/content.test.js` | Probado |
| P10: progreso por RA/CE derivado (`GET /api/subjects/:id/coverage`) y panel «Resultados de aprendizaje y criterios de evaluación» en la asignatura, con enlaces a temas y laboratorios | `coverage.js`, `CoveragePanel.vue` | Probado (`progress.test.js`) |
| B5a: la biblioteca admite fuentes `ceti` (`<UNIDAD>#<apartado>`), `curriculo` (`<módulo>-<RA>`) y `cyberforge`; la lista de términos prohibidos se limita a las fichas de la clase | `library.json`, `concepts.test.js` | Probado |
| Ficha de concepto ampliada (opcional): cómo funciona, ejemplos y usos, ventajas, limitaciones, riesgos, herramientas y «dónde se practica» (laboratorios de sus temas) | `concepts.js`, `routes/concepts.js`, `ConceptView.vue` | Implementado |

Pruebas del bloque: `npm test` 67/67; e2e 01/03/06/11 32/32; Playwright
02-learning, 07-accessibility, 09-auth 23/23 (pila aislada, 2026-12-11).

### Bloque P3 — PPS03 Detección y corrección de vulnerabilidades web (B3/B8)

Material: `PPS03_…pdf` (17 p.), `Enunciado_PPS03_Tarea.pdf`, `Examen para
PPS03.pdf` y la hoja de PortSwigger (solo para los vectores de XSS).

| Cambio | Archivos | Estado |
|:--|:--|:--|
| Tema `vulnerabilidades-web` (unidad pps03, CE 5023-RA3-a…g): 7 secciones, ≈5600 palabras; «Sesiones» marcada como ampliación propia | `content/subjects/secure-deployment/topics/vulnerabilidades-web/` | Implementado y probado (`content.test.js`) |
| 20 ejercicios: 8 V/F de autoevaluación, relación, ordenación, respuesta corta, múltiple, lectura de código y 3 casos (tarea del libro de firmas, análisis de un registro de fuerza bruta, análisis de cabeceras) con solución razonada | `topic.json` | Probado |
| Banco de evaluación con las 30 preguntas del examen (15 por intento, corte 70 %); dos llevan CE de PPS01/PPS02 porque el examen las mezcla | `topic.json` | Probado |
| Laboratorio defensivo `xss-sesiones-libro-firmas`: libro de firmas real (Python + SQLite en 127.0.0.1:8080) con 8 actividades: XSS almacenado (alerta, redirección y robo de cookie, como la tarea), codificación de salida, validación en el servidor, cookie HttpOnly/SameSite, CSP sin `'unsafe-inline'` + cabeceras, contraseñas MD5 → scrypt con migración al iniciar sesión, control de acceso por rol y bloqueo temporal por fuerza bruta | `content/labs/xss-sesiones-libro-firmas/` | **Validado** e2e en la pila aislada (`10-labs` 5/5: estado inicial en rojo, 14 errores típicos rechazados con su mensaje, solución por API y tecleada en la terminal al 100 %, reinicio) |
| Las comprobaciones hablan con la aplicación en marcha (cabecera `X-CF-Check` para no ensuciar el registro), meten cargas directamente en la base de datos (datos heredados) y analizan el HTML como lo haría un navegador (scripts, `on*`, `javascript:`, `srcdoc`, meta refresh); limpian lo que crean | `runtime/checks/verificar.py` | Validado |
| 14 fichas de concepto (las primeras con fuente `ceti`): OWASP Top 10, XSS almacenado, codificación de salida, validación de entrada, CSP, HSTS, clickjacking, CAPTCHA, fuerza bruta, KDF, sal, OAuth 2.0/OIDC, atributos de la cookie de sesión, CSRF | `content/concepts/desarrollo-seguro.json` | Probado (`concepts.test.js`) |

Correcciones al material (documentadas como fuente `correccion` del tema):
OAuth autoriza, no autentica (OIDC); las contraseñas se guardan con una KDF
lenta con sal, no con SHA/MD5 ni con cifrado asimétrico; el «modo
aprendizaje» de un WAF no sustituye a revisar sus reglas. Decisión: no hay
navegador en el laboratorio, así que el XSS se verifica analizando el HTML
(declarado en `environment.notAvailable`); scrypt con N=2^14 por la memoria
del contenedor (la teoría recomienda 2^17 en producción).

Fallo encontrado al validar: el servidor del laboratorio enviaba los ficheros
estáticos sin las cabeceras de seguridad; corregido (todas las respuestas
pasan por `cabeceras_seguridad`, y `/codigo` y `/static/` siguen
funcionando aunque `libro.py` tenga un error de sintaxis).

Pruebas: `npm test` 67/67; `CYBERFORGE_LABS=xss-sesiones-libro-firmas
scripts/test-e2e.sh tests/e2e/10-labs.test.js` 5/5 (2026-12-11).

### Bloque P4 — PPS04 Seguridad en aplicaciones para dispositivos móviles

Material: `PPS04_…pdf` (11 p., ≈2000 palabras), `Enunciado_PPS04_Tarea.pdf`
y `Examen para PPS04.pdf` (sin respuestas: se deducen del material).

| Cambio | Archivos | Estado |
|:--|:--|:--|
| Tema `seguridad-apps-moviles` (unidad pps04, CE 5023-RA4-a…e): sandbox y permisos de Android e iOS, firma (APK, esquemas v1–v4, iOS), almacenamiento (FBE, Data Protection, Keystore/Keychain, fugas típicas), compras integradas validadas en el servidor, binarios/tráfico/anti-ingeniería inversa (MASTG) y CASB/MDM/BYOD; 7 secciones | `content/subjects/secure-deployment/topics/seguridad-apps-moviles/` | Implementado y probado |
| 22 ejercicios: 8 V/F de autoevaluación, caso de la tarea (root/jailbreak, ProGuard/SwiftShield, JDWP/ptrace, Frida, CASB frente a MDM, baja en BYOD), relaciones, ordenación, respuesta corta, múltiple y un caso de análisis de captura | `topic.json` | Probado |
| Banco con las 32 preguntas del examen (15 por intento, corte 70 %) | `topic.json` | Probado |
| Laboratorio `app-movil-gastos` (6 actividades, una por CE práctico): manifiesto con mínimo privilegio (permisos, debuggable, allowBackup, HTTP, AdminActivity exportada); 3 secretos en el APK (strings.xml, classes.dex, assets); APK de tienda no oficial con un fichero cambiado y refirmado (resúmenes SHA-256 y huella del certificado en META-INF/CERT.RSA); contraseña e IBAN en la copia de datos del móvil; captura con tcpdump de la app sincronizando (HTTP 8081 legible, HTTPS 8443 no); validación de compras en el servidor (firma, paquete, producto, estado, usuario y reutilización: 8 fraudes) | `content/labs/app-movil-gastos/` | **Validado** e2e (`10-labs` 5/5) |
| Valores aleatorios en cada reinicio (claves, token, contraseñas, IBAN, certificados, fichero modificado); las comprobaciones los sacan de los propios artefactos, sin fichero de respuestas | `runtime/files/crear_escenario.py`, `checks/verificar.py` | Validado |
| 16 fichas en una categoría nueva «Seguridad móvil» (icono `smartphone` añadido a `web/src/lib/icons.ts`); la prueba de categorías admite categorías nuevas detrás de las quince iniciales | `content/concepts/seguridad-movil.json`, `tests/concepts.test.js` | Probado |

Decisiones: sin Android ni emulador en el contenedor (256 MB), se trabaja
con los artefactos que producen las herramientas de MASTG: APK ZIP real con
firma v1 generada con openssl, manifiesto y recursos ya decodificados
(apktool), `classes.dex` de prácticas con las cadenas del código, y un
cliente que hace las mismas peticiones que la app. Declarado en
`environment.notAvailable`. Los recibos de la tienda se firman con HMAC; la
teoría y `compras.py` explican que en producción se verifica la JWS de Apple
o se consulta la API de Google Play.

Correcciones al material (fuente `correccion`): permisos peligrosos en tiempo
de ejecución desde Android 6; cifrado del dispositivo simétrico; un MD5 no
valida un recibo; el CASB no es solo un agente. El apartado «Fuga en los
ejecutables» del índice de la tarea, sin texto en la unidad, se desarrolla
como ampliación.

Pruebas: `npm test` 67/67, typecheck y lint limpios; `10-labs` del
laboratorio 5/5 en la pila aislada (2026-12-11). La primera ejecución falló
por un mensaje esperado mal escrito en la especificación (la comprobación
señalaba primero `debuggable`); corregida la especificación.

### Bloque P5 — PPS05 Implantación de sistemas seguros de desplegado de software

Material: `PPS05_…pdf` (12 p.), `Enunciado_PPS05_Tarea.pdf` («Usando Docker»)
y `Examen para PPS05.pdf` (3 intentos de 10, 10 y 12 preguntas, sin respuestas).

| Cambio | Archivos | Estado |
|:--|:--|:--|
| Tema `despliegue-seguro-devops` (unidad pps05, CE 5023-RA5-a…g): DevOps y DevSecOps; Git (estados, ramas, roles, hooks, secretos); integración continua, construcción, entrega/despliegue continuo, estrategias, gestión de la configuración; contenedores, Docker, Dockerfile, compose y su seguridad; Kubernetes, reacción a fallos, ingeniería del caos y recuperación ante desastres; ágil, Scrum y PDCA; 7 secciones | `content/subjects/secure-deployment/topics/despliegue-seguro-devops/` | Implementado y probado |
| 20 ejercicios: 4 V/F de la autoevaluación, caso de la tarea Docker (órdenes, Dockerfile, opciones de `docker run`, `docker build`, compose, mejoras de seguridad), estados de Git, hooks, respuesta a un secreto publicado, CI/CD, estrategias, Kubernetes, Ansible, caos, recuperación, Scrum, PDCA y un caso de revisión de pipeline | `topic.json` | Probado |
| Banco con las 32 preguntas del examen (15 por intento, corte 70 %) | `topic.json` | Probado |
| Laboratorio `pipeline-despliegue` (6 actividades): repositorio Git con roles (becario solo lee, desarrolladores en ramas, solo integradores en main; hook root no modificable); CI con post-receive que prueba cada commit en limpio y no despliega ramas; pre-receive que rechaza claves de AWS, privadas y contraseñas en todo el historial nuevo sin falsos positivos; despliegue continuo a `/srv/app/releases` con versión anterior conservada; vigilante que reinicia el servicio y vuelta atrás automática si `/salud` falla; copia `git bundle` al día y procedimiento de recuperación | `content/labs/pipeline-despliegue/` | Validado (e2e `10-labs` 5/5) |
| 16 fichas en la categoría nueva «DevOps y despliegue» (icono `git` → `GitBranch`); la ficha existente `contenedores` es de la clase y no se enlaza a PPS05 (las nuevas apuntan a ella) | `content/concepts/devops-despliegue.json`, `web/src/lib/icons.ts` | Probado |
| `git` y `python3-yaml` en la imagen de laboratorio (RA5-b exige implantar control de versiones) | `lab-env/Dockerfile` | Probado |

Decisiones: sin Docker ni Kubernetes dentro del laboratorio (no se puede dar
el socket de Docker a un contenedor sin darle el anfitrión, y no cabe un
clúster en 256 MB). El pipeline se construye con Git, hooks y un agente de
despliegue, que es lo que hacen por dentro GitLab CI o Jenkins; Docker y
Kubernetes se trabajan en el tema y en el caso de la tarea. Declarado en
`environment.notAvailable`. Las comprobaciones envían commits reales como
ana/luis/becario y al terminar restauran el estado exacto (ref de main con
`update-ref`, enlace `actual`, versiones de prueba borradas) sin commits de
reversión: un commit de reversión lanzaba otro despliegue que se cruzaba con
la comprobación siguiente durante la evaluación final.

Correcciones al material (fuente `correccion`): DevOps es cultura y prácticas
además de metodología; el repositorio es la fuente de la CI, no su «imagen
visible»; el Manifiesto Ágil tiene 12 principios; un sprint dura como máximo
un mes; en la tarea `--link` está obsoleto y el volumen aparece con dos rutas.
Los apartados 3, 6 y 7 del índice de la tarea (sin texto en la unidad) se
desarrollan como ampliación.

Aviso: las etiquetas `cyberforge-lab:latest`/`cyberforge-web:latest` son
compartidas por la pila e2e y la instancia normal; reconstruir la pila e2e
cambia la imagen que usarán los laboratorios nuevos de la instancia normal
(cambio solo aditivo: `git` y `python3-yaml`).

Pruebas: `npm test` 71/71, typecheck y lint limpios; las 6 comprobaciones en
rojo en el estado inicial y en verde con la solución de referencia en un
contenedor desechable sin red. Primera ejecución de `10-labs`: el recuento
del agente con `pgrep -f` se contaba a sí mismo (corregido) y la evaluación
final fallaba por los commits de reversión (corregido como se describe).
Tercera ejecución, dentro de la batería completa del 2026-12-12: `10-labs`
5/5 para `pipeline-despliegue`.

### Bloque P6 — NDC01–NDC05 Normativa de ciberseguridad (5026)

La asignatura no tenía temas. Se crean cinco, uno por unidad, con la
autoevaluación del PDF, la tarea como caso, los tres intentos del examen en el
banco (respuestas deducidas del material y corregidas cuando el material
yerra) y casos propios. No se usan las tareas resueltas `garcia_muelas_*`.

| Tema | Unidad / CE | Secciones | Ejercicios | Banco | Estado |
|:--|:--|:--|:--|:--|:--|
| `fundamentos-cumplimiento` | ndc01, RA1 a–e | cumplimiento, buen gobierno, ética, responsable, terceros | 22 | 20 | Probado |
| `sistemas-gestion-cumplimiento` | ndc02, RA2 a–d | SGC, entorno regulatorio, riesgos, documentación | 18 | 26 | Probado |
| `compliance-penal-antisoborno` | ndc03, RA3 a–d | responsabilidad penal, riesgos penales, UNE 19601, antisoborno | 15 | 30 | Probado |
| `proteccion-datos` | ndc04, RA4 a–g | fundamentos, RGPD, privacidad desde el diseño, EIPD, DPD | 17 | 30 | Probado |
| `normativa-ciberseguridad` | ndc05, RA5 a–e | marcos internacionales, ISO 27001, ISO 22301, ENS, NIS/NIS2/PIC, vigilancia normativa | 24 | 30 | Probado |

Biblioteca: categoría nueva «Cumplimiento normativo»
(`content/concepts/cumplimiento-normativo.json`, icono `scale`) con 47 fichas
(27 de NDC01–04 y 20 de NDC05: COSO, SOC 2, CIS Controls, NIST CSF, SGSI,
ISO 27002, declaración de aplicabilidad, métrica, SGCN, BIA, MTPD, MBCO,
categorización ENS, NIS2, OSE, CSIRT, infraestructura crítica, CNPIC, DORA y
vigilancia normativa). Las fichas de clase (`ens`, `rgpd`, `incibe-cert`,
`ccn-cert`, `rto`, `rpo`…) no se enlazan a temas de CETI; las nuevas las
citan en `related`.

NDC05 cubre el RA5 con una sección propia de vigilancia normativa (plan de
revisiones, fuentes, análisis de aplicabilidad, inventario de obligaciones y
controles) y el caso `caso-plan-revisiones` (paso de NIS a NIS2 en ACME). El
BIA de la tarea se resuelve (MTPD = 3 h; RTO 1–2 h; RPO ≈ 0) y se corrige con
ejercicios `input` numéricos.

Correcciones al material (fuentes `correccion` de cada tema):
- NDC01: Ley 2/2023 de protección del informante; UNE frente a AENOR; nombre
  del RGPD; Ley 31/2014 de reforma de la LSC; LO 5/2010.
- NDC02: los decretos-ley tienen fuerza de ley; el RGPD es un reglamento de la
  UE; la Constitución es la norma suprema; el TC y el Tribunal de Cuentas no
  forman parte del poder judicial; «ISO», no «OSI».
- NDC03: la lista de delitos mezcla el art. 31 bis y el 129; no existe la
  «ISO 19601»; un modelo eficaz puede eximir, no solo atenuar.
- NDC04: el consentimiento es una base del art. 6, no un principio (la
  pregunta del examen conserva la respuesta esperada y lo explica);
  transferencias sin autorización; Data Privacy Framework (2023); las franjas
  de 40.000/300.000 € son de la LOPD de 1999; autoridades autonómicas; el
  encargado notifica al responsable.
- NDC05: «Treadway»; ISO 27001:2022 publicada y transición acabada en octubre
  de 2025; el control 8.11 es enmascaramiento, no cifrado; NIST CSF 2.0 con
  Gobernar; NIS derogada por NIS2 y EU-CyCLONe procede de la NIS2;
  secretarías de Estado renombradas; INCIBE es CSIRT, no autoridad; Directiva
  CER sustituye a la 2008/114; VANESA no es herramienta del ENS. El estado de
  la transposición española de la NIS2 se presenta como dato que hay que
  comprobar en el BOE (es, además, un ejercicio de vigilancia normativa).

Otros cambios: `tests/e2e/06-concepts.test.js` deja de fijar 15 categorías y
cuenta los ficheros de `content/concepts` (había quedado desfasado al añadir
categorías).

Pruebas: `npm test` 95/95 tras cada tema; `tests/concepts.test.js` 11/11 tras
cada lote de fichas. Sin laboratorio: la unidad es normativa y documental; la
práctica se hace con casos (tarea, plan de revisiones, brechas, mapa de
riesgos).

### Bloque P7 — AFI01–AFI05 Análisis forense informático (5024)

La asignatura no tenía temas. Cada unidad recibe tema (autoevaluación, tarea
como caso, intentos del examen en el banco con respuestas deducidas del
material, ejercicios y casos propios) y un laboratorio forense nuevo con
evidencias generadas de forma determinista (imágenes, bases SQLite y registros
creados por `setup.sh`, sin datos reales). No se usan las tareas resueltas
`garcia_muelas_*`.

| Tema | Unidad / CE | Secciones | Ejercicios | Banco | Laboratorio | Estado |
|:--|:--|:--|:--|:--|:--|:--|
| `introduccion-forense` | afi01, RA1 a–g | forense, metodología, adquisición y custodia, herramientas, informe | 17 | 20 | `evidencias-servidor-banca` | Lab validado |
| `forense-movil` | afi02, RA2 a–d | el móvil como evidencia, preservación, extracción, artefactos | 15 | 20 | `extraccion-movil-ios` | Lab validado |
| `forense-cloud` | afi03, RA3 a–f | modelos de nube, retos, estrategia y fases, herramientas y contrato | 16 | 30 | `registros-nube-aws` | Lab validado |
| `forense-iot` | afi04, RA4 a–i | el IoT como fuente, identificación y preservación, adquisición y firmware, línea temporal y custodia, informe | 17 | 30 | `firmware-camara-ip` | Lab validado |
| `informe-forense-pericial` | afi05, RA5 a–f | objetivo y alcance, esquema, normas, ley y TLP, conclusiones y resumen ejecutivo | 15 | 30 | `informe-pericial-fuga` | Lab validado |

Laboratorios:
- `evidencias-servidor-banca` (AFI01): servidor comprometido con un proceso
  vivo disfrazado (`[kworkerd/0:1]`, binario borrado, escucha en 31337).
  Recoger lo volátil (procesos, red, binario desde `/proc`), copia forense de
  una imagen ext4 con doble hash y sin escritura, cadena de custodia,
  recuperar `instalar.sh` borrado con The Sleuth Kit, línea temporal con
  `mactime` en UTC e informe con resumen ejecutivo, detalle y cronología.
- `extraccion-movil-ios` (AFI02): copia lógica de un iPhone (Info.plist,
  sms.db, CallHistory, AddressBook, TCC.db). Integridad, identificación del
  dispositivo, mensajes de la fuga con hora convertida de Mac Absolute Time,
  mensaje borrado recuperado del espacio libre de SQLite y app con permisos
  sospechosos.
- `registros-nube-aws` (AFI03): registros CloudTrail en gzip con digest.
  Detectar el fichero manipulado comparando hashes, acceso sin MFA tras
  fuerza bruta, persistencia (usuario, política de administrador, clave),
  exfiltración de nóminas (`GetObject`, con impacto RGPD) y `StopLogging`.
- `firmware-camara-ip` (AFI04): análisis estático del firmware de una cámara
  IP ficticia construido como los reales (cabecera uImage MIPS/Linux, núcleo
  gzip, SquashFS en 0x100000): preservación con hashes, estructura con
  `file`/`binwalk`, extracción (`binwalk -e` o `dd` + `unsquashfs`), cuentas
  con MD5-crypt y contraseña de fábrica, servicios del arranque (telnet con
  shell sin contraseña, RTSP sin autenticación) y clave de la nube en claro;
  firmware cifrado de una bombilla detectado por su entropía; registro de la
  SD con horas de 1970 tras un corte, corregidas con la sincronización NTP.
  Requiere `binwalk` y `squashfs-tools`, añadidos a `lab-env/Dockerfile`
  (repositorios oficiales de Debian 12; son las herramientas que pide la
  tarea de la unidad).
- `informe-pericial-fuga` (AFI05): documentar un caso ya analizado.
  - Inventario con los SHA-256 reales y detección de que EV-03 no coincide
    con el acta de recepción.
  - Cronología normalizada a UTC desde fuentes en hora de Madrid, con
    `Date:` +0100 y tiempos ext4.
  - Clasificación de ocho afirmaciones en hecho, hipótesis o falso, con su
    evidencia.
  - Informe Markdown con:
    - TLP 2.0 (rechaza WHITE, GREEN y CLEAR);
    - los siete apartados en orden;
    - resumen ejecutivo de 30–200 palabras sin hashes, IP ni nombres de
      herramientas;
    - limitaciones con EV-03;
    - conclusiones que citan EV-01 y EV-02 y señalan hipótesis;
    - lenguaje impersonal.
  - La comprobación se limita a lo objetivo. La calidad de la redacción no
    se puntúa automáticamente (no hay método fiable): la conclusión da una
    rúbrica de autoevaluación y el laboratorio lo dice en el escenario y en
    el entorno.

Estado: los tres se han ejecutado con sus especificaciones
(`tests/e2e/labs/*.json`) en un contenedor desechable de la imagen
`cyberforge-lab` (sin red, 256 MB, 0,5 CPU): estado inicial, todos los
errores típicos rechazados y solución aceptada (0 problemas), y después
**validado** en la pila e2e aislada con
`CYBERFORGE_LABS=evidencias-servidor-banca,extraccion-movil-ios,registros-nube-aws
scripts/test-e2e.sh tests/e2e/10-labs.test.js`: 15/15 (5/5 por laboratorio:
estado inicial, errores típicos, solución por API, solución tecleada en la
terminal interactiva y reinicio) — 2026-12-12. `firmware-camara-ip` e
`informe-pericial-fuga`, igual, con la imagen reconstruida: 5/5 cada uno.

Biblioteca: categoría nueva «Análisis forense» (`analisis-forense.json`,
icono `fingerprint`, añadido a `web/src/lib/icons.ts`) con 45 fichas (12 de
AFI01, 7 de AFI02, 10 de AFI03, 10 de AFI04 y 6 de AFI05; `informe-forense`
enlaza también con AFI05).

Correcciones al material (fuentes `correccion`):
- AFI02: RAM es Random Access Memory; JTAG; chip-off es extracción física; el
  desbloqueo del iPhone de San Bernardino se atribuyó en 2021 a Azimuth
  Security; grafías Cellebrite e iSesamo.
- AFI03: el RGPD se aprobó en 2016 y se aplica desde 2018 (la pregunta del
  examen conserva la respuesta esperada y lo explica); las preguntas sobre CSP
  y HSTS no están en el material y se explican en la propia pregunta; NIS
  sustituida por NIS2.
- AFI04: la explicación de la primera pregunta de la autoevaluación estaba
  copiada de la unidad de nube; la pregunta del examen «la propiedad del dato
  en IoT depende del estado» es ambigua y no se incluye; las preguntas de
  nube repetidas en el examen se dejan en el tema de AFI03; en «la amplia
  gama de dispositivos provoca…» la opción esperada se reformula («que sea
  difícil tener un enfoque estandarizado»), como dice el material.
- AFI05: TLP vigente es la 2.0 (WHITE → CLEAR, nuevo AMBER+STRICT); la cita de
  peritos titulares y no titulares es del art. 457 LECrim; el resumen
  ejecutivo se escribe al final y se coloca al principio (el material dice
  ambas cosas sin distinguirlas); la pregunta de examen sobre «completo» se
  reformula añadiendo «siempre que explique por qué», como dice el material.
  El informe publicado de la tarea (`DOC.CUATRO…`) se cita como fuente
  complementaria sin reproducir sus datos personales; la solución del tutor
  se usa para la solución del caso `tarea-revision`.

Otros cambios: `tests/progress.test.js` construye una asignatura sintética sin
temas cuando ya no queda ninguna real (la prueba dependía de que existiera
una).

Pruebas: `npm test` 94/94 y `tests/concepts.test.js` 11/11 tras cada tema.

### Bloque P8 — IC01–IC07 Incidentes de ciberseguridad (5021)

Las unidades IC01 e IC05 tenían temas de la clase; el resto, nada. IC01 e IC05 reciben un segundo tema de CETI (`order` 2) sin tocar el de la clase. Se crean
temas desde CETI con el mismo patrón (autoevaluación, tarea como caso,
intentos del examen en el banco, ejercicios y casos propios) y un
laboratorio por unidad cuando hay un método fiable de comprobarlo. No se
usan las tareas resueltas `garcia_muelas_*`.

| Tema | Unidad / CE | Secciones | Ejercicios | Banco | Laboratorio | Estado |
|:--|:--|:--|:--|:--|:--|:--|
| `auditoria-incidentes` | ic02, RA2 a–e | taxonomía, detección, seguridad física, OSINT, valoración y riesgo | 13 | 28 | `triage-incidentes-osint` | Lab validado |
| `investigacion-incidentes` | ic03, RA3 a–e | gestión, recopilación (RFC 3227), almacenamiento y custodia, análisis e investigación, intercambio y contención | 19 | 28 | `investigacion-puerta-trasera` | Lab validado |
| `implantacion-medidas` | ic04, RA4 a–f | procedimientos, ciberresiliencia (IMC), escalado, recuperación, documentación y cuarentena | 17 | 29 | `recuperacion-ransomware` | Lab validado |
| `ids-snort` | ic06, RA2 b, e | SOC, IDS e IPS, Snort, reglas, cortafuegos de la sonda | 12 | 28 | `reglas-ids-dmz` | Lab validado |
| `siem-elk` | ic07, RA2 b, e | SIEM y ELK, instalación (6.5 y 8.x), pipelines y Grok, Kibana y correlación | 12 | 28 | `siem-correlacion-sondas` | Lab validado |
| `notificacion-incidentes` (order 2) | ic05, RA5 a–e | criterios (peligrosidad e impacto), CSIRT (apertura, Tabla 6, plazos, cierre), notificación interna, ventanilla única, afectados y medios | 16 | 30 | `notificacion-ciberincidente` | Lab validado |
| `planes-prevencion` (order 2) | ic01, RA1 a–e | principios y decálogo del CCN, puesto de trabajo, plan de formación, materiales y auditorías internas | 21 | 28 | `auditoria-decalogo` | Lab validado |

Laboratorios:
- `triage-incidentes-osint` (IC02):
  - diez eventos para clasificar con la taxonomía de referencia (clasificación
    y tipo);
  - escaneo con Nikto en el registro web como precursor;
  - OSINT de metadatos de PDF y DOCX publicados: nombres, usuario y servidor
    internos y software sin soporte;
  - cálculo de riesgo MAGERIT cuantitativo con riesgo residual.

  Requiere `unzip` y `libarchive-zip-perl`, que exiftool necesita para leer
  los metadatos de un DOCX; se añaden a `lab-env/Dockerfile`. La tarea CETI
  (PILAR, solo Windows) se trabaja como caso, no como laboratorio.
- `investigacion-puerta-trasera` (IC03): adaptación a Linux de la tarea del
  equipo Work-PC (la OVA de Windows y la E01 no están en CETI). Seis
  actividades:
  - recogida de lo volátil antes de tocar nada;
  - verificación de hashes (el del pen coincide y el de la tarea oficial, no);
  - persistencia: unidad systemd, cron @reboot y regla del cortafuegos;
  - pen con el docx sustraído renombrado como JPG (firma PK);
  - IoC útiles: rechaza el hash de la copia de python3 por falso positivo;
  - contención sin destruir: cuarentena no ejecutable de la muestra, proceso
    detenido, puerto cerrado y persistencia deshabilitada.

  La puerta trasera es un servicio Python en el puerto 6666 dentro del
  contenedor sin red: no se expone nada.
- `recuperacion-ransomware` (IC04, propio): la tarea CETI es un plan escrito
  y se trabaja como caso; el laboratorio aplica las medidas de la unidad
  tras un ransomware en un servidor de ficheros:
  - causa raíz en `auth.log`: fuerza bruta por SSH y robo por SFTP;
  - erradicación que no rompe lo legítimo: clave buena y copia diaria;
  - restauración de la última copia limpia: las dos más recientes
    contienen la muestra dormida;
  - script de vigilancia de la cuarentena, probado dejando la muestra con
    otro nombre;
  - escalado según la tabla de peligrosidad de la Guía nacional y la AEPD;
  - lecciones con el coste calculado.

  La «muestra» es un script inerte y el cifrado lo simula el setup (XOR).
- `reglas-ids-dmz` (IC06): las reglas de la tarea se escriben con sintaxis
  de Snort y las valida el motor real, sin reimplementar nada:
  - **Suricata 7** sobre capturas que genera `pcapgen.py`: tramas completas,
    con su saludo TCP y HTTP, para que el motor reconstruya los flujos;
  - se prueba con la captura de pruebas y con una **variante oculta** de
    otras IP externas, así que una regla con las IP de la prueba no pasa;
  - cada regla debe saltar exactamente con los paquetes esperados
    (`pcap_cnt`). La de phpMyAdmin se compara por flujo, porque Suricata
    avisa al completar la petición;
  - la última actividad analiza la captura de un incidente con las propias
    reglas.

  **Cambio en la imagen de laboratorio**:
  - `lab-env/Dockerfile` instala `suricata` desde `bookworm-backports`, en
    una capa aparte;
  - Snort no está en Debian 12 y Suricata solo está en backports
    (repositorio oficial);
  - la imagen pasa de 531 MB a 578 MB.

  El multimáquina de la tarea (sonda con dos interfaces, NAT, SOC) queda
  como caso.
- `auditoria-decalogo` (IC01, propio): la tarea CETI es teórica (diagrama
  e inventario de una pyme) y se trabaja como caso. El laboratorio audita un
  puesto de administración frente a una política que traduce el decálogo
  del CCN en seis controles verificables (C1–C6):
  - en cada reinicio fallan cuatro: C3 y C6 siempre, uno al azar de
    {C1, C2} y otro de {C4, C5}, para que cada actividad empiece en rojo.
    La forma en que fallan C1 (sin cadena o con política `accept`) y C6
    (cron desactivado u origen inexistente) también varía;
  - el informe se compara con el estado inicial del intento;
  - las correcciones se verifican en el sistema: política `drop` de
    nftables, servicios en escucha y `@reboot`, descifrado de prueba con la
    clave privada de auditoría (cifrado asimétrico con GnuPG y `shred`),
    `/etc/shadow`, `chage` y `pwquality`, permisos y SUID, y una ejecución
    real de la copia cuyo contenido se revisa;
  - newsletter externa con la estructura de la unidad, sin IP, equipos,
    cuentas ni rutas internas.

  Sin cambios en la imagen (gpg, nft, chage y shred ya estaban).
- `notificacion-ciberincidente` (IC05, propio): la tarea CETI usa
  LetsDefend (plataforma externa con registro) y se trabaja como caso. El
  laboratorio notifica un incidente de un organismo público ficticio sujeto
  al ENS: phishing, cuenta de administración, robo de expedientes y cifrado.
  - El impacto **cambia en cada reinicio** y se calcula con datos:
    porcentaje de equipos cifrados (EDR frente a inventario), horas de
    interrupción (monitor cada 5 min) y jornadas-persona (partes de horas).
    Con ello cambian el nivel de notificación, los plazos de la Tabla 7 y
    el cierre de la Tabla 9.
  - Entregas comprobadas:
    - valoración;
    - destinatarios: CCN-CERT como ventanilla única, AEPD, Responsable de
      Seguridad y DPD, comunicación a los afectados;
    - plazos con el identificador del CSIRT intacto en el asunto;
    - formulario JSON de la Tabla 6, coherente con los registros;
    - comunicado del art. 34 del RGPD sin equipos, IP ni cuentas.

  Sin cambios en la imagen (jq y python3 ya estaban).
- `siem-correlacion-sondas` (IC07). El stack ELK no cabe en el contenedor
  de laboratorio: Elasticsearch solo necesita más de los 256 MB. Se trabaja
  con herramientas reales lo que la tarea pide del SIEM:
  - **Grok**: `runtime/grok.py` expande `%{PATRÓN:campo}` con las
    definiciones de logstash-patterns-core y lo evalúa `jq` con Oniguruma,
    el motor de Logstash (Joni). Simplificación documentada: IP equivale a
    IPV4. El patrón se prueba con líneas ocultas de otras sondas;
  - índice NDJSON con `@timestamp` (filtro `date`);
  - contadores e histograma del tablero;
  - correlación multipunto: ráfaga SSH en 5 minutos seguida de un acceso a
    phpMyAdmin.

  La instalación de ELK (Elasticsearch, Kibana, Filebeat, Logstash) queda
  como caso, con la guía 8.x de la unidad.

Biblioteca: 10 fichas nuevas en «Gestión de incidentes» (taxonomía,
precursor, OSINT, Shodan, metadatos, MAGERIT, PILAR, Guía Nacional,
peligrosidad e impacto, vector de infección).
IC03: 10 fichas más (RFC 3227, Diógenes del dato, NDA, fuego amigo, kit de
análisis, IoA, correlación, cuarentena de muestras, MISP —propia— y
persistencia). `orden-volatilidad` pierde el alias «RFC 3227», que ahora es
su propia ficha. Las fichas de la clase (SOC, IoC, equipos, contención,
triaje, custodia) no enlazan el tema, porque su alcance está acotado a la
clase.
IC04: 8 fichas (ciberresiliencia, modelo IMC, playbook, estrategia de
contención, niveles de operación, cuarentena tras un incidente, filosofía
lean, Kali Linux).
IC06: 7 fichas en «Operaciones SOC»:
- de CETI: Snort, regla de detección, principios pragmáticos y syslog;
- propias: Suricata, iptables y NAT.
IC07: 7 fichas más en «Operaciones SOC»:
- de CETI: stack ELK, Elasticsearch, Logstash, Kibana, Grok y NoSQL;
- propia: Filebeat.

IC01: 20 fichas más en «Gestión de incidentes» (cibernética, decálogo del
CCN, cultura de la ciberseguridad, borrado seguro, estructura en trípode,
protección del puesto, mesas limpias, inventario de activos, Medusa, Hydra,
John the Ripper, Crunch, plan de concienciación, paquete de bienvenida,
boletín y newsletter, kit del INCIBE, auditoría interna de cumplimiento,
nivel AS IS/TO BE, modelo de madurez y kaizen). Enlazan el tema las fichas
no de clase `principios-pragmaticos`, `byod`, `sgsi`, `ciclo-deming` y
`modelo-imc`; las de clase (RAT, DMZ, MFA, criptografía asimétrica,
ingeniería social…) no.

IC05: 8 fichas más (ventanilla única, ESP-DEF-CERT, ventana temporal de
reporte, estados y cierre, información a notificar, notificación interna;
propias: comunicación a los afectados y comunicación de crisis). Enlazan el
tema `guia-nacional-ciberincidentes`, `peligrosidad-impacto`, `csirt`,
`cnpic`, `dpd`, `directiva-nis2` y `taxonomia-incidentes`.

**Corrección de la peligrosidad del ransomware (2026-12-12).** Se revisó la
Guía nacional (Tablas 3 y 4) al preparar IC05:
- «sabotaje» e «interrupciones» (muy alto) son físicos o por causas ajenas;
- el ransomware figura expresamente como «modificación no autorizada de
  información» (alto), y el equipo, como «sistema infectado» (alto).

El laboratorio `recuperacion-ransomware` (IC04) esperaba «muy alto» y su
teoría lo justificaba como «sistema infectado», que es alto. Se cambia a
**alto** en la comprobación, la pista, la conclusión, la teoría de IC04
(sección de escalado), el ejercicio de emparejar niveles y la pregunta
`cf-ransom`, y se vuelve a validar. En IC02 se quita «ciberterrorismo» de
los ejemplos de nivel crítico: en la Tabla 4 solo la APT lo es.

**Corrección de atribución (2026-12-12).** El origen `caso` se muestra como
«Caso práctico de los contenidos de la unidad (CETI)». Siete casos escritos
para CyberForge lo llevaban por error y pasan a `cyberforge`:
`caso-triaje` (IC02), `caso-volatil` (IC03), `caso-prisa` (IC04),
`caso-ruido` (IC06), `caso-silencio` (IC07), `caso-hogar` (AFI04) y
`caso-dictamen` (AFI05). Se comprobó buscando sus términos en el texto de
todos los PDF de CETI. Los de BRS (Mario, Ricardo, Alejandro, PXE, robots
FTP…) y el de AFI03 (ransomware que entra por la nube) sí proceden del
material y conservan `caso`. En IC01, los ejercicios con retroalimentación
de la unidad (controles básicos de procesos, concretar el plan, estructura
del boletín, servicios especializados) usan `caso`; la tarea, `tarea`.

Correcciones (fuentes `correccion`):
- IC01: el examen no trae respuestas. Medusa como herramienta contra bases
  de datos y la ingeniería social como «espionaje de cualquier tipo» se toman
  del material complementario. En la «característica principal» del
  respaldo se toma «que no respalde también el malware» (principio 8). La
  triada CIA no está en el material: se responde con la definición clásica.
- IC05: el resumen de peligrosidad del material difiere de la Tabla 4 de
  la Guía en el contenido sexual o violento (muy alto) y la DoS (alto), y
  agrupa «intrusión» y «fraude» sin distinguir tipos. Las preguntas de
  examen se responden con la Guía y se explica la diferencia. Se excluye la
  de «intrusión o intento de intrusión», que es medio o alto según el tipo.
- IC02: el material sigue la ISO/IEC 27001:2013; en la de 2022, la seguridad
  física son los 14 controles del tema 7. Se citan sustitutos de las
  herramientas OSINT abandonadas. Se excluye la pregunta de examen sobre
  quién publica la Guía Nacional: ninguna opción es correcta, porque la
  aprueba el Consejo Nacional de Ciberseguridad.
- IC03: la RFC 3227 (2002) se complementa hoy con la ISO/IEC 27037 y la
  UNE 71506. El material sitúa al equipo morado «durante» el incidente; se
  respeta en la clave del examen y se matiza en la teoría.
- IC04: la pregunta de examen sobre el nivel «repetible» no está en el
  material; se responde con el L2 de la metodología IMC (complementario de
  la unidad). En la de la distribución de hacking ético, la respuesta es
  «Ninguna»: Kali no figura entre las opciones.
- IC06: Snort 2 ya no está en Debian 12; la rama actual es Snort 3. La regla
  SSH del material, sin `flags`, avisa de cada paquete. En «IPTABLES como
  servicio» falta la redirección en `iptables-save >` e
  `iptables-restore <`. Se excluye la pregunta de examen sobre la función de
  ICMP: dos opciones son defendibles.
- IC07: el material instala la versión 6.5.4, sin seguridad. En la 8.x hay
  TLS y usuarios por defecto, Kibana usa el puerto 5601 y
  `elasticsearch.hosts`, y se inscribe con un token. Se excluyen por
  ambiguas dos preguntas de examen: NoSQL y qué comprueba nmap.


### Bloque P9 — HE01–HE05 Hacking ético (5025)

HE01 tenía el tema de la clase (`roles-legal-framework`); se añade un
segundo tema de CETI (`order` 2) sin tocarlo. Mismo patrón que P8:
autoevaluaciones, tarea como caso, intentos del examen en el banco,
ejercicios y casos propios, y un laboratorio con comprobación real. No se
usan las tareas resueltas `garcia_muelas_*`.

| Tema | Unidad / CE | Secciones | Ejercicios | Banco | Laboratorio | Estado |
|:--|:--|:--|:--|:--|:--|:--|
| `conceptos-auditoria-hacking-etico` (order 2) | he01, RA1 a–i | conceptos (actores, redes, CIA), riesgo y CVSS 3.1 (fórmulas, temporales, entorno, errores típicos), tipos de auditoría, fases, herramientas | 24 | 28 | `auditoria-red-interna` | Lab validado |

Laboratorio `auditoria-red-interna` (HE01, propio). La tarea CETI es un
plan de auditoría y una valoración CVSS en papel (se trabajan como casos
`tarea-plan` y `tarea-cvss`). El laboratorio recorre una auditoría real
dentro del contenedor:
- **Red simulada.** Interfaz dummy `lab0` con una dirección por servidor
  (10.20.0.0/24); el puesto del auditor es 10.20.0.250, la dirección
  principal, para que sea el origen de los paquetes. `banners.py` emula los
  servicios solo con su saludo: no hay software vulnerable en marcha.
- **Alcance vigilado.** Un contador de nftables registra cualquier paquete
  dirigido al ERP excluido o a una impresora fuera del rango; las
  actividades de alcance, descubrimiento y servicios fallan si es mayor que
  cero. (el agente de la plataforma, que escucha en 0.0.0.0:7070, se cierra con
  un reset solo en la red 10.20.0.0/24 para que no aparezca como puerto
  abierto en cada servidor y el escaneo de versiones no se eternice; el
  agente sigue accesible por la interfaz real del contenedor. nmap `-sn`
  contra direcciones propias del equipo no envía paquetes: el barrido de descubrimiento de la /24 se detecta porque
  `hosts.txt` incluye el ERP; los escaneos de puertos sí se cuentan.)
- **Variación por intento:** direcciones, tipo de encargo (test de
  intrusión con caja gris o pruebas manuales con caja negra), contacto,
  versión de Webmin (1.890 vulnerable o 2.105), Exim 4.89–4.91, SSH
  antiguo o actual en el correo, vsftpd 2.3.4 o ProFTPD 1.3.5, y puerto
  alto de Webmin (fuera de los 1000 que nmap mira por defecto).
- **Comprobaciones:** clasificación y alcance; hosts vivos sin el ERP;
  inventario con producto y versión de todos los puertos; hallazgos con CVE
  frente al catálogo (con dos trampas: CVE-2024-6387 en OpenSSH
  9.2p1-2+deb12u3, corregido por backport en DSA-5724-1, y CVE-2021-23017
  de nginx ≤ 1.20.0); vector CVSS 3.1 con métricas base y temporales
  coherentes con los hechos del catálogo, y puntuaciones **recalculadas**
  con las fórmulas de FIRST (Roundup incluido; probado con vectores de
  referencia: 9,8, 7,5, 5,9, 9,9, 3,8, 7,8 y 6,1); informe con resumen
  ejecutivo (recuentos por severidad) y fichas técnicas (vector, valoración,
  riesgo, evidencia y versión corregida).
- **Imagen:** se añaden `nmap` y `ncat` de Debian 12 a `lab-env/Dockerfile`
  (de 578 a 613 MB). Solo se usan contra direcciones del propio contenedor.

Biblioteca: nueva categoría «Hacking ético y auditoría»
(`hacking-etico.json`, icono `target`) con 43 fichas:
- de CETI (HE01): hacking ético, ciberdelincuente, hacktivista, ClearNet,
  DeepWeb, DarkWeb, seguridad de la información, FIRST, métricas temporales
  y de entorno de CVSS, alcance en CVSS, one day, vulnerabilidad pública,
  auditorías automática, manual, externa e interna, test de intrusión
  físico, cajas negra, gris y blanca, pre-engagement, informes ejecutivo y
  técnico, reconocimiento pasivo y activo, theHarvester, dnsrecon, nmap,
  Nessus, OpenVAS, Metasploit, msfvenom, Exploit-DB, Burp, ZAP, Cobalt
  Strike, Meterpreter, LinPEAS y WinPEAS, Mimikatz, elevación de
  privilegios y pivotar;
- propia: falso positivo por backport.

`seguridad-informatica` ya existía como ficha de la clase y no se duplica.
Enlazan el tema las fichas CETI `hydra`, `medusa`, `shodan` y `osint`; las
de clase (CVSS, vector CVSS, Red Team, prueba de intrusión, CIA, zero day…)
no, por su alcance acotado.

Correcciones al material (HE01):
- El documento de CVSS de la unidad (p. 3) incluye «alguna interacción con
  el usuario» en AC alta; en la especificación de FIRST eso es UI. Se
  explica en la teoría.
- La autoevaluación del apartado 4.2 (p. 52) da por verdadero que arp-scan
  enumera equipos «sin interactuar»; arp-scan envía peticiones ARP. No se
  usa como pregunta y se explica en herramientas.
- Tarea, apartado 3 (valoración CVSS): hay métricas discutibles. La
  solución razona la opción principal y la alternativa (SQLi: E:H o E:U,
  S:U o S:C; FTP interno: AV:N, no A; el pivote no es S:C).

## Módulo «Fundamentos de Ciberseguridad, Criptografía, Normativa y Laboratorio Base» (encargo del 2026-12-15)

Diagnóstico, diseño y decisiones: `docs/curso/fundamentos/README.md`.
Fuente académica: `docs/curso/classes/2026-12-15-fundamentals-module.md` más
las prácticas del alumno en `/home/psych/projects/Ciberseguridad` (solo
lectura). Estado de partida: HEAD `30a493f` en `main`, árbol limpio.

Decisiones del usuario (2026-12-15):

- los siete temas de la clase del 2026-12-10 se **mueven** al módulo nuevo y su
  progreso se **migra**;
- las prácticas 4 y 5 se resuelven con una guía para VirtualBox más un
  laboratorio simulado en la microVM.

| Paso | Estado |
|:--|:--|
| Fase 1 · auditoría y fase 3 · diseño (`fundamentos/README.md`) | Hecho |
| Plataforma: `content/moves.json` + `catalog/content-moves.ts` (traslado del progreso en la transacción de publicación, idempotente, nunca pisa) | Hecho y probado (`moves.spec.ts`, 4/4). La prueba destapó un fallo propio: la evaluación de tema trasladada recibía `unit_id` y violaba `evaluations_scope`; corregido |
| Plataforma: niveles `:::fundamental/ampliacion/avanzado/referencia/laboratorio/precision` (`catalog/markdown.ts`, `prose.css`) y diagramas SVG con clases | Implementado |
| Plataforma: preguntas con `difficulty` y `concepts` (validados; se muestran en la cabecera del ejercicio) | Implementado |
| Traslado de los 7 temas (`git mv`) a `content/subjects/foundations/topics/`; `osi-tcpip` y sus 2 ejercicios y 3 preguntas pasan a `network-models` | Hecho |
| Pruebas actualizadas por el traslado (rutas, 7 asignaturas, 40 unidades, fuente nueva de conceptos) | Hecho y ejecutado. `learning.spec.ts` (exámenes de unidad y asignatura) pasa a usar `foundations`: tras el traslado ninguna unidad de `network-system-hardening` tiene 3 temas evaluables |
| Temas 1–17 en cuatro bloques (`b1`–`b4`): 164 ejercicios (8–15 por tema) y 337 preguntas (14–22 por tema), todas con explicación, dificultad y conceptos (las 53 heredadas sin explicación de la clase del 2026-12-10 la reciben ahora) | Hecho |
| Biblioteca: conceptos nuevos con `origin` del apartado y enlace a sección (563 en total) | Hecho |
| Laboratorios P1 `security-assessment-report`, P2 `practical-cryptography`, P3 `aceleracoin-mining`, P4 `ubuntu-server-baseline`, P5 `isolated-lab-kali-dc1`, enlazados desde sus temas, con su spec en `tests/e2e/labs/` | Hecho. Specs completas en contenedor desechable con las capacidades exactas de Kata; **sin probar aún en Kata** (`test-vm.sh`) |
| `lab-runner/internal/lab/policy.go`: P5 recibe `CAP_NET_ADMIN` y `CAP_NET_RAW` (puente `eth1`, nftables, `nmap -sn`) | Hecho; `go test ./internal/lab/` pasa. **Pide revisión** (CONTRIBUTING.md) |
| `lab-env/Dockerfile`: `iputils-ping` y `dnsutils` | Hecho; imagen **sin desplegar**. Ningún laboratorio depende de ellos para corregir |
| Auditoría: `scripts/fundamentos/cobertura.py` + `equivalencias.json` → `fundamentos/inventario.md` y `fundamentos/COBERTURA.md` | Hecho: 53 apartados y prácticas, 812 elementos; 9 corregidos y documentados, 44 incorporados y ampliados, 0 pendientes; 2 elementos externos (EtherCalc) |
| Validación: backend unitarias 62/62, integración 97/97, typecheck, lint y formato; raíz typecheck, lint, build y 3/3 | Hecho (2026-12-15) |
| Validación en Kata (VM desechable con QEMU extraído en `.cache/qemu`, `QEMU_PREFIX=$PWD/.cache/qemu scripts/kata/test-vm.sh …`) | 5 labs nuevos + `01-progress` + `06-concepts`: 41/41 tras corregir la spec de P1 (la consola rechaza órdenes de más de 1000 caracteres; el dictamen modelo se escribe ahora en tres órdenes) |
| Validación completa en Kata: e2e 242/242 (`12-kata-isolation` pasa de 28 a 33 laboratorios: los cinco nuevos), Playwright 82/82 (3 capturas de referencia regeneradas en la VM: la categoría «gestión de vulnerabilidades» y la ficha de CVE tienen conceptos y temas nuevos; revisadas a mano, sin cambios de maquetación) | Hecho (2026-12-15) |
| CI: `cobertura.py --check` en el trabajo `frontend` | Hecho |
| Despliegue en la VM pública (`scripts/deploy-homelab.sh`) | **Pendiente de permiso**: el modo de permisos deniega el SSH a `homelab-proxmox` y `homelab-debian` |
| Despliegue de la instancia local y commit | No hecho: no pedido |

## Práctica 7 — Auditoría forense de secretos en Git (encargo del 2026-12-20)

Ampliación desde la **perspectiva forense** (respuesta a incidentes). La
preventiva (`.gitignore`, hooks, protección de ramas, Práctica 6) la cubre en
paralelo otro agente con el tema `secure-deployment/git-secure-release` y el
laboratorio `aceleracoin-secure-release`; aquí solo se enlaza.

Auditoría previa: había Git básico, hooks y un párrafo sobre secretos en
`despliegue-seguro-devops#versiones`, una actividad con pre-receive en
`pipeline-despliegue` y los conceptos `git`, `hooks-git`, `secretos-repositorio`,
`infraestructura-como-codigo`, `revocacion-credenciales`, `cadena-custodia`,
`preservacion-evidencias`, `falso-positivo`, `linea-temporal` y
`ciclo-respuesta-incidentes`. Faltaban la arquitectura de Git vista como
evidencia (DAG, referencias, objetos inalcanzables, reflog), la inspección del
historial, gitleaks, la persistencia de secretos, la respuesta al incidente y
los secretos en IaC.

| Paso | Estado |
|:--|:--|
| Tema `digital-forensics/forense-repositorios-git` (unidad afi01, orden 6, 7 secciones, 20 ejercicios en 4 niveles, evaluación de 26 preguntas) | Hecho |
| Laboratorio `forense-secretos-git`: repositorio de una empresa ficticia generado con un script determinista (secretos derivados de una semilla con SHA-256, sin literales en el repositorio); 8 actividades: adquisición con huella, referencias, inventario redactado, commit inalcanzable, clasificación del escaneo, bundle, verificación de una limpieza incompleta y dictamen | Hecho. Spec `tests/e2e/labs/forense-secretos-git.json` completa en un contenedor desechable de `cyberforge-lab:e2e` en una red interna sin salida (5 comprobaciones iniciales, 13 negativas, la solución completa): 0 fallos. Capacidades por defecto: sin entrada en `policy.go` |
| Datos reales: `trufflesecurity/test_keys` (HEAD `0416560b`) y `bridgecrewio/terragoat` (HEAD `729f8da6`) analizados con gitleaks v8.30.1; hallazgos y falsos negativos reproducidos y documentados con valores redactados (8 caracteres como máximo) | Hecho. No se redistribuyen (test_keys no tiene licencia): el alumno los clona en su equipo |
| Biblioteca: 14 conceptos nuevos (`dag-git`, `referencia-git`, `rama-seguimiento-remoto`, `reflog`, `objeto-alcanzable`, `objeto-colgante`, `git-bundle`, `git-filter-repo`, `fork`, `gitleaks`, `estado-terraform`, `fuga-credenciales`, `rotacion-credenciales`, `evaluacion-exposicion`), solo añadidos al final; enlace del tema en `git`, `secretos-repositorio`, `infraestructura-como-codigo`, `objetos-git`, `repositorio-bare`, `force-push`, `secret-scanning` y `linea-temporal` | Hecho. `falso-positivo`, `cadena-custodia` y `revocacion-credenciales` no se enlazan: son de la clase del 2026-12-10 y `concepts.spec.ts` los limita a `foundations/*` |
| Enlace desde `despliegue-seguro-devops#versiones` a la parte forense | Hecho |
| `12-kata-isolation`: 34 → 35 laboratorios | Hecho |
| Validación: backend unitarias 62/62, integración 97/97, typecheck, lint y formato | Hecho (2026-12-20) |
| Validación en Kata (`CYBERFORGE_LABS=forense-secretos-git scripts/kata/test-vm.sh test` con `10-labs`, `12-kata-isolation` y `06-concepts`) | Hecho (2026-12-20): 36/36; el laboratorio 5/5, también tecleado en la terminal interactiva; 35 laboratorios con Kata. VM destruida |
| Playwright | No ejecutado: sin cambios de interfaz |
| El laboratorio no tiene gitleaks ni git-filter-repo (sin Internet): se trabaja con git, grep y Python, y las herramientas se usan con los repositorios públicos en el equipo del alumno | Limitación aceptada |
| Commit y despliegue | No hecho: no pedido |

## Práctica 6 — Puesta en producción segura: auditoría CWE, servidor Git SSH y release (encargo del 2026-12-20)

Auditoría previa, cobertura, diseño y decisiones: `docs/curso/practica6/README.md`.
Programa por apartados: `docs/curso/classes/2026-12-20-practica6-devsecops.md`
(fuente `practica-6-2026-12-20` de la biblioteca). Práctica del alumno en
`/home/psych/projects/Ciberseguridad/practica 6`, de solo lectura; su informe
generado por un LLM no se usa como fuente de hechos.

| Paso | Estado |
|:--|:--|
| Auditoría: qué existía, qué era parcial y qué faltaba (no se duplica el ejercicio `secreto-confirmado` ni lo que ya tenían `pipeline-despliegue`, `foundations/vulnerability-management` y `roles-legal-framework`) | Hecho |
| Tema `secure-deployment/secure-code-audit` (PPS01): 8 secciones, 16 ejercicios, 20 preguntas | Hecho |
| Tema `secure-deployment/git-secure-release` (PPS05): 8 secciones, 17 ejercicios, 18 preguntas | Hecho |
| Laboratorio `aceleracoin-secure-release` (7 actividades) y su spec `tests/e2e/labs/aceleracoin-secure-release.json` (8 iniciales, 31 negativos, solución) | Hecho |
| `lab-env/Dockerfile`: `bandit` (+22 MB); sin capacidades nuevas ni cambios en `policy.go` | Hecho; imagen **sin desplegar** |
| Biblioteca: 21 conceptos nuevos (584 en total antes de la práctica 7) y alias o enlaces en `hooks-git`, `secretos-repositorio`, `git`, `devsecops` y `validacion-entrada` | Hecho |
| `concepts.spec.ts`: regla de procedencia para la fuente nueva (apartados reales del documento de la práctica) | Hecho |
| `12-kata-isolation`: 33 → 34 laboratorios (la práctica 7 lo sube después a 35) | Hecho |
| Validación en el árbol actual, con la práctica 7 incluida: validador sin problemas, backend unitarias 62/62 e integración 97/97, typecheck, lint y formato | Hecho (2026-12-20) |
| Validación en Kata (`test-vm.sh`, sobre una copia sin el trabajo a medias de la práctica 7): `10-labs` del laboratorio nuevo 5/5 (también tecleado en la PTY); `01-progress`, `06-concepts` y `12-kata-isolation` 40/40 con 34 laboratorios | Hecho (2026-12-20). VM destruida |
| Playwright | No ejecutado: las capturas de referencia (`gestion-vulnerabilidades`, `cve`, 404) no muestran nada de lo cambiado |
| Commit y despliegue | No hecho: no pedido |

## Práctica 3 — IA ofensiva controlada: modelo local, copiloto, agente y verificación (encargo del 2026-12-21)

Auditoría previa, matriz curricular, fases, cobertura y revisión de seguridad:
`docs/curso/practica3/README.md`. Programa por apartados:
`docs/curso/classes/2026-12-21-practica3-ia-ofensiva.md` (fuente
`practica-3-2026-12-21` de la biblioteca). Material del alumno de solo lectura;
los informes generados por IA no se usan como fuente de hechos.

| Paso | Estado |
|:--|:--|
| Asignatura `ai-security` (sin `code`, 4 unidades `ia1`–`ia4`) con 8 temas y 13 guías LAB-IA | Hecho: 100 ejercicios y 136 preguntas de evaluación |
| Laboratorios `local-model-ssh-tunnel`, `ai-evidence-triage`, `agent-scope-guard` e `indirect-prompt-injection` | Hecho; primero simulados y después convertidos a prácticas en el equipo del alumno (ver abajo) |
| Biblioteca: grupo de conceptos de seguridad de IA (`content/concepts/seguridad-ia.json`) | Hecho: 36 conceptos |
| Corrección de alcance (identificar DC-1 sin escanear el segmento) y del parche de ShellGPT (`typer<0.26`) | Documentadas en el programa de la práctica |
| `concepts.spec.ts`: regla de procedencia de la fuente nueva; `content.spec.ts`: `ai-security` con 4 unidades y sin `code`; `12-kata-isolation`: cuenta los laboratorios con máquina (33) | Hecho |
| Validación completa (unitarias, integración, Kata, Playwright) | Hecho: resultados en el §7 del README de la práctica |
| Commit y despliegue | No hecho: no pedido |

## Laboratorios con herramientas reales (encargo del 2026-12-21)

Auditoría, decisiones, formato y resultado: `docs/curso/laboratorios-reales/README.md`.

| Paso | Estado |
|:--|:--|
| Auditoría de los 39 laboratorios (conservar, adaptar, eliminar, mantener como simulación) | Hecho |
| Sistema de evidencias: `evidence` en las actividades, evaluador determinista, 4 resultados, código personal, datos entre fases, migración `20261221200000_lab_evidence`, API, interfaz (`EvidenceForm.vue`) | Hecho |
| Conversión de `local-model-ssh-tunnel`, `agent-scope-guard`, `indirect-prompt-injection`, `ai-evidence-triage`, `isolated-lab-kali-dc1` y `auditoria-red-interna` (Metasploitable 2); nuevo `dvwa-sql-injection` | Hecho |
| `policy.go`: sin capacidades para los dos laboratorios que ya no tienen máquina | Hecho |
| Copia previa de los laboratorios simulados de la práctica 3 | `.backup/labs-simulados-practica3-2026-12-21.tgz`; los demás, en git |
| Práctica 4 (rama `practica-4-boot2root`): 5 temas, 4 laboratorios externos de evidencias, 26 conceptos, plantilla de informe y rúbrica | Fusionada en `main` (2026-12-23): unitarias 232/232, integración 214/214, e2e en Kata 242/242, contenido 40/40 y Playwright 10/10; revisión independiente aplicada (banderas ancladas al texto real, vector no desvelado) |
| Fase 3 (transiciones de ELK y Android) | Propuesta, no iniciada |
| Commit y despliegue | No hecho: no pedido |

## Auditoría integral de validación (encargo del 2026-12-22)

Informe completo: `docs/auditoria/AUDITORIA_INTEGRAL_VALIDACION_CYBERFORGE.md`.

| Paso | Estado |
|:--|:--|
| Inventario: 2.793 preguntas, 175 actividades con máquina y 36 con evidencias | Hecho |
| Evaluadores: `caseSensitive` (input), `interchangeable` (order), «Todas las anteriores» fija al barajar, líneas largas en evidencias | Hecho y probado (mutación 34/34: `node scripts/auditoria/mutacion-evaluadores.mjs`) |
| Validador: opciones repetidas, posición de «Todas las anteriores», `accepted` obligatorio, grupos de orden, sin casos en evaluaciones | Hecho |
| Revisión semántica de todas las preguntas; correcciones críticas y medias inequívocas | Hecho; las decisiones pedagógicas pendientes están en el §12 del informe |
| Backend: respuestas vacías y carrera reinicio/comprobación | Corregido, con `anti-fraud.spec.ts` |
| Laboratorios con máquina y externos | Scripts y reglas endurecidos; Kata 160/160 |
| Commit y despliegue | No hecho: no pedido |
