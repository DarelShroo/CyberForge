# Contribuir a CyberForge

La guía completa para añadir asignaturas, temas y laboratorios está en el
[README](./README.md#cómo-añadir-un-tema). Este documento recoge las
convenciones que hay que respetar.

## Contenido

- **Todo el contenido vive en `content/`**: JSON para la estructura y Markdown
  para el texto. No se escribe contenido educativo dentro del código.
- El **texto educativo, en español**. Los identificadores, nombres de ficheros
  y el código, en inglés.
- Los identificadores siguen `^[a-z0-9][a-z0-9-]*$` (minúsculas, números y
  guiones).
- **Nada de relleno.** Una asignatura sin temas se muestra "en preparación".
  Solo se publica contenido real y revisado.
- Mantén separados **Teoría** (secciones `.md`), **Ejercicios** (práctica con
  corrección inmediata), **Evaluación** (nota final del tema) y **Laboratorios**.
- Las respuestas solo están en `topic.json`; la API nunca las envía al
  navegador. Una explicación de ejercicio se muestra únicamente al acertar.

## Biblioteca de conceptos

- La terminología vive **solo** en `content/concepts/`. Un tema no redefine un
  término que ya tiene ficha: lo enlaza (`#/biblioteca/conceptos/<id>`).
- Los `id` de los conceptos son estables: los usan los enlaces y los
  favoritos guardados en el progreso.
- Solo se añaden conceptos presentes en el material impartido, con su
  procedencia (`origin`). La guía de campos está en el
  [README](./README.md#cómo-añadir-un-concepto-a-la-biblioteca).

## Laboratorios

- `runtime/setup.sh` debe ser **idempotente**: siempre produce el mismo estado
  inicial, aunque el alumno haya modificado el sistema.
- Cada comprobación verifica el **estado real** del sistema y también que el
  servicio sigue disponible: bastionar no es apagar. Si se cambia una
  configuración, comprueba que el servicio en marcha la ha cargado.
- Todas las actividades de un laboratorio son obligatorias. Ejecuta cada
  comando de las instrucciones en el entorno real antes de publicarlo, y añade
  a `tests/e2e/` el procedimiento correcto y los errores típicos.
- Declara en `environment` de `lab.json` el sistema, el software y sus
  versiones, lo que no está disponible, la red y los recursos.
- La última línea de la salida de una comprobación es el mensaje para el
  alumno. Escríbelo para que oriente sin dar la solución.
- Todo ocurre dentro de la máquina de laboratorio de cada alumno (una por
  cuenta, una microVM creada por `lab-runner`): no añadas mecanismos que
  ejecuten órdenes en el host, monten directorios o sockets suyos o den salida a
  Internet. Desde la máquina no se llega a la API.
- El núcleo es el de Kata y trae pocos controladores (no hay `dummy`, por
  ejemplo). Prueba el laboratorio con `scripts/kata/test-vm.sh test`.
- La máquina solo recibe la carpeta `runtime/` de su laboratorio y `_common/`.
- Ningún laboratorio recibe `NET_ADMIN` ni `NET_RAW` por defecto. Si el ejercicio
  escribe reglas de nftables, crea interfaces o captura tráfico, añádelo a
  `lab-runner/internal/lab/policy.go` con su motivo y pide revisión de ese cambio.
- Los laboratorios ofensivos solo se diseñan contra el propio entorno aislado.

## Antes de enviar cambios

```bash
npm run build --prefix backend && npm run lint --prefix backend
npm run test:unit --prefix backend         # corrección, catálogo y reglas de progreso
npm run test:integration --prefix backend  # API, worker y seguridad con PostgreSQL y Redis efímeros
npm test                          # unitarias de la interfaz
npm run typecheck && npm run lint # TypeScript y ESLint de la interfaz y de las pruebas
npm run build                     # la interfaz debe compilar sin errores
docker build -o lab-runner/dist lab-runner # gestor de laboratorios: compila y pasa sus pruebas
scripts/kata/test-vm.sh up && scripts/kata/test-vm.sh test  # e2e con laboratorios reales, en una VM desechable
```

Nunca ejecutes pruebas automáticas contra la instancia normal (`cyberforge`):
escribirían en el progreso real. `scripts/test-e2e.sh` y `scripts/test-ui.sh`
usan su propio proyecto (`cyberforge-e2e`, puerto 18080) y exigen un equipo
desechable con el motor de laboratorios.

### Backend

Las normas para rutas, migraciones y pruebas están en
[backend/README.md](./backend/README.md).

### Interfaz

- Usa los tokens de `web/src/styles/main.css` (colores, tipografía, radios) y
  los componentes de `web/src/components/ui/`; no añadas colores sueltos.
- La CSP no admite estilos ni scripts en línea: nada de atributos `style`
  estáticos ni recursos en `data:` (los estilos dinámicos con `:style` se
  aplican por CSSOM y sí están permitidos).
- Nunca transmitas el estado solo con color: acompáñalo de texto o icono.
- Las líneas base visuales (`tests/playwright/__screenshots__/`) solo se
  regeneran (`--update-snapshots`) tras revisar el cambio a mano.

```bash
docker compose up -d --build      # prueba el flujo completo en el navegador
```
