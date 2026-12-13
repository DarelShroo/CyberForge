# Migración de SQLite y JSON a PostgreSQL

Importa las cuentas y el progreso de la versión anterior. **Los originales no se
modifican**: se montan en solo lectura, se trabaja sobre una copia temporal y al
terminar se comprueba que su SHA-256 no ha cambiado.

## Qué se lee

Del volumen `cyberforge-data`, montado en `/legacy`:

| Origen | Destino |
|:--|:--|
| `cyberforge.db`: `users`, `profiles` | `users` y `profiles`, con el **mismo identificador** (de él depende la máquina de laboratorio) |
| … `subject_visits`, `topic_progress`, `topic_sections_read` | `subject_visits`, `topic_progress`, `section_reads` |
| … `exercise_progress` | `exercise_progress` |
| … `evaluations`, `evaluation_attempts` | `evaluations`, `evaluation_attempts`, `attempt_questions` |
| … `lab_progress`, `lab_checks`, `lab_attempts` | `lab_progress`, `lab_checks`, `lab_attempts`, `lab_attempt_results` |
| … `concept_favorites`, `progress_state` | `concept_favorites`, `last_activity` |
| … `legacy_progress` y `progress.json` (progreso de cuando no había cuentas) | `legacy_progress`, pendiente de reclamar con un código |
| `accounts.json`, `profiles/<id>/progress.json` | Lo mismo, para las cuentas que no estén en SQLite. Si están en los dos sitios, manda SQLite, que es más reciente |

El contenido del curso (`content/`) no pasa por aquí: lo publica `content:sync`.

Qué no se migra, a propósito:

- **Sesiones abiertas.** Cada persona vuelve a entrar con su contraseña de siempre.
- **Contraseñas en claro no hay**: se copia el hash scrypt, y al entrar por
  primera vez se sustituye por uno Argon2id.

## Cómo se ejecuta

Antes, la copia de seguridad del volumen
([paso 1 del plan](../architecture/MIGRATION_PLAN.md#paso-de-una-instancia-existente)).
Con la pila levantada:

```bash
# Simulacro: recorre el mismo camino y deshace cada transacción
docker compose run --rm tools node dist/cli.js legacy:import --source /legacy --dry-run

# Importación. --report guarda el informe completo en JSON (contiene nombres de usuario)
docker compose run --rm -v "$PWD/.backup:/out" tools \
  node dist/cli.js legacy:import --source /legacy --report /out/importacion.json

# Verificación: vuelve a leer el origen y lo compara con PostgreSQL
docker compose run --rm tools node dist/cli.js legacy:verify --source /legacy
```

Las tres órdenes terminan con un código distinto de 0 si algo no cuadra.
`legacy:verify` compara con el origen, así que solo coincide **mientras nadie
haya avanzado** después de importar: ejecútala justo detrás.

El informe dice, por cuenta: cuántos elementos había en el origen, cuántas filas
se han escrito en cada tabla y cuántas incidencias hay.

## Garantías

- **Una transacción por cuenta**: cuenta, progreso, incidencias y marca de
  importado se guardan juntos, y solo si lo que se relee de PostgreSQL es igual
  al origen. Un fallo en una cuenta no afecta a las demás.
- **Repetible**: lo ya importado se salta (`import_records`), aunque esa persona
  haya seguido avanzando. Nunca duplica ni pisa.
- **Nada se descarta en silencio**: lo que no encaja (contenido que ya no existe,
  un campo desconocido, una fecha no válida) queda en `import_issues` con su
  valor original y su ruta, y aparece en el informe.
- Si ya hay otra cuenta con el mismo usuario, esa cuenta no se importa y el
  informe lo dice.

## Progreso de antes de las cuentas

Si el volumen tiene progreso sin asignar, su código anterior sigue valiendo. Si
no hay código, el importador muestra uno nuevo, una sola vez. Para emitir otro:

```bash
docker compose run --rm tools node dist/cli.js legacy:claim-code
```

Se escribe al crear el perfil. El documento original se conserva íntegro en
`legacy_progress` también después de reclamarlo.

## Si algo sale mal

| Situación | Qué hacer |
|:--|:--|
| El simulacro muestra errores | No se ha guardado nada. Corrige la causa y repite |
| La importación falla en una cuenta | Las demás están bien. Corrige y vuelve a ejecutarla: solo hace lo que falta |
| Hay que empezar de cero y aún no hay datos nuevos | Para la pila, borra **solo** el volumen `cyberforge_postgres-data` (`docker volume rm`), arranca y repite |
| Hay datos nuevos que conservar | Restaura una copia con [`scripts/restore.sh`](../../scripts/restore.sh) |
| Volver a la versión anterior | [Vuelta atrás](../architecture/MIGRATION_PLAN.md#vuelta-atrás) |
