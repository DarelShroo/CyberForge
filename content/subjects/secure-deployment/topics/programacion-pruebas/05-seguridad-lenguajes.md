## Seguridad de los lenguajes y entornos de ejecución

### ¿Hay lenguajes inseguros?

Evaluar un lenguaje por su seguridad no es sencillo: depende sobre todo del
**programador**, de la **tecnología** que lo implementa y del **volumen de
código publicado**.

El lenguaje con más vulnerabilidades registradas es **C** (cerca de la
mitad de las de los últimos años). Pero la explicación no es solo «C es
inseguro»:

- es de los más **antiguos**: más tiempo expuesto, más fallos encontrados;
- es el que tiene **más código abierto publicado**;
- en C están escritos UNIX/**Linux** y partes de Windows.

Más que el lenguaje, hay que valorar su **ciclo de desarrollo** dentro del
proyecto. Que un sistema operativo sea robusto depende de su apertura y
revisión y de los módulos de terceros que incluya sin revisar, no solo del
lenguaje.

> **Matiz (ampliación de CyberForge).** Sí hay una diferencia de diseño
> relevante: C y C++ gestionan la memoria **a mano**, y por eso son
> posibles los desbordamientos de búfer o el *use-after-free* (en torno al
> 70 % de los fallos graves de grandes proyectos en C/C++, según Microsoft y
> Google). Los lenguajes con **seguridad de memoria** (Rust, Go, Java, C#,
> Python) eliminan esa familia de fallos, aunque no los de lógica, inyección
> o configuración. Por eso agencias como CISA o la NSA recomiendan migrar a
> ellos el código nuevo cuando sea posible.

### Entornos aislados (*sandbox*)

Para desarrollar y probar hace falta un entorno **aislado y controlado**,
igual para todos los programadores, sin influencias de otros programas ni
riesgo para la producción: un ***sandbox***. El término tiene dos usos:

- en **desarrollo**: el entorno donde se crea y prueba el software;
- en **ciberseguridad**: donde se ejecuta *malware* de forma aislada para
  observar su comportamiento.

### Análisis estático y credenciales en el código

Las herramientas de **análisis estático** (SAST: SonarQube, Bandit,
Semgrep…) revisan el código sin ejecutarlo. Un aviso típico es ***Hard-coded
credentials are security-sensitive*** (regla S2068 de SonarQube): una
contraseña escrita en el código acaba en el repositorio, en las copias y en
manos de cualquiera que lo lea, y cambiarla obliga a modificar y desplegar
el programa.

El ejemplo de la tarea (PHP):

```php
1 <?php
2 require_once 'pdoconfig.php';
3 $servername = "db1";
4 $database = "databasename";
5 $username = "username";
6 $password = "password";
8 try {
9       $conn = new PDO("mysql:host=$host;dbname=$dbname", $username, $password);
```

El analizador marca la **línea 6** (y conviene tratar igual la 5): usuario y
contraseña están escritos en el código. Hay que leerlos de **variables de
entorno** (`getenv('DB_PASSWORD')`), de un fichero de configuración
**fuera** del proyecto y con permisos restringidos (el propio `pdoconfig.php`
podría cumplir ese papel si no se versiona), o de un **gestor de secretos**
(HashiCorp Vault, los de AWS/Azure/GCP).

> **Observación.** `$host` y `$dbname` vienen de `pdoconfig.php`, mientras
> que `$servername` y `$database` (líneas 3 y 4) no se usan: código muerto
> que confunde a quien lo revisa y que un buen análisis estático también
> señala.
