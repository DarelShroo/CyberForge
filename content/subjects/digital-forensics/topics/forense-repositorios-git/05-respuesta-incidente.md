## Respuesta a una fuga de secretos

Una fuga de credenciales en un repositorio es un **incidente de
seguridad**, y se gestiona con el
[ciclo de respuesta a incidentes](#/biblioteca/conceptos/ciclo-respuesta-incidentes).
NIST SP 800-61 Rev. 3 (abril de 2025) sustituye a la Rev. 2 y organiza la
respuesta en torno a las funciones de CSF 2.0. Las fases clásicas siguen
siendo una buena guía para el trabajo diario. La respuesta en cinco pasos de
[gestión de secretos](#/asignaturas/secure-deployment/temas/git-secure-release)
se desarrolla aquí fase a fase, con el alcance, las evidencias y la
coordinación que exige un incidente real.

:::fundamental La regla que ordena todo lo demás
**Revocar primero, limpiar después.** Lo único que neutraliza una
credencial expuesta es invalidarla en el servicio que la emite. Reescribir
el historial no la invalida: si alguien la copió, sigue funcionando. La
documentación de GitHub lo dice así: si el dato es un secreto, primero se
revoca o se rota; una vez inutilizado, **normalmente ya no hace falta
reescribir el historial**.
:::

### Fases y acciones

| Fase | Qué se hace en una fuga de secretos |
|:--|:--|
| **Detección** | Llega el aviso: alerta del escaneo de secretos, notificación del proveedor, un investigador externo, el hook que rechazó un push, una factura anómala de la nube |
| **Confirmación** | ¿Es una credencial real o un falso positivo (ejemplo, marcador, clave de pruebas)? ¿De qué servicio y de qué cuenta? Se confirma **sin usarla**: por el formato, el contexto y, en su caso, con el propietario del servicio, que la identifica en su consola |
| **Evaluación del alcance** | Qué secretos, desde cuándo, en qué commits y referencias, si el repositorio fue público, quién tenía acceso, qué forks, clones y copias de la CI existen y qué permisos daba cada credencial |
| **Contención** | Detener la exposición en curso: hacer privado el repositorio temporalmente si era público, suspender la integración o la cuenta afectada |
| **Revocación** | Invalidar cada credencial en su servicio: desactivar y borrar la clave de AWS, retirar la clave SSH de `authorized_keys` y de las *deploy keys*, cambiar la contraseña de la base de datos, revocar el token de la API |
| **Rotación** | Emitir credenciales nuevas, guardarlas en un gestor de secretos, desplegarlas y comprobar que el servicio funciona con ellas |
| **Investigación** | Revisar los registros de uso de cada credencial desde la primera exposición (CloudTrail en AWS, registros de conexión de la base de datos, auditoría de la API) para distinguir **expuesta** de **comprometida**, y preservarlos como evidencia |
| **Erradicación** | Eliminar el secreto del código actual y, cuando proceda, del historial (`git filter-repo`), coordinando con el administrador del repositorio |
| **Recuperación** | Que el equipo vuelva a clonar, actualizar la CI y los entornos, y vigilar los servicios afectados |
| **Verificación** | Comprobar que las credenciales antiguas ya no autentican (lo hace el propietario, dentro de su autorización), que ninguna referencia alcanza los secretos y que un escaneo del historial completo sale limpio |
| **Documentación** | Informe del incidente: cronología, alcance, acciones, evidencias y **lecciones aprendidas**, que se convierten en controles preventivos |

### Prioridades en la práctica

1. **Identificar el secreto y el servicio.** Qué es, de quién es, qué
   permite hacer y quién puede revocarlo. Sin esto no hay respuesta posible.
2. **Revocar o invalidar.** Empieza por las credenciales de mayor impacto:
   cuentas de la nube con permisos amplios, claves de despliegue, acceso a
   datos personales.
3. **Evaluar el uso indebido y preservar evidencias.** Los registros del
   proveedor dicen si alguien usó la credencial. Se preservan antes de que
   caduquen, igual que la copia del repositorio.
4. **Eliminar la exposición histórica y coordinar la recuperación.** Solo
   ahora, y solo si aporta algo: datos personales que no se pueden
   «revocar», cumplimiento normativo, o evitar que el siguiente análisis
   vuelva a encontrar el secreto.

:::precision Adaptar el orden al caso
- Si la credencial sostiene **producción** y revocarla la tumbaría, se
  emite antes la nueva, se despliega y se revoca la antigua en cuanto el
  servicio funcione. Se hace en minutos u horas, no en días.
- Si el repositorio **sigue siendo público** y el secreto está en HEAD,
  cerrar el acceso al repositorio es contención inmediata, en paralelo con
  la revocación.
- Si hay **indicios de uso**, la credencial está comprometida: se amplía
  el alcance (qué hizo el atacante, persistencia, datos afectados), se
  escala al responsable de seguridad y se valoran las obligaciones de
  notificación.
- Si lo filtrado **no se puede revocar** (datos personales, una clave de
  firma de la que dependen terceros), la limpieza del historial y la
  petición de purga a la plataforma ganan prioridad.
:::

### Por qué no se empieza reescribiendo el historial

- **No invalida la credencial.** Cualquier clon, fork, caché o copia la
  conserva.
- **Destruye evidencias.** Los commits originales, sus fechas y su contexto
  son lo que permite reconstruir la cronología. Antes de reescribir se
  preserva una copia del repositorio con su hash.
- **Tarda y rompe cosas.** Cambian los SHA de todos los commits desde el
  primero modificado, hay que coordinar a todo el equipo, las firmas y las
  referencias en *issues* y en la CI dejan de valer, y las ramas abiertas
  hay que rehacerlas.
- **Da una falsa sensación de cierre.** «Ya está borrado» es exactamente lo
  que dijo el administrador del caso del laboratorio, y su limpieza dejó
  tres referencias con secretos.

### Eliminar la exposición histórica con `git filter-repo`

`git filter-repo` es la herramienta que recomiendan el proyecto Git y
GitHub. `git filter-branch` está desaconsejado en su propia documentación
por lento y propenso a errores. El procedimiento:

```bash
# 1. Preservar la evidencia (antes de nada)
tar czf evidencia-repo.tar.gz repo.git && sha256sum evidencia-repo.tar.gz

# 2. Clon espejo NUEVO: filter-repo se niega a reescribir un repositorio que no sea un clon recién hecho
git clone --mirror https://git.example/empresa/repo.git repo-limpio.git
cd repo-limpio.git

# 3a. Quitar un fichero de todo el historial
git filter-repo --sensitive-data-removal --invert-paths --path config/aws.ini

# 3b. O sustituir valores concretos en cualquier fichero
#     expresiones.txt: una por línea; literal o regex:…; con ==> se elige el sustituto
#       <valor completo de la clave secreta>==>***REMOVED***
#       regex:postgresql://envios:[^@]+@==>postgresql://envios:***@
git filter-repo --sensitive-data-removal --replace-text ../expresiones.txt

# 4. Verificar ANTES de publicar: ninguna referencia alcanza el secreto
git for-each-ref
git log --all -p | grep -cE 'AKIA[0-9A-Z]{16}|BEGIN .*PRIVATE KEY'
gitleaks git --no-banner .
```

Detalles que importan:

- `--replace-text` sustituye por defecto por `***REMOVED***`. Las líneas
  admiten literales y `regex:`; con `==>` se elige otro sustituto.
- `--sensitive-data-removal` (abreviado `--sdr`, desde la versión 2.47)
  descarga **todas** las referencias, informa del primer commit modificado
  y da instrucciones para limpiar el servidor y los demás clones.
- Tras reescribir, filter-repo **elimina el remoto `origin`** a propósito,
  para evitar que alguien mezcle el historial viejo con el nuevo con un
  simple `pull && push`.
- Si el fichero existió con **otros nombres** (se movió), hay que incluir
  todas sus rutas.

### Publicar la reescritura: force push y ramas protegidas

Publicar un historial reescrito exige `git push --force` (o
`--mirror --force`) sobre ramas que normalmente están **protegidas**: la
plataforma rechaza los force push en main, y debe hacerlo. Cómo se
configura esa protección se ve en
[proteger ramas y etiquetas](#/asignaturas/secure-deployment/temas/git-secure-release). Ese rechazo es
un control de seguridad, no un obstáculo técnico:

1. Se pide al **administrador del repositorio** una excepción temporal y
   documentada, con número de cambio, ventana mínima y responsable.
2. Se avisa al equipo **antes**: que no haga push durante la ventana y que
   después vuelva a clonar, en lugar de hacer `pull` sobre su copia antigua.
3. Se publica, se **reactiva la protección** de inmediato y se verifica.
4. Nunca se rodea el control: nada de publicar en otra rama y cambiar la
   rama por defecto, usar la cuenta de otro o desactivar la protección sin
   registro.

:::precision Cuándo no conviene hacer el force push enseguida
- Mientras la credencial **no esté revocada**: limpiar primero no protege y
  puede dar por cerrado algo que no lo está.
- Mientras no se haya **preservado** la evidencia ni se hayan recogido los
  registros.
- Si hay **trabajo en curso** sin publicar en otras ramas: se perdería o
  traería de vuelta el historial viejo.
- Si no hay una **ventana coordinada**: un compañero con un clon antiguo
  que hace `push` reintroduce los commits eliminados.
:::

### Lo que la reescritura no alcanza

Después del force push, la exposición puede seguir en:

- **clones y forks**: los forks públicos son repositorios de otras
  personas, y hay que pedir a sus dueños que los limpien o los borren;
- **cachés y referencias de la plataforma**: vistas de commits por su SHA y
  referencias internas de pull requests. En GitHub, eliminarlas requiere
  contactar con el soporte, que solo lo hace cuando rotar no basta;
- **objetos inalcanzables en el servidor**: siguen ahí hasta que la
  plataforma ejecuta su recolección de basura;
- **copias fuera de Git**: artefactos y registros de la CI, copias de
  seguridad, cachés de dependencias, *issues* donde alguien pegó el valor.

Por eso la verificación final no es «git log ya no lo enseña», sino que
**la credencial antigua ya no sirve** y que **ninguna referencia ni copia
conocida** contiene el secreto.

### Cierre y mejora continua

El informe del incidente alimenta la prevención: escaneo en el servidor
(`pre-receive`) y en la CI, protección de envíos, gestor de secretos,
credenciales de corta duración (OIDC entre la CI y la nube en lugar de
claves fijas) y formación del equipo. Todo eso se trabaja en
[despliegue seguro y DevOps](#/asignaturas/secure-deployment/temas/despliegue-seguro-devops).
