Estás en la fase de **post-explotación** del reto [Boot2Root](#/biblioteca/conceptos/boot2root) sobre **DC-1**, la máquina vulnerable de VulnHub que has desplegado en tu **VirtualBox**. DC-1 es un servidor Debian con un gestor de contenidos ([Drupal 7](#/biblioteca/conceptos/drupal)). En la fase anterior (el tema *Investigación y acceso inicial*) explotaste la vulnerabilidad web del CMS y conseguiste **ejecución de órdenes con la identidad del servicio web**. Aquí **partes de ese acceso**: no se repite la explotación.

**Qué tienes.** Ejecución como `www-data` (uid=33): un usuario sin privilegios, sin contraseña y sin shell de inicio de sesión, que existe solo para que el servidor web lea y sirva ficheros. Trabaja siempre con esa identidad: es lo que tendría un atacante y lo que permite razonar sobre los permisos. Comprueba quién eres con `id` y, como verificación, confirma con `hostname -I` que tus órdenes se ejecutan en la **diana** que identificaste en el reconocimiento, no en tu propio equipo.

**Qué buscas.** Un atacante con ese acceso todavía no controla el servidor, pero el CMS tiene que poder leer su propia configuración y hablar con su base de datos. Eso deja rastros que cualquiera con la identidad del servicio puede aprovechar para pasar de «poder leer ficheros» a «poder leer los datos». Hay **tres banderas** en este tramo:

- una **a la vista** en el árbol del sitio web;
- otra en la **configuración** del CMS, junto a algo mucho más valioso;
- otra en un **contenido no publicado** de la base de datos del CMS.

Las banderas de DC-1 son **pistas encadenadas**: cada una orienta hacia la siguiente. Son parte del juego de la máquina; guían sin resolver.

**No hay mapa.** No se te dice dónde está nada: razona qué directorios y ficheros merece revisar en un CMS, por qué, y qué permisos tiene la identidad del servicio sobre ellos. La base de datos de DC-1 es MySQL y **exige usuario y contraseña**: el acceso a la capa de datos requiere las credenciales que el CMS guarda en su configuración.

**Cómo se comprueba.** CyberForge **no ejecuta DC-1 ni ve tu red**: tú haces el trabajo en tu VirtualBox y **entregas la salida de tus herramientas** en cada fase. Unas reglas deterministas en el servidor comprueban el **estado** y la **forma** de lo que entregas —que `id` muestra `uid=33(www-data)`, que leíste algo con la forma de una bandera, que hubo un acceso autenticado a la base de datos— **sin fijar el valor** de ninguna bandera: ese valor es tu secreto. Incluye en cada captura el **código personal** del laboratorio (`{{codigo}}`), que la orden propuesta ya imprime. No es infalsificable, igual que un informe en papel: se evalúa que el proceso sea coherente y que lo entiendas.

**Reglas de compromiso.** Actúa **solo** sobre tu propia DC-1 y dentro del alcance autorizado de la red solo-anfitrión: fuera quedan el anfitrión, el DHCP y cualquier otro equipo. En un informe real los secretos se **redactan**; aquí se te pide únicamente demostrar el estado, no transcribir las banderas fuera de su captura.
