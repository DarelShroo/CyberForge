# Práctica 6 · Puesta en producción segura: auditoría CWE, servidor Git SSH y release

Encargo recibido el 2026-12-20 («Ampliación educativa de CyberForge:
DevSecOps, Git seguro y auditoría CWE»). Este documento recoge la auditoría
previa, el informe de cobertura y las decisiones de diseño. El estado del
trabajo se anota también en `docs/curso/REGISTRO.md`.

Fuentes:

- **Encargo** resumido por apartados en
  `docs/curso/classes/2026-12-20-practica6-devsecops.md` (`F1`–`F3`,
  `3.A`–`3.G`, `5`). Esos apartados son el `origin` de los conceptos nuevos
  (fuente `practica-6-2026-12-20` en `library.json`).
- **Práctica del alumno** en `/home/psych/projects/Ciberseguridad/practica 6`
  (minero `minero_aceleracoin.py`, orquestador e informe generado por un LLM).
  Solo lectura. El informe del LLM **no** se usa como fuente de hechos. Cada
  afirmación técnica se ha comprobado (fichas de MITRE, documentación oficial o
  ejecución real en Debian 12 con Python 3.11, Git 2.39, OpenSSH y Bandit
  1.6.2).

## 1 · Auditoría previa: qué existía

| Contenido pedido | Estado previo | Dónde estaba |
|:--|:--|:--|
| CVE, CWE, CVSS | Completo (definiciones y uso) | `foundations/vulnerability-management`; conceptos `cve`, `cwe`, `cvss` |
| Cadena de suministro, SBOM, dependencias | Completo | `foundations/vulnerability-management#supply-chain-sbom` |
| Equipos Red, Blue, Yellow, Purple | Completo como roles | `foundations/roles-legal-framework`; conceptos `purple-team`, `yellow-team` |
| DevOps, DevSecOps, CI/CD | Completo como introducción | `secure-deployment/despliegue-seguro-devops` |
| Git: estados, ramas, roles con grupos, hooks del servidor | Completo como introducción | `despliegue-seguro-devops#versiones`; laboratorio `pipeline-despliegue` (pre-receive con secretos y roles) |
| Respuesta a una clave confirmada | Ejercicio `secreto-confirmado` (ordenar la respuesta) | `despliegue-seguro-devops` (no se duplica) |
| Bastionado de SSH y Ubuntu, `auth.log` | Completo | 3 laboratorios SSH; `ubuntu-server-baseline` |
| Pruebas unitarias, mutantes, credenciales fuera del código | Completo para un caso | laboratorio `pruebas-unitarias-fibonacci` |
| Validación positiva de entradas (web) | Completo para web | `vulnerabilidades-web`; concepto `validacion-entrada` (alias allowlist) |
| Minero aceleraCOIN | Completo para la prueba de trabajo (práctica 3) | `foundations/proof-of-work`; laboratorio `aceleracoin-mining` |
| Hooks cliente frente a servidor, `--no-verify` | **Parcial**: una frase | `despliegue-seguro-devops` |
| SAST | **Parcial**: una mención | `despliegue-seguro-devops`, `devsecops` |
| Force push y borrado | **Parcial**: una frase | — |
| SSDLC, shift left, DAST, IAST | **No existía** | — |
| Metodología de auditoría, evidencia, validar hallazgos de una IA | **No existía** | — |
| Clasificación CWE por causa raíz (reglas de MITRE) | **No existía** | — |
| Seguridad de una CLI en Python (regex, Unicode, límites, reloj monotónico, EOF, Ctrl+C, códigos de salida) | **No existía** | — |
| Bandit en la práctica (falsos positivos y negativos) | **No existía** | — |
| Objetos de Git, repositorio bare, servidor propio con `git-shell` | **No existía** | — |
| Gestión de secretos (`.env`, `.env.example`, detección, falsos positivos, respuesta) | **Parcial** | concepto `secretos-repositorio` |
| SemVer, etiquetas anotadas y firmadas, artefactos, trazabilidad de una release | **No existía** | — |
| Glosario (25 términos del apartado 5) | 8 existían (`devsecops`, `cwe`, `cve`, `cvss`, `ssh`, `validacion-entrada`/allowlist, `hooks-git`/pre-receive, `purple-team`); 17 faltaban | `content/concepts/` |

## 2 · Diseño

Se amplía la asignatura **Puesta en producción segura** (`secure-deployment`)
con dos temas y un laboratorio, sin tocar el backend ni la arquitectura:

| Elemento | Unidad / RA | Cubre |
|:--|:--|:--|
| Tema `secure-code-audit` «Auditoría de código seguro: pruebas hostiles, CWE y remediación en Python» (8 secciones, 16 ejercicios, 20 preguntas) | PPS01 · 5023-RA1-d, RA1-e, RA2-d, RA3-a, RA3-b | F1, F2, 3.A, 3.E, 3.F |
| Tema `git-secure-release` «Git seguro y publicación de versiones» (8 secciones, 17 ejercicios, 18 preguntas) | PPS05 · 5023-RA5-a, RA5-b, RA5-d | F1, F3, 3.B, 3.C, 3.D, 3.G |
| Laboratorio `aceleracoin-secure-release` «aceleraCOIN: de prototipo a release segura» (7 actividades, 150 min) | 5023-RA1-d, RA2-d, RA3-a, RA3-b, RA5-a, RA5-b, RA5-d | Las tres fases completas |
| 21 conceptos nuevos y 5 ampliados (`hooks-git`, `secretos-repositorio`, `git`, `devsecops`, `validacion-entrada`) | — | Apartado 5 y términos de los temas |

**Laboratorio.** Corre en la microVM estándar (Debian 12) con las capacidades
de siempre: no amplía privilegios ni la política de `lab-runner`. Solo añade
`bandit` a `lab-env/Dockerfile` (+22 MB). No hay GitHub, gitleaks ni Internet:
la protección de ramas y la detección de secretos se hacen con un servidor Git
propio (`git-shell`, `restrict`, `pre-receive` de root) y un detector propio
del formato del token (`aclc_live_` + 32 hexadecimales). Actividades:

1. `servidor-git`: cuenta `git` con `git-shell`, repositorio bare, clave de
   `laura` con `restrict`, sin contraseña.
2. `hallazgos`: siete hallazgos con su CWE de causa raíz (se aceptan varias
   respuestas defendibles; las clases DISCOURAGED se rechazan con
   explicación) y el commit que introdujo el token.
3. `remediacion`: batería hostil oculta (5 escenarios), sin token en el código
   y Bandit sin avisos medios ni altos (B322 omitido: falso positivo
   documentado).
4. `pruebas-negativas`: las pruebas del alumno pasan con una referencia y
   fallan con 5 mutantes, uno por escenario.
5. `secretos`: token revocado (`pool-admin rotar`), `.env` 600 e ignorado,
   `.env.example` versionado.
6. `controles-git`: `pre-commit` y `pre-receive`; pushes reales como `laura`:
   force push, borrado de `main`, secreto con `--no-verify` (incluido en un
   commit intermedio), clave privada, mover o borrar etiquetas `v*` →
   rechazados; ramas de trabajo y avances → aceptados.
7. `release`: etiqueta `v1.0.0-secure` anotada y firmada con SSH, verificable;
   `git archive` + `SHA256SUMS`; el contenido del paquete es el árbol de la
   etiqueta.

## 3 · Decisiones

- **Exactitud de CWE.** Fichas comprobadas en cwe.mitre.org (2026-12-20).
  Se enseña la regla de MITRE: causa raíz, nivel base o variante, nunca
  pilares ni categorías, respetar el uso DISCOURAGED (CWE-20, 400, 755, 834).
- **Bandit 1.6.2 (Debian 12).** B322 da falsos positivos con `input()` de
  Python 3 (la comprobación se retiró en versiones actuales) y B105 no detecta
  contraseñas en Python ≥ 3.8 (`Str` → `Constant`). Medido, no supuesto; se
  usa como lección sobre falsos positivos y negativos.
- **`v1.0.0-secure`.** Se mantiene el nombre de la práctica, pero el tema
  explica que según SemVer es una preversión anterior a `1.0.0`.
- **Recomendación frente a requisito.** Los marcos (NIST SSDF, OWASP SAMM,
  Microsoft SDL, Cheat Sheets de OWASP, CIS) se presentan como buenas
  prácticas; se señala dónde son obligatorios (atestación federal de EE. UU.,
  ENS) sin extenderlo a otros contextos.
- **Alcance de la biblioteca.** Los conceptos de la clase del 2026-12-10 y del
  módulo de fundamentos solo enlazan temas de `foundations`
  (`concepts.spec.ts`), así que `cwe`, `ssh`, `sbom`, `purple-team`,
  `falso-positivo` y `trazabilidad` no se enlazan desde la biblioteca a los
  temas nuevos. Los temas sí enlazan a esos conceptos.
- **Sin sección de fuentes del CETI.** Las referencias de los temas son
  documentación técnica pública (MITRE, NIST, OWASP, Python, Git, SemVer,
  OpenSSH, Ubuntu, Bandit), con su organismo y su URL comprobada.
- **Prueba de procedencia.** `concepts.spec.ts` recibe una regla para la fuente
  nueva, igual de estricta que las demás: cada `origin` tiene que ser un
  apartado del documento de la práctica.

## 4 · Cobertura del encargo

| Apartado | Tema · sección | Laboratorio | Conceptos |
|:--|:--|:--|:--|
| F1 servidor Git y autopsia CWE | `git-secure-release#git-server-ssh`; `secure-code-audit#audit-methods`, `#cwe-mapping` | 1, 2 | `repositorio-bare`, `inyeccion-delimitadores`, `asignacion-sin-limites`, `excepcion-no-capturada` |
| F2 remediación y pruebas | `secure-code-audit#input-validation`, `#resources-errors`, `#negative-tests-sast` | 3, 4 | `pruebas-negativas`, `reloj-monotonico`, `lista-denegados`, `sast` |
| F3 blindaje de Git y release | `git-secure-release#branch-protection` … `#releases` | 5, 6, 7 | `force-push`, `secret-scanning`, `fichero-env`, `gestion-releases`, `versionado-semantico`, `bastionado` |
| 3.A DevSecOps y SSDLC | `secure-code-audit#ssdlc` | — | `ssdlc`, `shift-left`, `cadena-suministro-software` |
| 3.B Git desde la seguridad | `git-secure-release#git-internals`, `#git-server-ssh`, `#branch-protection` | 1, 6 | `objetos-git`, `repositorio-bare`, `force-push` |
| 3.C secretos | `git-secure-release#secrets-management` | 2, 5 | `secret-scanning`, `fichero-env` |
| 3.D hooks | `git-secure-release#hooks-trust` | 6 | `hooks-git` (alias nuevos) |
| 3.E auditoría | `secure-code-audit#audit-methods`, `#cwe-mapping` | 2, 3 | `sast`, `dast`, `iast` |
| 3.F Python | `secure-code-audit#input-validation`, `#resources-errors` | 3, 4 | `reloj-monotonico`, `excepcion-no-capturada` |
| 3.G publicación | `git-secure-release#releases` | 7 | `versionado-semantico`, `gestion-releases`, `firma-commits-etiquetas` |
| 5 glosario | Resúmenes de ambos temas | — | 25/25: 15 conceptos nuevos, 2 alias nuevos de `hooks-git` (Git hook, pre-commit) y 8 que ya existían |
