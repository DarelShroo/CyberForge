# Registro de correcciones

> Describe la versión con Docker. `lab-manager/` se sustituyó después por Kata:
> [DOCKER_TO_KATA_MIGRATION](../migration/DOCKER_TO_KATA_MIGRATION.md).

## 2026-12-12

| Hallazgo | Cambio | Ficheros |
|:--|:--|:--|
| CF-01 | Red `isolated`, sin IPv6; exige Docker 28 | `lab-manager/src/labs.ts`, `scripts/deploy-homelab.sh` |
| CF-02 | Cuota vigilada, límite por fichero, `OomScoreAdj` | `lab-manager/src/{labs,main,docker}.ts`, `docker-compose.yml` |
| CF-03 | Capacidades por laboratorio | `lab-manager/src/profiles.ts` |
| CF-04 | Montaje de un solo laboratorio; `ensure` recibe `lab` y comprueba que exista | `lab-manager/src/{labs,main}.ts`, `backend/src/laboratories/` |
| CF-05 | Parches al construir; sin `npm` ni `yarn` en ejecución | `Dockerfile`, `lab-manager/Dockerfile`, `lab-env/Dockerfile` |
| CF-06 | El agente anota las reglas antes de abrir la terminal | `lab-env/agent.py` |
| CF-07 | Validación del identificador | `backend/src/laboratories/lab-environment.service.ts` |
| CF-08 | Eventos `lab.start` y `access.throttled` | `backend/src/common/throttling/`, `backend/src/laboratories/` |
| CF-09 | Acciones fijadas por hash | `.github/workflows/ci.yml` |
| CF-10 | Cabecera `Permissions-Policy` | `backend/src/app.ts` |

Variables nuevas, opcionales: `CYBERFORGE_LAB_DISK_MB` (1024) y `CYBERFORGE_LAB_RUNTIME` (vacía).

### Lo que se rompió por el camino

- Dos laboratorios (`analisis-registros-ddos` y `superficie-hids-copias`) cargaban
  el evaluador de nftables desde la carpeta de un tercero, que dejaron de ver.
  Ahora está en `content/labs/_common/nftsim.py`.
- `xss-sesiones-libro-firmas` fallaba a veces: su aplicación respondía antes de
  guardar la sesión. No era una vulnerabilidad del ejercicio. Corregido en
  `servidor.py`; cinco repeticiones seguidas sin fallos.

Las vulnerabilidades didácticas no se han tocado.

### Pendiente

1. **Aplicarlo a las instancias en uso.** Siguen con las imágenes anteriores:
   `docker compose up -d --build`. Cierra los laboratorios abiertos; el progreso
   se conserva. Haz antes `scripts/backup.sh`.
2. Aceptar o resolver los [riesgos residuales](RESIDUAL_RISKS.md).
3. Nada de esto está en un commit.
