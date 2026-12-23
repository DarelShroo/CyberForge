## Enumeración local: mirar el sistema desde dentro

La [post-explotación](#/biblioteca/conceptos/post-explotacion) empieza por una pregunta incómoda: *ahora que estoy dentro, ¿quién soy y qué puedo hacer?* No se trata de lanzar un script automático y leer el veredicto, sino de **recoger información ordenada** y, con ella, decidir qué merece la pena investigar. La enumeración local es paciente: cada dato acota el siguiente.

### Quién eres: identidad del proceso

Lo primero es fijar tu identidad. Dos órdenes básicas:

- `whoami` responde con el **nombre** del usuario efectivo.
- `id` da el detalle que de verdad importa: `uid`, `gid`, grupos y, cuando difiere, el `euid`.

Aquí hay una distinción que recorre todo el tema. Un proceso no tiene *un* identificador de usuario, sino varios:

- **`uid` (real):** quién lanzó el proceso.
- **`euid` (efectivo):** la identidad con la que el núcleo **decide los permisos** en cada acceso.
- **`gid`/`egid`:** lo mismo para el grupo.

En condiciones normales `uid` y `euid` coinciden. Cuando **no** coinciden —por ejemplo `uid=33` pero `euid=0`— es señal de que algo ha cambiado la identidad efectiva del proceso, y eso es exactamente lo que persigue la escalada. Guarda esta idea: **los permisos los concede el `euid`, no el nombre con el que entraste** ([uid/gid](#/biblioteca/conceptos/uid-gid)).

### Qué cuentas y grupos existen

El sistema declara sus usuarios y grupos en `/etc/passwd` y `/etc/group` (legibles por cualquiera; las contraseñas cifradas viven aparte, en `/etc/shadow`, que no lo es). De ahí sacas:

- Qué **usuarios con shell** hay además del tuyo (candidatos a los que saltar).
- A qué **grupos** perteneces: un grupo puede dar acceso a ficheros o directorios que como usuario no tendrías.
- Quién es [`root`](#/biblioteca/conceptos/root-superusuario): el superusuario, **`uid=0`**, para quien las comprobaciones de permisos no aplican.

### El sistema de ficheros, las configuraciones y los servicios

Desde dentro recorres el sistema buscando lo que una cuenta de servicio no debería poder ver, pero a veces ve:

- **Ficheros de configuración** de las aplicaciones instaladas. Son oro: suelen contener parámetros de conexión, rutas internas y, con demasiada frecuencia, **credenciales**.
- **Servicios internos** que no se veían desde fuera (bases de datos, colas, paneles) escuchando en `localhost`.
- **Directorios de otros usuarios** o del sistema a los que, por un permiso mal puesto, tu identidad alcanza.
- **Credenciales inseguras**: contraseñas en ficheros de texto, en el historial del intérprete, en variables de entorno o en copias de seguridad olvidadas.

### De una configuración a la capa de datos

Un ejemplo que verás en el reto: el gestor de contenidos guarda sus parámetros en un fichero de configuración (`settings.php`). Leerlo como cuenta de servicio es legítimo —el servidor web lo necesita para arrancar— y ahí aparecen las **credenciales de la base de datos**. Con ellas, un cliente de base de datos te lleva a la **capa de datos**: otra parte del sistema, con su propia información. Es la cadena característica de la enumeración local:

> un acceso limitado → una configuración legible → una credencial → **otra capa** del sistema.

Fíjate en el razonamiento, no en la ruta: **qué** fichero merece leerse y **por qué**, no «ábrelo porque lo pone la solución». En este contenido no se publican rutas ni valores exactos; tu trabajo es justificar dónde mirar y qué significa lo que encuentras. Cuando una herramienta de IA te sugiera un fichero, trátalo como una **hipótesis** que confirmas con la salida real, nunca como un hecho.

:::precision Leer no es escalar
Acceder a la base de datos con credenciales encontradas es moverte lateralmente por la información del sistema, pero **sigues sin ser `root`**. La enumeración local reúne piezas; la elevación de privilegios es otra cosa y necesita su propio mecanismo, que verás en las secciones siguientes.
:::
