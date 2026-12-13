# Mapa curricular de CyberForge

Basado en el material de `/home/psych/projects/CETI` (inventario en
[`INVENTARIO.md`](INVENTARIO.md); RA, apartados con página y fuentes de cada unidad en
[`MAPA-UNIDADES.md`](MAPA-UNIDADES.md)). Fecha del análisis: 2026-12-10.

## 1. Qué es el material y cómo se usa

- Es la **recopilación pública de un alumno** del Curso de Especialización en
  Ciberseguridad en Entornos de las TI (FP a distancia). Los PDF de contenidos llevan el aviso
  «Materiales formativos de FP Online propiedad del Ministerio de Educación y Formación
  Profesional». No es un temario oficial del centro ni de CyberForge.
- El README de la recopilación advierte que «los nombres y orden de los temas pueden variar
  según el centro». **El mapa sigue exactamente las 36 unidades y los RA que aparecen en los
  enunciados de las tareas**; no se añaden unidades ni RA que no estén en los documentos.
- CyberForge **no reproduce** los PDF: redacta contenido propio en castellano, cita la fuente
  (fichero y página) y separa lo que procede del material de lo que es ampliación propia.
- Las tareas resueltas por el autor de la recopilación (`garcia_muelas_…`) contienen datos
  personales y no son soluciones oficiales: solo se consultan para entender qué se pedía.
  Hay una única solución de tutor (`AFI05_SolucionTarea_Tutor.pdf`).

## 2. Volumen

| Asignatura (código) | Unidades | Págs. de contenidos | Enunciados | Exámenes | Complementario |
|:--|--:|--:|--:|--:|--:|
| Bastionado de redes y sistemas (BRS) | 9 | 246 | 9 | 9 | 3 docs |
| Puesta en producción segura (PPS) | 5 | 67 | 5 | 5 | 4 docs |
| Hacking ético (HE) | 5 | 360 | 5 | 5 | 1 doc (CVSS 3.1) |
| Análisis forense informático (AFI) | 5 | 71 | 5 | 5 | 3 docs + solución tutor |
| Incidentes de ciberseguridad (IC/IDC) | 7 | 194 | 7 | 7 | 27 docs |
| Normativa de ciberseguridad (NDC/NC) | 5 | 151 | 5 | 5 | 12 docs (incl. 1 xlsx del ENS) |
| `Materiales/` (transversal, fuera de unidades) | — | — | — | 6 «Prepara tu examen» | 23 chuletas y manuales de terceros |

Total: 358 ficheros, 4842 páginas de PDF, todos con texto extraíble (no hace falta OCR),
4 duplicados exactos y 36 mapas conceptuales (PNG, uno por unidad).

## 3. Jerarquía en CyberForge

```
Asignatura (6)                    subject.json  ← material: carpeta de asignatura
└─ Unidad (36)                    subject.json → units[]  ← material: carpeta NN-… + RA del enunciado
   └─ Tema (1..n por unidad)      topics/<id>/topic.json (campo "unit")
      ├─ Teoría (secciones)       contenido propio con referencias a la fuente
      ├─ Actividades              ejercicios autocorregidos + evaluación del tema
      └─ Laboratorio (0..n)       content/labs/<id>, solo si es ejecutable y verificable
```

- Una unidad sin temas desarrollados se muestra como «En preparación» con sus RA y fuentes y
  **no cuenta para el progreso** (misma regla que las asignaturas vacías).
- El tema existente «Bastionado básico de servicios Linux» se vincula a **BRS09**: cubre los
  apartados 1 (reducción de servicios, pág. 3-12) y 4 (securización de la administración
  remota, pág. 22). Sus claves de progreso no cambian.
- Niveles de dificultad: **Inicial**, **Intermedio**, **Avanzado** (campo `level` existente).
- Soluciones: los laboratorios ya separan enunciado (`scenario.md`, pistas) y verificación
  (`runtime/checks`, no visibles para el alumno); las explicaciones de ejercicios solo se
  muestran tras responder.

## 4. Laboratorios: qué es realizable de verdad

Criterio: un laboratorio solo existe si corre en el contenedor aislado (sin Internet, sin
acceso al host), si sus comprobaciones verifican estado real y si se ha ejecutado completo.
Paquetes comprobados en Debian 12 (2026-12-10): nmap 7.93, john 1.9.0, hydra 9.4,
nftables 1.0.6, iptables 1.8.9, tcpdump 4.99, auditd 3.0.9, aide 0.18, fail2ban 1.0.2,
lynis 3.0.8, sleuthkit 4.11, yara 4.2, restic 0.14, gpg 2.2, libpam-pwquality 1.4.5,
vsftpd 3.0.3, php-cli 8.2. **No disponibles**: snort (no existe en Debian 12) y suricata
(sin versión instalable).

| Unidad | Laboratorio propuesto | Nivel | Viable | Notas |
|:--|:--|:--|:--|:--|
| BRS09 | Bastionado de servicios Linux (SSH, servicios, cuentas) | Inicial | **Hecho y validado** | Laboratorio existente |
| BRS09 | Integridad de ficheros con AIDE (HIDS) | Intermedio | Sí | apartado 5, pág. 26 |
| BRS09 | Copias de seguridad verificables y restauración | Intermedio | Sí | apartado 7, pág. 34 |
| BRS03/04 | Política de contraseñas, caducidad, sudo de mínimo privilegio y claves SSH | Intermedio | Sí | RA2, RA3 |
| BRS08 | Auditoría de permisos: SUID/SGID, ficheros escribibles, sticky bit | Inicial | Sí | apartado 3, pág. 21; BIOS/UEFI/arranque seguro no son reproducibles en contenedor |
| BRS06 | Cortafuegos de host del servidor web de la DMZ con nftables (entrada y salida con denegación por defecto, IOC, persistencia) | Intermedio | **Hecho**: `cortafuegos-dmz` | `NET_ADMIN` limitado al espacio de red del contenedor |
| BRS02 (clase 2026-12-10) | Integridad SHA-256, mínimo privilegio, restauración desde copia limpia y copia verificada | Inicial | **Hecho**: `integrity-backup` | `chattr +i` y LUKS no son ejecutables en el contenedor (sin `CAP_LINUX_IMMUTABLE` ni `dm-crypt`) |
| PPS02 (clase 2026-12-10) | Cruce SBOM-boletín, CWE, severidad, vectores CVSS y priorización KEV/EPSS/CVSS con datos simulados | Inicial | **Hecho**: `vulnerability-prioritization` | Sin red ni escaneos: análisis de ficheros |
| PPS01 | Pruebas unitarias de una función de validación | Inicial | Sí | RA2 PPS01 |
| PPS03 | Corregir inyección SQL y almacenamiento de contraseñas en una app propia | Intermedio | Sí | app intencionadamente vulnerable, solo en red interna |
| PPS05 | Revisión y endurecimiento de un Dockerfile | Intermedio | Parcial (análisis estático) | No hay Docker dentro del laboratorio |
| HE03 | Reconocimiento con nmap contra un objetivo propio en la red interna | Intermedio | Sí, requiere un segundo contenedor objetivo | |
| HE04 | Auditoría de contraseñas con john sobre hashes propios | Intermedio | Sí | |
| HE05 | Pruebas sobre una aplicación web vulnerable propia | Avanzado | Sí | |
| AFI01 / IC03 | Adquisición, hash, cadena de custodia y análisis de una imagen con sleuthkit | Intermedio | Sí | imagen generada en la construcción y documentada |
| IC02 / IC05 | Detección de fuerza bruta y cronología a partir de registros | Inicial/Intermedio | Sí | registros generados con herramientas reales y declarados como tales |
| IC04 | Contención: bloqueo, terminación de proceso y preservación de evidencias | Avanzado | Sí (con nftables) | |
| IC06 | IDS Snort | — | **No** | Snort no está empaquetado en Debian 12; compilarlo añade una dependencia pesada. Teoría y ejercicios sobre reglas |
| IC07 | SIEM ELK | — | **No** | Elasticsearch necesita más memoria que el límite del laboratorio (256 MB) |
| HE02, AFI02, AFI03, AFI04, PPS04, BRS05 (wifi/VPN) | — | — | **No** | Requieren hardware inalámbrico, móviles, nube o módulos del núcleo |
| BRS01, BRS02, NDC01-05, IC01, PPS02, HE01, AFI05 | — | — | No aplica (salvo BRS02 y PPS02, con laboratorios de la clase del 2026-12-10) | Unidades conceptuales o normativas: teoría, casos y ejercicios (p. ej. cálculo CVSS, nivel ASVS, aplicabilidad ENS con el `.xlsx`) |

## 5. Vigencia de normas y herramientas (verificado el 2026-12-10)

| El material dice | Situación actual | Tratamiento |
|:--|:--|:--|
| ISO/IEC 27001:2013 (111 menciones) | Vigente la edición **2022** (93 controles en 4 temas del Anexo A) | Explicar 2022 y señalar la diferencia |
| ENS: RD 3/2010 | Derogado por el **RD 311/2022** (el material ya lo cita en NDC05) | Usar RD 311/2022 |
| Directiva NIS (UE) 2016/1148 y RDL 12/2018 | Sustituida por **NIS2 (UE) 2022/2555**. En España la ley de transposición («Ley de Coordinación y Gobernanza de la Ciberseguridad») **no consta publicada en el BOE** según fuentes secundarias; anteproyecto de 14-01-2025; la Comisión remitió a España al TJUE el 08-07-2026 | Indicar el estado con fecha y recomendar comprobar el BOE |
| OWASP Top 10 2017 | Ediciones **2021** y **2025** (A03:2025 Software Supply Chain Failures y A10:2025 Mishandling of Exceptional Conditions son nuevas) | Usar 2025 y relacionar con 2017 |
| OWASP ASVS 4.0.3 (PDF complementario) | **ASVS 5.0.0** (mayo de 2025) | Citar 5.0 y advertir que el PDF es 4.0.3 |
| CVSS 3.1 (`doc_cvss31.pdf`) | **CVSS 4.0** publicado (nov. 2023); 3.1 sigue muy usado en NVD | Enseñar 3.1 (material) y presentar 4.0 como ampliación |
| BRS09 pág. 11: usar «la versión 1» de SSH | **Error del material**: SSHv1 es insegura; OpenSSH solo implementa la v2 desde 7.6 | Corregido en el contenido propio con nota |
| BRS09 pág. 12: «claves públicas … en ~/.ssh/id_rsa» | **Error del material**: `id_rsa` es la clave privada; la pública es `id_rsa.pub` y la lista de claves autorizadas es `~/.ssh/authorized_keys` | Corregido con nota |

## 6. Orden de desarrollo

1. **Estructura**: unidades en CyberForge (asignatura → unidad → tema), sin perder progreso.
2. **Bastionado de redes y sistemas**: ya tiene tema y laboratorio validados; se completan
   BRS09 (temas y laboratorios AIDE y copias), BRS03/04, BRS08, BRS06/07 y las unidades
   conceptuales BRS01, BRS02 y BRS05.
3. **Incidentes** e **Hacking ético** (más prácticas ejecutables), luego **Puesta en
   producción segura**, **Análisis forense** y **Normativa**.
4. Fichas de referencia, glosario y listas de comprobación por asignatura a partir de
   `Materiales/` y de los apartados de cada unidad.

## 7. Apuntes de clase (2026-12-10)

Además del material de `CETI`, se integra el inventario de conceptos de la clase del
2026-12-10 ([`classes/2026-12-10-security-fundamentals.md`](classes/2026-12-10-security-fundamentals.md)),
citado en los temas como fuente de tipo `clase` (con apartados en lugar de páginas). No se
crea ninguna asignatura: cada bloque se coloca en la unidad cuyo RA encaja mejor.

| Apartados de la clase | Unidad | Tema nuevo | Laboratorio |
|:--|:--|:--|:--|
| 1.1, 1.2, 1.3, 1.6 y criptografía | BRS01 | `security-fundamentals` | — |
| 1.4, 1.5, 1.9 | BRS01 | `defense-architecture` | — |
| 1.7, 1.8, 1.10, 1.11 | BRS02 | `risk-resilience` | `integrity-backup` |
| 2.1, 2.2 | HE01 | `roles-legal-framework` | — |
| 2.3, 2.4 | IC01 | `social-engineering-malware` | — |
| 2.6, 2.7, 2.8 | IC05 | `attack-lifecycle-incident-response` | — |
| 2.5, 2.9, 2.10 | PPS02 | `vulnerability-management` | `vulnerability-prioritization` |

Cobertura concepto a concepto: [`classes/2026-12-10-coverage.md`](classes/2026-12-10-coverage.md).

El estado real de cada paso está en [`REGISTRO.md`](REGISTRO.md).
