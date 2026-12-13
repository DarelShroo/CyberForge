La **gestoría Ribera** sufrió el 9 de diciembre un incidente: un *ransomware*
cifró la carpeta compartida de trabajo y, revisando el servidor, han aparecido
más problemas. Te piden que compruebes qué datos se han alterado, cierres los
accesos que sobran, recuperes la carpeta cifrada y dejes una copia de
seguridad que funcione.

### Objetivo

Aplicar en un servidor real los conceptos de la clase: **integridad** con
SHA-256, **mínimo privilegio** y ciclo de vida de los accesos, **restauración
desde copias limpias** y **verificación de las copias** (regla 3-2-1-1-0).

### Conceptos relacionados

- Integridad y SHA-256: [fundamentos](#/asignaturas/network-system-hardening/temas/security-fundamentals).
- Mínimo privilegio, cuentas nominales y *offboarding*: [arquitectura de defensas](#/asignaturas/network-system-hardening/temas/defense-architecture).
- RPO, sincronización frente a copia, 3-2-1-1-0 y verificación de restauraciones: [riesgo y resiliencia](#/asignaturas/network-system-hardening/temas/risk-resilience).
- Recuperación desde copias limpias: [respuesta a incidentes](#/asignaturas/cybersecurity-incidents/temas/attack-lifecycle-incident-response).

### Prerrequisitos

Manejo básico de la terminal de Linux (`ls`, `cd`, `cat`) y haber leído los
temas anteriores. No hace falta conocer `tar` ni `sha256sum`: las pistas
indican las órdenes.

### Entorno y preparación

Un contenedor Debian aislado, sin Internet, en el que eres `root`. Al
**iniciar** el laboratorio se prepara automáticamente el escenario (ver
`/root/LEEME.txt`):

| Ruta | Contenido |
|:--|:--|
| `/srv/datos` | Clientes, contratos y nóminas |
| `/root/integridad/manifiesto-2026-12-01.sha256` | Resúmenes SHA-256 de `/srv/datos` del 1 de diciembre |
| `/srv/compartido` | Carpeta de trabajo **cifrada** (simulación inofensiva) |
| `/srv/nube-sincronizada/compartido` | Lo que hay en la nube sincronizada |
| `/srv/copias` | Copias nocturnas de los días 7, 8 y 9 con su `.sha256` |
| `/srv/externo` | Disco externo, vacío |

Usuarios: `ana` (RR. HH.), `luis` (comercial), `pedro` (RR. HH., baja el
30/11) y la cuenta compartida `oficina`.

### Procedimiento

Cuatro actividades, en orden; cada una se comprueba sobre el estado real del
servidor:

1. **Integridad**: `sha256sum -c` contra el manifiesto e informe de los
   ficheros alterados.
2. **Mínimo privilegio**: permisos de las nóminas por grupo, cuenta
   compartida y baja de Pedro.
3. **Restauración**: elegir la última copia limpia y recuperar la carpeta.
4. **Copia verificada**: copia nueva en dos soportes, con su suma y una
   restauración de prueba.

### Evidencias que debes obtener

- `/root/informe-integridad.txt` con los ficheros alterados.
- La salida de `ls -l /srv/datos/nominas` y de `runuser -u luis -- cat …`
  (denegado).
- La salida de `sha256sum -c` sobre las copias y `tar -tzf` de la copia
  elegida.
- Las sumas `.sha256` de la copia nueva y el `diff -r` sin diferencias.

### Preguntas de comprobación

1. ¿Por qué `sha256sum -c` no avisaría de un fichero **nuevo** añadido a
   `/srv/datos`?
2. ¿Por qué bloquear la contraseña de Pedro no basta para cerrar su acceso?
3. La copia del día 9 supera `sha256sum -c`. ¿Por qué no sirve?
4. ¿Por qué no restauras la copia del día 7, si también está limpia?
5. ¿Qué parte de la regla 3-2-1-1-0 cumples con la actividad 4 y cuál **no**
   puedes cumplir en este entorno?

### Limpieza y reinicio

El laboratorio no deja nada fuera del contenedor. **Reiniciar** (botón del
laboratorio) borra todo lo que hayas hecho y vuelve a crear el escenario
desde cero; al **finalizar** se guarda tu resultado en el progreso. Tus datos
de trabajo solo viven en el contenedor.
