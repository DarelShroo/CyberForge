# Auditoría técnica previa al sistema multiagente

Fecha: 2026-12-22. Árbol: `main` en `8baee12` **con 144 cambios sin confirmar de trabajo
anterior**. No se ha reparado nada: los hallazgos quedan descritos.

Complementa a [AUDITORIA_INTEGRAL_VALIDACION](AUDITORIA_INTEGRAL_VALIDACION_CYBERFORGE.md),
de la misma fecha, que revisó una a una las preguntas y los laboratorios. Aquí se
comprobaron sus resultados automáticos y se buscó lo que no cubría.

Cada afirmación lleva su grado: **verificado** (ejecutado o leído en el código),
**demostrado** (problema reproducido), **riesgo** (posible, sin reproducir).

## 1. Diferencias con lo que se creía

| Se creía | Realidad (verificado) |
|:--|:--|
| Backend en Express 5 | NestJS 12 sobre Express 5, con worker BullMQ |
| Persistencia sin concretar | PostgreSQL 18 con Prisma 7; Redis 8 para límites y colas. SQLite y JSON, solo como origen de importación |
| Node.js 22 | Imagen y CI en Node 24; `engines` admite ≥ 22.22; este equipo, 22.22.1 |
| Laboratorios en contenedores | Una microVM de Kata por alumno, gestionada por `lab-runner` (Go) |
| 44 unitarias, 109 e2e, 75 Playwright | 161 unitarias y 139 de integración (ejecutadas hoy); e2e y Playwright, no ejecutadas en esta auditoría |
| Ollama integrado | No es un servicio de la plataforma: aparece en laboratorios que el alumno hace en su equipo |

## 2. Arquitectura real

```
navegador ─► proxy TLS ─► api (NestJS, sirve también web/dist)
                           ├─► PostgreSQL ◄── worker (correo, contenido, limpieza)
                           ├─► Redis (límites, colas)
                           └─► socket Unix ─► lab-runner (Go, systemd) ─► containerd ─► Kata/QEMU
                                                                              └─ agente :7070, alumno root
```

- **Entradas:** `backend/src/main.ts` (API), `worker.ts`, `cli.ts`; `web/src/main.ts`; `lab-runner/main.go`; `lab-env/agent.py`.
- **Cadena de una petición** (`app.ts`, `app.module.ts`): rechazo de redes de laboratorio → cabeceras → límite por IP → sesión → CSRF → permisos → límite por usuario → DTO → servicio.
- **Contenido:** `content/` → validador → publicación en PostgreSQL por revisiones; lo retirado se archiva.
- **Módulos:** `auth`, `users`, `admin`, `teaching`, `catalog`, `subjects`, `evaluations`, `laboratories`, `progress`, `concepts`, `legacy-import`, `audit`, `queues`, `mail`, `maintenance`, `metrics`, `cache`, `database`, `common`.
- **Acoplamiento:** sin ciclos entre ficheros en los pares revisados. Cuatro pares de carpetas se importan entre sí: `metrics`↔`queues`, `laboratories`↔`progress`, `common`↔`auth`, `common`↔`audit`. `common` no es hoja por los guards.

## 3. Flujos críticos

| Flujo | Dónde se decide | Protección |
|:--|:--|:--|
| Entrar | `auth.service.ts` | Argon2id, coste igual si la cuenta no existe, límite por cuenta e IP, rotación de sesión |
| Corregir un ejercicio | `subjects.service.ts` → `grading.ts` | Solo servidor; una respuesta vacía no cuenta como intento |
| Entregar una evaluación | `evaluations.service.ts` → `exam.ts` | Intento ligado a usuario y ámbito, cierre atómico |
| Comprobar un laboratorio | `laboratories.service.ts` → `lab-runner` → agente | Máquina derivada de la sesión; respuesta tratada como hostil |
| Entregar evidencias | `evidence.ts` | Reglas deterministas, código personal, sin guardar el texto |
| Guardar progreso | `progress.repository.ts` | Sentencias atómicas o transacciones, siempre con `userId` |

## 4. Laboratorios

40 laboratorios. Verificado por presencia de `runtime/` y lectura de escenarios y scripts.

| Tipo | Cuántos | Detalle |
|:--|--:|:--|
| Herramientas y servicios reales en microVM | 33 | `sshd`, `nftables`, `nginx`, FreeRADIUS, Suricata, sleuthkit, git, nmap… Comprobación por script sobre el estado de la máquina |
| Externos, en el equipo del alumno | 7 | `agent-scope-guard`, `ai-evidence-triage`, `auditoria-red-interna`, `dvwa-sql-injection`, `indirect-prompt-injection`, `isolated-lab-kali-dc1`, `local-model-ssh-tunnel`. Se corrige la evidencia pegada |
| Con piezas ficticias dentro | Parte de los 33 | Datos inventados, un ransomware simulado, un directorio WHOIS sin conexión. Según la auditoría del mismo día, todas se declaran en el escenario; aquí no se revisaron una a una |
| Simulados en las pruebas | — | `backend/test/support/fake-lab.ts` sustituye a `lab-runner` en integración. No llega a producción |
| Interfaz sin funcionalidad | 0 encontrados | — |

No se encontró ninguna herramienta real sustituida en silencio.

## 5. Evaluación

`choice`, `multi`, `input`, `order`, `match` y casos prácticos, más evidencias y scripts. No
hay preguntas abiertas con corrección automática. No existe puntuación parcial: `multi` exige
el conjunto exacto y un caso, todas sus partes.

Verificado: 34/34 mutaciones de evaluadores detectadas; `grading.ts` con el 100 % de ramas en
unitarias; `exam.ts` con el 61 % de sentencias y el 46 % de ramas (la integración ejercita
parte del resto, sin medir). Dos problemas demostrados: E-1 y E-2.

## 6. Pruebas

| Comprobación | Resultado de hoy |
|:--|:--|
| Backend: tipos, lint, formato | Sin errores |
| Backend: unitarias | 161/161 |
| Backend: integración, con contenedores desechables | 139/139 |
| Raíz: tipos, lint, `npm test` | Sin errores, 3/3 |
| Compilación de interfaz y backend | Correcta |
| `lab-runner`: `go vet` y pruebas, en la construcción | Correcta (capas en caché: mismo código ya probado) |
| Mutación de evaluadores | 34/34 |
| Cobertura de Fundamentos | Sin huecos |
| `npm audit --omit=dev --audit-level=high` en `backend` | **Falla** (S-1) |
| e2e y Playwright | **No ejecutadas**: necesitan la VM de Kata (~2 h) |

Una sola prueba con `skip`, condicional (`tests/playwright/02-learning.spec.ts:45`).

## 7. Problemas demostrados

| Id | Gravedad | Problema | Evidencia |
|:--|:--|:--|:--|
| **E-1** | Alta | **Retirar preguntas del contenido con un intento abierto puede aprobar a quien suspendía.** Lo retirado desaparece también del total (`exam.ts:79-85`, `:116`) | Reproducido: 10 de 15 con mínimo 70 da 67, suspenso; retiradas las 5 falladas, 100, aprobado. El comentario del código dice que es intencionado: hay que decidir la regla |
| **E-2** | Media, latente | La nota se redondea antes de compararla con el mínimo (`exam.ts:116`, `:136`) | Reproducido: 16/23 (69,57 %) aprueba con mínimo 70. Con los tamaños actuales (5 a 15, 20 y 30) **no ocurre**; el validador permite tamaños en los que sí |
| **S-1** | Media | CI fallará en el próximo push: aviso alto de `mysql2` (GHSA-f763-mv98-7rv9), que trae `prisma` como dependencia opcional | `npm audit` sale con 1. La imagen de ejecución no lo incluye y no se usa MySQL: el efecto es el CI en rojo, no una vía de ataque conocida |
| **S-2** | Media | Los rechazos de CSRF y de permisos escriben una fila de auditoría **cada uno**, sin límite propio (`csrf.guard.ts:34`, `permissions.guard.ts:25`); el rechazo por límite sí se anota una vez por ventana. Solo los frena el límite por IP (6.000/min) y la poda es manual | Leído en el código. El volumen no se midió |
| **T-1** | Baja | Las pruebas de último administrador solo cruzan dos cambios de rol; faltan bajas y desactivaciones cruzadas. TEACHER no recorre todas las rutas de `/admin` | Leído en `admin.spec.ts:76-88` y `security.spec.ts:66-90` |
| **T-2** | Baja | Sin prueba: muestreo equilibrado, tamaño del intento, nota justo en el mínimo, revelado desde el cuarto intento y pregunta modificada con un intento abierto | Informe de `qa-engineer`, contrastado con las pruebas |
| **T-3** | Baja | Esperas fijas que se podrían sustituir por condiciones: `05-firewall.test.js:32`, `07-terminal.test.js:58`, `:82`, `:85` | Leído |
| **C-1** | Baja | `web/` no tiene Prettier ni lint con tipos, y solo 3 pruebas unitarias. `web/src/api/types.ts` se mantiene a mano | Configuración |

## 8. Riesgos

| Riesgo | Por qué |
|:--|:--|
| Mucho trabajo sin confirmar en un solo árbol | 144 ficheros de varias tareas, más la rama `practica-4-boot2root` sin integrar. Un `git checkout .` los perdería |
| Desarrollo en Node 22, producción en 24 | Un fallo propio de Node 24 no se ve en local |
| Permisos abiertos por defecto **dentro** de la sesión | Una ruta nueva sin `@RequirePermission` queda abierta a cualquier alumno (`permissions.guard.ts:22`). Hoy no hay ninguna |
| Migración `20261221200000_lab_evidence` con versiones mezcladas | Segura para las filas existentes; una `api` anterior no entiende actividades sin script. Orden: migrar, desplegar y después publicar contenido |
| `GET /admin/ranking` lee el progreso de cada cuenta | Coste lineal, sin caché ni páginas. Sin medir |
| Lectura de datos de alumnos por profesores y administradores, sin auditar | Solo queda en el registro del proceso |
| e2e solo a mano | Un laboratorio roto no lo detecta el CI |
| Los de [RESIDUAL_RISKS](../security/RESIDUAL_RISKS.md) | Siguen sin nadie que los acepte |

## 9. Lo que está bien y conviene no romper

Corrección como funciones puras; vista pública campo a campo; progreso con operaciones
atómicas; sesiones con hash y revocación inmediata; dos barreras de CSRF; `lab-runner` como
único con privilegios y con petición de dos datos; negativos de trampa en los laboratorios;
pruebas exhaustivas del banco real; pila de pruebas que se niega a usar el puerto real.

## 10. Recomendaciones, por orden

1. Decidir y corregir E-1 (contar lo retirado como estaba al abrir el intento) y E-2 (comparar sin redondear), con pruebas antes.
2. Confirmar el trabajo pendiente en commits por tarea.
3. Resolver S-1: actualizar `prisma` cuando haya versión, o fijar `mysql2` con `overrides`.
4. Limitar la auditoría de S-2 a una fila por actor y ventana, y programar la poda.
5. Exigir permiso explícito o `@Public()` en toda ruta, con una prueba que las recorra.
6. Alinear Node local con el de producción.
7. Cubrir T-1 y T-2.
8. Aceptar o resolver los riesgos residuales, con nombre y fecha.

## 11. Límites de esta auditoría

- Sin e2e, Playwright ni laboratorios en Kata. Sin inspeccionar la VM pública ni la instancia local, salvo listar contenedores.
- Los laboratorios y las preguntas no se releyeron uno a uno: se apoyan en la auditoría del mismo día y en las baterías automáticas.
- S-2, T-1, T-2, T-3 y los ciclos de carpetas los encontraron los agentes nuevos. E-1 y E-2 los reprodujo después la sesión principal; del resto se comprobó el código citado de S-2.
- Sin análisis estático de seguridad específico ni búsqueda de secretos en la historia: no hay herramientas instaladas y no se instaló ninguna.
