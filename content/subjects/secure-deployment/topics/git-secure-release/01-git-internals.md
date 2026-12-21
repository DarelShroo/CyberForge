## Git por dentro: objetos e integridad

Git es, en el fondo, un **almacén de objetos direccionado por contenido**:
cada objeto se guarda con un nombre que es el hash de su contenido. Hay
cuatro tipos:

| Objeto | Qué contiene | Cómo verlo |
|:--|:--|:--|
| **blob** | El contenido de un fichero (sin nombre ni permisos) | `git cat-file -p HEAD:minero.py` |
| **tree** | Un directorio: nombres, permisos y el hash de cada blob o subárbol | `git cat-file -p HEAD^{tree}` |
| **commit** | El hash del árbol raíz, el de sus padres, autor, *committer*, fechas y mensaje | `git cat-file -p HEAD` |
| **tag** (anotada) | El hash del objeto etiquetado, su tipo, el nombre, quién la creó, cuándo, el mensaje y, si está firmada, la firma | `git cat-file -p v1.0.0-secure` |

```text
$ git cat-file -p HEAD
tree 40ce32801aa3d5001925dc4dc342210ec3b57b2e
parent 9b1f…            ← el commit anterior
author Laura <laura@aceleracoin.example> 1797797877 +0100
committer Laura <laura@aceleracoin.example> 1797797877 +0100

Minero con envío al pool
```

### Por qué el historial delata cualquier cambio

Un commit incluye el hash de su árbol y el de su padre. Si se cambia un solo
byte de un fichero antiguo, cambia su blob, su árbol, ese commit y **todos
los commits posteriores**, igual que en la
[cadena de bloques del taller aceleraCOIN](#/asignaturas/foundations/temas/proof-of-work).
Por eso quien tiene un clon detecta que el historial publicado se ha
reescrito: los hashes ya no coinciden con los suyos. `git fsck` comprueba que
todos los objetos son coherentes con su nombre.

:::precision Integridad no es autenticidad
El hash garantiza que el contenido no ha cambiado **desde que se calculó**,
pero cualquiera puede crear un commit con el nombre y el correo de otra
persona (`git -c user.name=… commit`): el campo *author* es texto libre. Para
saber **quién** hizo un commit o una etiqueta hace falta una **firma**
([publicar una versión segura](#/asignaturas/secure-deployment/temas/git-secure-release)).
:::

:::avanzado SHA-1 y SHA-256 en Git
Los repositorios usan por defecto **SHA-1**. Desde 2017 Git calcula los
hashes con una variante que **detecta** los intentos de colisión conocidos
(SHA-1DC), y admite repositorios con **SHA-256**
(`git init --object-format=sha256`); la mayoría de plataformas siguen con
SHA-1 y la interoperabilidad entre ambos formatos todavía es limitada. Una
colisión práctica permitiría tener dos contenidos con el mismo nombre: por
eso las firmas y la transición a SHA-256 importan.
:::

### Referencias: ramas, etiquetas y HEAD

Las ramas y las etiquetas no son objetos: son **referencias**, ficheros (o
líneas de `packed-refs`) que contienen un hash.

| Referencia | Apunta a | Se mueve |
|:--|:--|:--|
| `refs/heads/main` (rama) | Un commit | Con cada commit o *push* |
| `refs/tags/v1.0.0` (etiqueta ligera) | Directamente un commit | No debería |
| `refs/tags/v1.0.0` (etiqueta anotada) | Un objeto *tag*, que apunta al commit | No debería |
| `HEAD` | Normalmente una rama (`ref: refs/heads/main`) | Al cambiar de rama |

Como una rama es solo un puntero, **moverla hacia atrás** o a otra historia
es tan fácil como escribir otro hash: eso es lo que hace un *force push*.
Los commits que dejan de estar apuntados no desaparecen al instante (el
**reflog** registra los movimientos de las referencias y `git gc` los purga
pasado un tiempo), pero dejan de verse en el historial.

### Repositorio normal y repositorio *bare*

| | Normal (`git init`) | *Bare* (`git init --bare`) |
|:--|:--|:--|
| Directorio de trabajo | Sí, con `.git/` dentro | No: el directorio **es** el `.git` |
| Uso | Trabajar: editar, confirmar | Servidor central: recibir y servir *pushes* |
| Se puede enviar a su rama activa | No por defecto (desincronizaría los ficheros) | Sí |
| Reflog | Activado por defecto | **Desactivado** por defecto (`core.logAllRefUpdates`) |

Un servidor Git (GitHub, GitLab, Gitea o el tuyo propio) guarda repositorios
*bare*. Activar `core.logAllRefUpdates = true` en el servidor deja rastro de
cada movimiento de `main`: sin él, tras un *force push* no queda constancia
del hash anterior en el servidor.
