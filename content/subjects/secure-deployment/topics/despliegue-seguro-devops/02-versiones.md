## Control de versiones con Git

Con versiones frecuentes y varias personas cambiando las mismas piezas, es
imprescindible un **sistema de control de versiones** (VCS, *Version Control
System*): una herramienta que registra cada cambio del código (qué se creó,
modificó o borró, **quién** y **cuándo**) sobre un **repositorio** común.

Ventajas:

- **Revertir y corregir** cambios de forma sencilla: cualquier estado anterior
  se puede recuperar.
- Es una **copia** del código (y con un VCS distribuido, cada clon es una
  copia completa).
- **Resolución de conflictos** cuando dos personas modifican el mismo fichero.
- **Trazabilidad**: cada línea tiene autor, fecha y motivo (el mensaje del
  commit).
- Control de **roles y permisos** sobre quién puede leer o cambiar cada rama.

### Centralizados y distribuidos

| | Centralizado (Subversion, CVS) | Distribuido (**Git**, Mercurial) |
|:--|:--|:--|
| Historial | Solo en el servidor | Cada clon tiene **todo** el historial |
| Trabajo sin conexión | No se puede confirmar | Se confirma en local y se envía después |
| Ramas | Costosas | Baratas: se crean y fusionan constantemente |

**Git** (creado por Linus Torvalds en 2005 para el núcleo Linux) es hoy el
estándar de facto. No hay que confundirlo con **GitHub**: Git es el programa;
GitHub, GitLab o Bitbucket son **plataformas** web que alojan repositorios Git
y añaden revisión de código (*pull/merge requests*), gestión de permisos,
integración continua y más.

### Los tres estados de un fichero en Git

| Estado | Significado | Orden que lo cambia |
|:--|:--|:--|
| **Modificado** | Cambiado en el directorio de trabajo, aún no preparado | (editar) |
| **Preparado** (*staged*) | Marcado para ir en el próximo commit (área de preparación o índice) | `git add` |
| **Confirmado** (*committed*) | Guardado en el historial local | `git commit` |

Y después, `git push` envía los commits al repositorio remoto y `git pull`
(o `git fetch` + `git merge`) trae los de los demás. Otras órdenes básicas:
`git clone`, `git status`, `git log`, `git diff`, `git branch`, `git switch`,
`git merge`, `git revert` (deshacer un commit creando otro, sin reescribir el
historial).

### Flujo de trabajo con ramas

Lo habitual es que **`main`** refleje lo que está (o va a estar) en
producción y que cada cambio se haga en una **rama** propia. Cuando está
listo, se pide integrarlo (*pull request*), otra persona lo revisa, la CI lo
prueba y entonces se fusiona. Las plataformas permiten **proteger** `main`:
nadie escribe directamente, hace falta revisión aprobada y CI en verde, y no
se permite reescribir su historial (*force push*).

### Roles, permisos y hooks

Administrar un sistema de control de versiones incluye decidir **quién puede
qué**:

| Rol | Permisos típicos |
|:--|:--|
| Lectura (auditor, becario) | Clonar y consultar |
| Desarrollador | Crear ramas y enviarlas; proponer cambios |
| Integrador / mantenedor | Fusionar en ramas protegidas, publicar versiones |
| Administrador | Configurar el repositorio, permisos y reglas |

En un servidor Git propio esto se consigue con los **permisos del sistema de
ficheros** (un grupo por rol, `core.sharedRepository = group` para que los
objetos nuevos sean escribibles por el grupo) y con **hooks**: programas que
Git ejecuta en momentos concretos.

| Hook (servidor) | Cuándo | Uso típico |
|:--|:--|:--|
| `pre-receive` | Antes de aceptar un `push`; si falla, **se rechaza todo** | Proteger ramas, rechazar secretos, exigir formato |
| `update` | Igual, pero una vez por rama | Reglas por rama |
| `post-receive` | Después de aceptarlo | Lanzar la CI, avisar al equipo, pedir un despliegue |

Los hooks del servidor deben ser de un usuario administrador y no escribibles
por los desarrolladores: si no, cualquiera podría desactivarlos. Los hooks del
**cliente** (`pre-commit`) ayudan, pero no son un control: el desarrollador
puede saltárselos.

### Secretos en el repositorio

Un error clásico es confirmar una contraseña, una clave de API o una clave
privada. Aunque se borre en el commit siguiente, **sigue en el historial** y
en cada clon. Si ocurre: **revocar** el secreto de inmediato (es lo único que
lo neutraliza), después limpiar el historial (`git filter-repo`) y revisar
quién pudo acceder. Para evitarlo: detectores en el servidor y en el cliente,
variables de entorno o gestores de secretos (Vault, los de la nube) y nunca
credenciales en el código. Cómo se investiga una fuga ya ocurrida (adquirir el
repositorio, recorrer todas las referencias, recuperar objetos inalcanzables y
priorizar la respuesta) se estudia en
[Forense de repositorios Git](#/asignaturas/digital-forensics/temas/forense-repositorios-git).
