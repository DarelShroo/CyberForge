# Módulo «Fundamentos de Ciberseguridad, Criptografía, Normativa y Laboratorio Base»

Encargo recibido el 2026-12-15. Este directorio guarda la auditoría, el
inventario, el diseño y la auditoría de cobertura del módulo. El estado del
trabajo se anota también en `docs/curso/REGISTRO.md`.

| Documento | Fase |
|:--|:--|
| Este README: diagnóstico de la arquitectura y diseño curricular | 1 y 3 |
| [`inventario.md`](inventario.md): cada elemento del material, con identificador, tipo y ubicación en CyberForge | 2 |
| [`COBERTURA.md`](COBERTURA.md): auditoría de cobertura generada por `scripts/fundamentos/cobertura.py` | 8 |

## Fuentes

- **Programa del módulo**: el encargo del 2026-12-15, apartados 3 a 7 (contenido
  obligatorio de los cuatro bloques y las cinco prácticas). Sus apartados
  (`3.1` … `6.16`, `P1` … `P5`) son la procedencia (`origin`) de los conceptos
  nuevos y de cada línea del inventario.
- **Prácticas resueltas por el alumno** en `/home/psych/projects/Ciberseguridad`
  (prácticas 2 a 5 y el minero de la práctica 3). Se usan para reconstruir qué
  pedía cada práctica (retos, fases y apartados de la memoria). No se copian
  datos personales: IP, MAC, nombres, huellas, direcciones de monedero, sistema
  del alumno. Carpeta de solo lectura.
- **Clase del 2026-12-10**: `docs/curso/classes/2026-12-10-security-fundamentals.md`.
  Ya cubría gran parte de los bloques 1 y 2 y dio lugar a siete temas, que ahora
  se trasladan a este módulo (ver «Traslado»).

## Fase 1 · Diagnóstico de la arquitectura

**Estructura.** El contenido es declarativo y vive en `content/`:

- `subjects/<asignatura>/subject.json`: asignatura y unidades, con sus RA;
- `topics/<tema>/topic.json`: tema, con sus secciones en Markdown, ejercicios,
  banco de evaluación y laboratorios;
- `labs/<lab>/lab.json` + `runtime/`: escenario, actividades, `setup.sh` y
  comprobaciones;
- `concepts/*.json`: biblioteca de conceptos.

`ContentPublisherService` (backend NestJS) lo lee, lo valida
(`content-validator.ts`) y lo publica en PostgreSQL en una sola transacción.
Cada publicación queda registrada como revisión. Lo que desaparece del
contenido se archiva, no se borra.

**Jerarquía disponible.** Asignatura → unidad → tema → sección. El módulo se
corresponde así:

| Pedido | CyberForge |
|:--|:--|
| Módulo | Asignatura `foundations` (sin módulo del RD 479/2020: `code` es opcional) |
| Bloque | Unidad `b1` … `b4` (código `B1` … `B4`) con sus objetivos como RA |
| Unidad didáctica | Tema |
| Lección | Sección del tema |
| Conceptos | Biblioteca (`content/concepts`), enlazada por sección |
| Ejercicios | `exercises` del tema (`choice`, `multi`, `input`, `order`, `match`, `case`) |
| Evaluación | Banco `assessment` del tema; examen de bloque (unidad) y prueba integradora del módulo, ya existentes |
| Laboratorios | `content/labs` (microVM Kata por alumno, actividades autocorregidas) |

**Componentes reutilizados.** Vista de asignatura con unidades plegables,
progreso por unidad y examen de unidad; vista de tema (teoría, ejercicios,
evaluación y laboratorios); biblioteca con buscador; consola y terminal del
laboratorio; panel de cobertura (solo en asignaturas con módulo oficial). No se
crea ninguna vista nueva.

**Progreso.** En PostgreSQL, con claves naturales: tema `asig/tema`, sección
`asig/tema#sección`, ejercicio o pregunta `asig/tema:id`, evaluación por ámbito
(`scopeKey`). Los laboratorios se identifican solo por su id. El porcentaje de
la asignatura se calcula sobre todas sus unidades y el global se pondera por
horas (una asignatura sin módulo pesa 1 hora).

**Limitaciones encontradas.**

1. Una clave de progreso incluye la asignatura: mover un tema cambia todas sus
   claves. **Solución:** `content/moves.json`, una tabla de traslados que el
   publicador aplica al progreso en la misma transacción.
2. El Markdown no tenía forma de marcar niveles de profundidad. **Solución:**
   contenedores `:::nivel` (fundamental, ampliación, avanzado, referencia,
   laboratorio, precisión) en `backend/src/catalog/markdown.ts`, con estilos en
   `web/src/styles/prose.css`.
3. Sin VirtualBox en el motor de laboratorios. Las prácticas 4 y 5 se dividen en
   dos partes: una guía paso a paso para hacerlas en el VirtualBox del alumno
   (marcada como ampliación didáctica) y un laboratorio autocorregido en la
   microVM. En P5 la red solo-anfitrión se simula con un puente `eth1`, y lo que
   no se puede reproducir (salidas de `VBoxManage showvminfo`, `arp-scan`,
   `sysctl` del anfitrión, tabla de rutas de Kali) son evidencias de texto con
   MAC y UUID inventados, con el formato comprobado en VirtualBox 7.2.
4. Faltaban en la imagen del laboratorio `ping` y `dig`/`host`/`nslookup`. Se
   añaden `iputils-ping` y `dnsutils` a `lab-env/Dockerfile` (cambio aditivo).
   Los laboratorios no dependen de ellos para corregir: hasta que se despliegue
   la imagen nueva, las órdenes sugeridas que los usan fallarán. `traceroute`,
   `mtr`, `arp-scan` y `argon2` no se añaden: los temas los explican con salidas
   de ejemplo y P5 usa evidencias.
5. P5 crea interfaces y reglas de nftables: necesita `CAP_NET_ADMIN` y, para
   `nmap -sn`, `CAP_NET_RAW`. Se añade a `lab-runner/internal/lab/policy.go`
   (como `auditoria-red-interna`), un cambio que CONTRIBUTING.md pide revisar.
6. No hay Internet en el laboratorio. El certificado X.509 de la práctica 2 se
   examina con una PKI local generada en cada reinicio; la colaboración en
   EtherCalc de la práctica 3 queda como actividad externa.

## Traslado de los siete temas de la clase del 2026-12-10

Decisión del usuario (2026-12-15): **mover y migrar**. Los siete temas pasan a
`foundations`, se amplían y conservan el progreso. `content/moves.json`
traslada:

- el progreso de cada tema;
- las lecturas de secciones;
- los ejercicios resueltos;
- las evaluaciones del tema, con sus intentos;
- la última actividad.

Las asignaturas de origen conservan sus temas de CETI. La cobertura curricular
se calcula sobre todos los temas, sea cual sea su asignatura, así que no pierde
nada. La sección `osi-tcpip` y sus ejercicios pasan del tema
`security-fundamentals` al tema nuevo `network-models`.

| Antes | Después |
|:--|:--|
| `network-system-hardening/security-fundamentals` | `foundations/security-fundamentals` |
| `network-system-hardening/defense-architecture` | `foundations/defense-architecture` |
| `network-system-hardening/risk-resilience` | `foundations/risk-resilience` |
| `ethical-hacking/roles-legal-framework` | `foundations/roles-legal-framework` |
| `cybersecurity-incidents/social-engineering-malware` | `foundations/social-engineering-malware` |
| `cybersecurity-incidents/attack-lifecycle-incident-response` | `foundations/attack-lifecycle-incident-response` |
| `secure-deployment/vulnerability-management` | `foundations/vulnerability-management` |

## Fase 3 · Diseño curricular

Secuencia: cada bloque se apoya en el anterior. Los prerrequisitos de cada
tema se indican en su sección de introducción.

| Bloque | Tema (orden) | Secciones | Prácticas |
|:--|:--|:--|:--|
| B1 | 1 `security-fundamentals` | introducción · disciplinas · estados de la información · CIA+ANT · resumen | — |
| B1 | 2 `defense-architecture` | introducción · pilares · medidas (FW/WAF, IDS/IPS) · Zero Trust · resumen | — |
| B1 | 3 `network-models` | introducción · OSI y TCP/IP · capa a capa · referencia de protocolos · resumen | — |
| B1 | 4 `risk-resilience` | introducción · riesgo · copias · ransomware · escenarios · dictamen · resumen | P1, `integrity-backup` |
| B2 | 5 `roles-legal-framework` | introducción · equipos · marco legal · RoE · resumen | — |
| B2 | 6 `social-engineering-malware` | introducción · ingeniería social · familias principales · familias ampliadas · comparativas · resumen | — |
| B2 | 7 `vulnerability-management` | introducción · CVE/CWE/CVSS · priorización · cadena de suministro · resumen | `vulnerability-prioritization` |
| B2 | 8 `attack-lifecycle-incident-response` | introducción · anatomía · respuesta · glosario SOC · resumen | — |
| B3 | 9 `hash-functions` | introducción · codificación/hash/cifrado · propiedades · MD5 frente a SHA-256 · consola · contraseñas · resumen | P2 |
| B3 | 10 `applied-cryptography` | introducción · simétrica/asimétrica · firma · HMAC · SSH Ed25519 · poscuántica · resumen | P2 |
| B3 | 11 `pki-tls` | introducción · X.509 y PKI · HTTPS/TLS · mTLS · resumen | P2 |
| B3 | 12 `proof-of-work` | introducción · hash encadenado y génesis · nonce, dificultad y PoW · auditoría de inmutabilidad · taller aceleraCOIN · resumen | P3 |
| B4 | 13 `virtualization` | introducción · fundamentos · LXC, Incus y Docker · VirtualBox por dentro · instantáneas · MAC y problemas de red · resumen | P4, P5 |
| B4 | 14 `computer-networks` | introducción · tipos de red y tecnologías · modos de VirtualBox · dual-homed y subredes de VirtualBox · resumen | P4, P5 |
| B4 | 15 `ip-addressing` | introducción · IPv4 · IPv6 · CIDR y subnetting · VLSM · resumen | — |
| B4 | 16 `network-diagnostics` | introducción · interfaces, vecinos, rutas y tráfico · conectividad y servicios · DNS y resolución local · resumen | P5 |
| B4 | 17 `isolated-lab-opsec` | introducción · por dónde se escapa el peligro · los cinco controles · antes de encender una diana · límites · resumen | P5 |

**Laboratorios.**

| Práctica | Laboratorio | Tema principal |
|:--|:--|:--|
| P1 | `security-assessment-report` | `risk-resilience` |
| P2 | `practical-cryptography` | `hash-functions` |
| P3 | `aceleracoin-mining` | `proof-of-work` |
| P4 | `ubuntu-server-baseline` | `virtualization` |
| P5 | `isolated-lab-kali-dc1` | `isolated-lab-opsec` |

**Niveles de profundidad.** Por defecto, el texto de una sección es
**fundamental**. Lo demás va en contenedores:

- `:::ampliacion`: contenido complementario o añadido por CyberForge;
- `:::avanzado`: profundidad técnica que se puede dejar para una segunda lectura;
- `:::referencia`: tablas y chuletas;
- `:::laboratorio`: lo que se pone en práctica en un laboratorio;
- `:::precision`: corrección o matiz técnico sobre el material original. Se
  conserva la afirmación original y se explica la precisión, sin mezclarlas.

**Secuencia didáctica de cada tema.**

- La sección de introducción recoge la presentación, los objetivos de
  aprendizaje y los conocimientos previos.
- Las secciones de teoría desarrollan los conceptos y explicaciones, con
  ejemplos, tablas, esquemas, órdenes y errores frecuentes.
- Los ejercicios y la evaluación del tema comprueban lo aprendido.
- La sección de resumen cierra el tema y enlaza con la biblioteca de conceptos y
  los laboratorios.
