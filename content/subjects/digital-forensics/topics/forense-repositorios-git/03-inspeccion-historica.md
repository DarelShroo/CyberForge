## Inspección forense del historial

### Antes de la primera orden

Investigar un repositorio es un análisis forense como cualquier otro: se
aplican la [metodología, la adquisición y la cadena de custodia](#/asignaturas/digital-forensics/temas/introduccion-forense).

1. **Autorización y reglas de compromiso.** Hay que saber qué se puede
   hacer y qué no. En una investigación de secretos, la regla básica es
   **no usar nunca las credenciales encontradas**, ni para «comprobar si
   funcionan».
2. **Adquisición sin alterar el original.** Se trabaja sobre una copia
   verificada con su hash.
3. **Registro de todo.** Órdenes exactas, versión de Git, fecha y salidas,
   para que otro analista pueda reproducir cada hallazgo.
4. **Redacción.** Las evidencias muestran como mucho los primeros
   caracteres de cada secreto (en las prácticas del curso, **8**). Si hay
   que identificar un valor sin mostrarlo, se usa su huella:
   `printf '%s' "$valor" | sha256sum`.

### Adquirir un repositorio: qué conserva cada método

| Método | Objetos inalcanzables | Reflog | Hooks y config | Cuándo usarlo |
|:--|:--|:--|:--|:--|
| Copia del directorio (`tar`, imagen del disco) | **Sí** | Sí, si existe | Sí | Evidencia del servidor o del equipo del desarrollador |
| `git clone --mirror` desde el servidor | No | No | No | Todas las referencias publicadas, incluidas las de la plataforma |
| `git clone` normal | No | No | No | Solo ramas y etiquetas: **insuficiente** para un análisis |
| `git bundle create … --all` | No | No | No | Evidencia derivada, portable y verificable (`git bundle verify`) |

:::precision El clon de una ruta local engaña
`git clone /ruta/repo.git` no negocia objetos como lo hace por red: copia
o crea enlaces duros del directorio `objects/` entero, inalcanzables
incluidos. Con `--no-local` (o `file://`) se comporta como un clon por red
y solo trae lo alcanzable. En una adquisición, nunca hay que dar por hecho
que un clon equivale a la evidencia.
:::

### `git log` frente a `git log --all`

`git log` recorre el DAG **desde HEAD**. `git log --all` lo recorre desde
**todas las referencias** de `refs/` y desde HEAD. La diferencia es
exactamente lo que no ves si solo miras la rama actual.

Ejemplo real, sobre el repositorio de entrenamiento
`trufflesecurity/test_keys` (commit `0416560b1330d8ac42045813251d85c688717eaf`,
analizado el 2026-12-20):

```text
$ git branch -a
* main
  remotes/origin/HEAD -> origin/main
  remotes/origin/add-README
  remotes/origin/main
  remotes/origin/master

$ git log --oneline                 # 6 commits: solo lo alcanzable desde main
0416560 adding a key
1fc0463 Merge pull request #2 from trufflesecurity/npm
7faa1b6 add package.json
77b2a3e adding stuff
742a554 woops, some keys
fbc1430 doing some dev work

$ git log --all --oneline --graph --decorate     # 7 commits
* 0416560 (HEAD -> main, origin/main, origin/HEAD) adding a key
| * 5dd5c18 (origin/add-README) Create README.md
|/
*   1fc0463 Merge pull request #2 from trufflesecurity/npm
|\
| * 7faa1b6 add package.json
|/
* 77b2a3e adding stuff
* 742a554 (origin/master) woops, some keys
* fbc1430 doing some dev work
```

`--all` añade `5dd5c18`, el único commit de la rama sin fusionar
`add-README`. Ese commit solo crea un README, pero su árbol **incluye el
fichero `keys` tal como estaba en `1fc0463`**, con la clave privada y la
URL con credenciales. Si alguien limpiara main y no esa rama, los secretos
seguirían publicados. `origin/master`, por su parte, apunta a `742a554`:
una rama antigua cuyo historial también contiene la primera clave de AWS.

### El repertorio de órdenes

| Orden | Qué responde |
|:--|:--|
| `git for-each-ref` | Todas las referencias: ramas, etiquetas, remotas, `refs/pull`, `refs/original` |
| `git log --all --graph --oneline --decorate` | La forma del DAG y qué nombre apunta a cada commit |
| `git log --all --stat` | Qué ficheros cambió cada commit (sin el contenido) |
| `git log --all -p` | El diff completo de cada commit |
| `git log --all -G '<regex>'` | Commits cuyo diff **añade o quita líneas** que encajan con la regex |
| `git log --all -S '<texto>'` | Commits que **cambian el número de apariciones** del texto (*pickaxe*): el que lo introduce y el que lo elimina |
| `git log --all --diff-filter=A -- <ruta>` | El commit que **creó** un fichero (`D`: el que lo borró) |
| `git show <sha>` | Metadatos y diff de un commit |
| `git show <sha>:<ruta>` | El fichero **tal como estaba** en ese commit |
| `git ls-tree -r <sha>` | El árbol completo de un commit, con el blob de cada fichero |
| `git grep '<regex>' $(git rev-list --all)` | Busca en las **instantáneas** de todos los commits (no en los diffs) |
| `git branch -a --no-merged main` | Ramas con commits que main no tiene |
| `git fsck --unreachable --no-reflogs` | Objetos que ninguna referencia alcanza |
| `git cat-file -p <sha>` | El contenido bruto de cualquier objeto |

:::precision `-G` frente a `-S`
`-G regex` encuentra todo commit cuyo diff toca una línea que encaja con
el patrón, aunque solo la mueva. `-S texto` encuentra solo los commits en
los que cambia **cuántas veces** aparece el texto. Para localizar dónde
nació y dónde murió un valor concreto, `-S` es más precisa. Para cazar
patrones (`AKIA`, `PRIVATE KEY`), `-G`.
:::

### Recuperar una versión histórica

En `test_keys`, `keys` contiene hoy una URL con credenciales y una clave
privada, pero en sus dos primeros commits contenía otra cosa:

```text
$ git log --all --oneline -- keys
77b2a3e adding stuff
742a554 woops, some keys
fbc1430 doing some dev work

$ git show fbc1430:keys            # salida redactada
AWS:
AWS Key:
[default]
aws_access_key_id = AKIAYVP4…[REDACTADO]
aws_secret_access_key = Zt2U1h26…[REDACTADO]
output = json

$ git show 742a554:keys
woops!
```

El mensaje «woops, some keys» delata el intento de borrado: el commit
sustituyó el contenido por `woops!`, pero la versión de `fbc1430` sigue
ahí. Es el escenario 4 de la sección anterior.

### Cronología: cuándo y quién

```bash
git log --all --format='%h %ad %an <%ae> | %s' --date=iso -- keys new_key
```

Con las fechas y los commits se construye la **línea temporal** de la
exposición: cuándo entra cada secreto, cuándo «se borra», en qué
referencias sigue y desde cuándo es público. Es la misma técnica de la
[línea temporal forense](#/biblioteca/conceptos/linea-temporal), con una
advertencia:

:::precision Fechas y autores son declarativos
La fecha y el autor de un commit los escribe el cliente de quien lo crea:
se pueden falsear con `GIT_AUTHOR_DATE` o con `--date`. Para saber
**cuándo se publicó** algo hay que acudir a fuentes independientes: el
registro de auditoría de la plataforma (eventos de *push*), los registros
del servidor Git o las notificaciones del escaneo de secretos. En el
informe se distingue lo que dice el commit de lo que acredita el servidor.
:::

### Del hallazgo al inventario

Para cada secreto, el inventario recoge:

| Campo | Cómo se obtiene |
|:--|:--|
| Commit que lo introduce | `git log --all -S '<valor>'` o `--diff-filter=A` |
| Fichero | La ruta en ese commit (si el fichero se movió, cada ruta) |
| Tipo y servicio afectado | Por el formato y el contexto (nombre de variable, URL, comentario) |
| Valor redactado | Primeros caracteres, como mucho 8 |
| Visibilidad | ¿En HEAD? ¿Solo en el historial? ¿En qué referencias? ¿Inalcanzable? |
| Primera y última exposición | Fechas de los commits y, mejor, registros de la plataforma |

Inventario de `test_keys` en el commit analizado:

| Commit | Fichero | Tipo | Valor redactado | Visibilidad |
|:--|:--|:--|:--|:--|
| `fbc1430` | `keys` | Clave de acceso de AWS (identificador y clave secreta) | `AKIAYVP4…` | Solo historial (sustituida en `742a554`) |
| `77b2a3e` | `keys` | URL con usuario y contraseña (*basic auth*) | `https://admin:…` | HEAD |
| `77b2a3e` | `keys` | Clave privada OpenSSH | `-----BEG…` | HEAD |
| `0416560` | `new_key` | Clave de acceso de AWS (identificador y clave secreta) | `AKIAQYLP…` | HEAD |

:::laboratorio En el laboratorio
El laboratorio [forense de secretos en Git](#/laboratorios/forense-secretos-git)
pide este mismo inventario sobre la copia del servidor de una empresa
ficticia. Es más difícil que `test_keys`: hay una etiqueta de una rama
borrada y un commit inalcanzable que solo aparece al examinar la base de
objetos.
:::
