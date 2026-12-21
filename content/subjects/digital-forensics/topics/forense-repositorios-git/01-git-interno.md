## Git desde la perspectiva forense

Mucha gente usa Git como si guardara «la versión actual de los ficheros».
No es así. Git guarda **todas las versiones confirmadas** como objetos
inmutables, enlazados entre sí, y las «ramas» solo son nombres que apuntan
a algunos de ellos. Esa diferencia lo explica todo en una investigación de
secretos. Un fichero borrado sigue en el repositorio. Una rama que nadie
mira puede contener una clave. Un commit «corregido» puede seguir en el
servidor.

El modelo de objetos (blob, tree, commit y tag), la integridad por hash, las
referencias básicas y el repositorio bare se explican en
[Git por dentro: objetos e integridad](#/asignaturas/secure-deployment/temas/git-secure-release),
desde el punto de vista de quien protege el repositorio. Aquí se dan por
sabidos y se miran con los ojos de quien **investiga**: dónde puede quedar
un dato, cómo se llega a él y qué se pierde al copiar el repositorio.

:::fundamental Idea central
Cada commit es una **fotografía completa e inmutable** del proyecto. Un
commit posterior no modifica los anteriores: añade una fotografía nueva.
Mientras algo apunte a una fotografía antigua (o mientras nadie haya
limpiado la base de objetos), su contenido sigue ahí, también en cada
copia del repositorio.
:::

### Lo que importa del modelo de objetos

- El **blob** guarda el contenido sin nombre: el nombre vive en el árbol.
  Borrar o renombrar un fichero cambia el árbol del commit siguiente, pero
  no toca el blob, que sigue alcanzable desde los commits anteriores.
- Dos ficheros, o dos versiones, con el mismo contenido **comparten
  blob**. Por eso un secreto puede «aparecer» en varias rutas a la vez.
- El identificador de un commit incluye el de su árbol y el de sus padres.
  Cambiar algo antiguo cambia ese commit y **todos sus descendientes**: es
  lo que obliga a coordinarse cuando se reescribe el historial.
- Autor, *committer* y fechas los escribe el propio cliente. Sin firma, son
  **declaraciones**, no pruebas.

```text
$ git cat-file -p HEAD
tree 83edb9f429ed743690d012028f3a9c6f5616a49c
parent 96d3100450a80643537fc12bbe12cc625ef7e187
author Ana Ferrer <ana.ferrer@cierzo.example> 1795178400 +0100
committer Ana Ferrer <ana.ferrer@cierzo.example> 1795178400 +0100

Documentación de despliegue
```

Las fechas se guardan como segundos desde 1970 más la zona horaria:
`1795178400 +0100` es el 20 de noviembre de 2026, 13:40. Para saber
**cuándo** se publicó algo de verdad hacen falta los registros del servidor
o de la plataforma.

### Un sistema distribuido: el secreto se replica

Git es un **sistema de control de versiones distribuido**. Cada clon
contiene la base de objetos con todo lo alcanzable desde las referencias
que se copiaron. El repositorio «remoto» es solo otro repositorio, el que
el equipo acuerda usar como punto de encuentro. La consecuencia forense es
directa: **un secreto publicado se replica en cada clon, fork y copia de
la CI**, y ninguna acción sobre el servidor llega a esas copias.

### El DAG: cómo se recorre la historia

Cada commit apunta a sus padres, y así se forma un **grafo dirigido
acíclico** (*Directed Acyclic Graph*, DAG):

- un commit normal tiene **un padre**; el primero del proyecto (raíz), ninguno;
- un commit de fusión (*merge*) tiene **dos o más**;
- dos ramas **divergen** cuando cada una tiene commits que la otra no tiene;
- una rama está **fusionada** en main si su último commit es antecesor de
  main (`git branch --merged main`), y **sin fusionar** si no lo es.

Es acíclico porque un commit contiene el identificador de sus padres, que
tienen que existir antes que él. Las órdenes de historia (`git log`,
`git rev-list`) **recorren este grafo hacia atrás desde uno o varios puntos
de partida**: lo que no se alcanza desde esos puntos no aparece.

```text
$ git log --all --graph --oneline --decorate
* 2115aac (HEAD -> main) Documentación de despliegue
* 96d3100 CI: publica el paquete en el registro
| * 3a6c144 (feature/pagos) Pagos: integración con la pasarela (WIP)
|/
* aa12008 Conexión con la base de datos de preproducción
| * 22e35dd (tag: v0.9-demo) Demo para el cliente: despliegue automático por SSH
|/
* a69bfdc Elimina las credenciales del repositorio
* 41d887c Configuración de despliegue en AWS
* 7ed2caf Estructura inicial del portal de envíos
```

En el grafo del caso del laboratorio, `feature/pagos` y la etiqueta
`v0.9-demo` divergen de main. Si solo miras main, esos dos commits no
existen para ti. (En tu laboratorio el SHA del commit de la demo será
otro: contiene una clave SSH que se genera en cada montaje, y un contenido
distinto produce otro identificador.)

### Referencias: todos los puntos de partida

Una investigación necesita **todos** los puntos de partida del recorrido,
no solo las ramas:

| Referencia | Ruta | Por qué importa en una investigación |
|:--|:--|:--|
| Ramas | `refs/heads/*` | Las sin fusionar contienen trabajo, y secretos, que main no tiene |
| Etiquetas | `refs/tags/*` | Sobreviven al borrado de su rama y mantienen vivos sus commits |
| **Ramas de seguimiento remoto** | `refs/remotes/origin/*` | Copia local del estado del remoto en el último `fetch`. Un clon solo crea la rama local por defecto: las demás ramas del servidor están aquí |
| Referencias de la plataforma | `refs/pull/*/head`, `refs/merge-requests/*` | Conservan los commits de pull requests aunque se borre la rama. Las trae `git clone --mirror` |
| Copias de herramientas | `refs/original/*` (filter-branch), `refs/stash`, `refs/notes/*` | Una limpieza mal hecha deja aquí el historial antiguo |
| **HEAD** | `HEAD` | Referencia simbólica a la rama actual: el punto de partida de `git log` sin opciones |

:::precision `git branch -a` no enseña todas las referencias
`git branch -a` lista ramas locales y de seguimiento remoto, pero no
etiquetas ni `refs/pull/*` ni `refs/original/*`. La lista completa la da
`git for-each-ref`, y `git log --all` recorre desde todas ellas. **Una
referencia que no ves es un secreto que no encuentras.**
:::

### Alcanzable, inalcanzable y colgante

Un objeto es **alcanzable** si se llega a él desde alguna referencia
siguiendo padres, árboles y blobs. Lo demás es **inalcanzable**: sigue en
la base de objetos, pero ninguna referencia lo apunta. Pasa, por ejemplo,
con el commit original tras un `git commit --amend` y un `push --force`, o
con una rama borrada que no tenía etiquetas. Un objeto **colgante**
(*dangling*) es un inalcanzable al que tampoco apunta ningún otro objeto
inalcanzable: es la «punta» de lo perdido, y desde él se llega al resto.

```text
$ git fsck --unreachable --no-reflogs
unreachable tree a34a5e8561ce58e26117442940770182cdfe76ca
unreachable commit 2c7f0d0839d0df562684a0ba0860bd6c90dfdde2
unreachable blob 4952840bd30b0bc7ae0fd3af52e11ea17141f835
```

Los objetos inalcanzables **no desaparecen al momento**. `git gc` solo los
elimina cuando ya no los protege ningún reflog y además son más antiguos
que `gc.pruneExpire` (por defecto, dos semanas). En un servidor sin
mantenimiento pueden durar indefinidamente, y **ningún `git log`, ni
siquiera con `--all`, los muestra**.

### El reflog como fuente de evidencias

El **reflog** registra cada cambio de una referencia en **ese**
repositorio: commits, `reset`, `rebase`, `checkout`, `amend`. Con él se
recupera trabajo perdido (`git reflog`, `HEAD@{2}`), pero como fuente de
evidencias tiene límites claros:

- es **local**: no se envía con `push` ni se copia con `clone`. El reflog
  útil suele estar en el equipo de quien hizo el cambio;
- **caduca**: por defecto, a los 90 días las entradas alcanzables y a los
  30 las inalcanzables (`gc.reflogExpire`, `gc.reflogExpireUnreachable`);
- en un repositorio bare **no está activado** por defecto, así que en el
  servidor no suele existir;
- **protege** los objetos que referencia: tras limpiar un historial hay que
  expirarlo (`git reflog expire --expire=now --all`) antes de `git gc`.

`git fsck --no-reflogs` trata como inalcanzable lo que solo mantiene vivo
el reflog. Es lo que interesa para encontrar lo que ninguna referencia
publica.

### Dónde puede vivir un secreto que no está en HEAD

| Lugar | Cómo se ve |
|:--|:--|
| Commits anteriores de la misma rama | `git log -p`, `git show <sha>:<fichero>` |
| Ramas sin fusionar, también remotas | `git log --all`, `git branch -a --no-merged main` |
| Etiquetas de ramas ya borradas | `git for-each-ref refs/tags`, `git log --all` |
| Referencias de la plataforma (`refs/pull/*`) | Clon `--mirror`, `git ls-remote` |
| Objetos inalcanzables (amend, reset, rama borrada) | `git fsck --unreachable --no-reflogs` en una copia del directorio |
| Reflog de quien hizo el cambio | `git reflog` en **su** equipo |
| Clones, forks, cachés de la CI, copias de seguridad | Fuera del repositorio: inventario de copias |

:::laboratorio Lo pones en práctica
El laboratorio [forense de secretos en Git](#/laboratorios/forense-secretos-git)
reúne todas estas situaciones en un mismo repositorio. Hay un secreto en
HEAD, otro borrado con `git rm`, otro en una rama sin fusionar, otro que
solo alcanza una etiqueta y otro en un commit inalcanzable tras un push
forzado.
:::
