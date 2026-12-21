# Práctica 6 · Puesta en producción segura: auditoría CWE, servidor Git SSH y release

Encargo recibido el 2026-12-20 («Ampliación educativa de CyberForge — DevSecOps,
Git seguro y auditoría CWE»). Este documento resume el programa del encargo para
la trazabilidad interna: los apartados de abajo son la procedencia (`origin`) de
los conceptos, ejercicios y preguntas nuevos (fuente `practica-6-2026-12-20` en
`content/concepts/library.json`). No se publica.

Material de referencia del alumno (solo lectura):
`/home/psych/projects/Ciberseguridad/practica 6/` — `minero_aceleracoin.py`
(minero de la práctica 3 sin auditar) y un informe de auditoría generado por un
LLM (`resultado/LLM_AUDITORIA.md`) con las cinco pruebas hostiles. El informe
del LLM no se usa como fuente de hechos: varias de sus conclusiones no están
respaldadas por evidencias (ver el ejercicio `informe-ia` del tema
`secure-code-audit`).

## Fases de la práctica

| Apartado | Contenido |
|:--|:--|
| F1 | Servidor Git propio (Ubuntu Server, repositorio bare, acceso SSH, ramas y commits) y autopsia CWE del minero: cinco escenarios hostiles — (1) delimitadores `\|`, `\r`, `\n`; (2) prefijos vacíos y bypass; (3) prefijos hexadecimales inválidos, longitud y normalización; (4) consumo indefinido de CPU; (5) excepciones, EOF y KeyboardInterrupt. Distinguir vulnerabilidad reproducible, debilidad de diseño, error funcional y debilidad de validación; CWE respaldado por evidencias, no solo por la IA |
| F2 | Remediación y pruebas negativas: allowlists, normalización, expresiones regulares, validación hexadecimal, límites, timeouts, `time.monotonic()`, excepciones, pruebas automatizadas, argumentos CLI, Bandit, SAST frente a pruebas dinámicas, ciclo Red → Blue → Yellow → Purple |
| F3 | Blindaje de Git y publicación: `.gitignore`, `.env`, `.env.example`, credenciales, secret scanning, hooks `pre-commit` y `pre-receive`, repositorios bare, protección de ramas, force push y borrado, bypass con `--no-verify`, validación en el servidor, releases, versionado semántico, tags anotados, trazabilidad, auditoría de conexiones SSH, bastionado de Ubuntu, release `v1.0.0-secure` y entrega documental |

## Bloques de contenido pedidos (apartado 3 del encargo)

| Apartado | Contenido |
|:--|:--|
| 3.A | DevSecOps y desarrollo seguro: DevOps frente a DevSecOps, SSDLC, shift left, defensa en profundidad, automatización, CI/CD, cadena de suministro y dependencias |
| 3.B | Git desde la seguridad: objetos (blob, tree, commit, tag), bare y normal, ramas y referencias, integridad, historial, force push, borrado de ramas, protección, permisos, SSH |
| 3.C | Gestión de secretos: tipos, variables de entorno, `.env`, secret scanning, falsos positivos, rotación, respuesta a una fuga, secretos en el historial |
| 3.D | Hooks: `pre-commit`, `pre-push`, `pre-receive`, controles locales y remotos, limitaciones, bypass, confianza cero, validación centralizada |
| 3.E | Auditoría: CWE, CVE, CVSS, SAST, DAST, IAST, pruebas negativas, auditoría manual, falsos positivos, validación de hallazgos |
| 3.F | Seguridad de Python: validación, allowlist/denylist, expresiones regulares, excepciones, KeyboardInterrupt, EOFError, recursos, timeouts, CPU, bucles, CLI, pruebas automatizadas |
| 3.G | Publicación: versionado semántico, releases, tags, firma de commits y tags, trazabilidad, integridad, auditoría de cambios, evidencias, artefactos |
| 5 | Glosario: DevSecOps, SSDLC, Shift Left, SAST, DAST, IAST, CWE, CVE, CVSS, Secret Scanning, Git Bare Repository, Git Hook, Pre-commit, Pre-receive, Force Push, SSH, Allowlist, Denylist, Monotonic Clock, Negative Testing, Semantic Versioning, Software Supply Chain, Hardening, Release Management, Purple Team |
