## CVE-2018-7600: Drupalgeddon2

**CVE-2018-7600**, conocida popularmente como
[Drupalgeddon2](#/biblioteca/conceptos/drupalgeddon2), es una vulnerabilidad
de [Drupal](#/biblioteca/conceptos/drupal) 7 y 8 publicada en marzo de 2018.
Es el caso de estudio de este tema porque es, verificado contra la ejecución
real, el vector de acceso inicial de DC-1.

### Qué es, a nivel técnico

El motor de formularios de Drupal (*Form API*) construye internamente
**arrays de render**: estructuras de datos que describen cómo se dibuja cada
elemento de un formulario. Algunas claves de esas estructuras, las que
empiezan por `#`, controlan propiedades especiales (qué función procesa el
valor, qué *callback* se ejecuta). El fallo está en que, en ciertos puntos de
entrada, Drupal no distinguía con suficiente cuidado los datos enviados por
el usuario de las propiedades internas del array de render: un atacante podía
inyectar claves `#`-prefijadas en una petición normal y hacer que Drupal
ejecutara, como parte del procesado del formulario, una función arbitraria con
los argumentos que el atacante eligiera. El resultado es **ejecución remota
de código (**[RCE](#/biblioteca/conceptos/rce)**) sin necesidad de estar
autenticado**: no hace falta usuario, contraseña ni sesión previa.

Según la clasificación de NVD, el [CWE](#/biblioteca/conceptos/cwe) asociado a
CVE-2018-7600 es **CWE-20 (validación de entrada inadecuada)**: la causa raíz
es, precisamente, no distinguir datos de control de datos de usuario antes de
procesarlos.

### Versiones afectadas y requisitos

- Drupal **7.x anterior a 7.58** y Drupal **8.x anterior a 8.3.9 / 8.4.6 /
  8.5.1**, según la rama.
- No requiere autenticación ni ningún módulo opcional: el formulario
  vulnerable forma parte del núcleo accesible públicamente (por ejemplo, el
  formulario de recuperación de cuenta en `/user/password`).
- Requiere que el sitio sea alcanzable por HTTP/HTTPS y que no se haya
  aplicado el parche de seguridad correspondiente ni un control compensatorio
  (regla de WAF específica, por ejemplo).

### Un check no concluyente no prueba que el sistema sea seguro

Comprobar la versión en `CHANGELOG.txt` o en las cabeceras HTTP es un
**indicio**, no una prueba definitiva: el fichero puede estar desactualizado,
ausente o manipulado, y las cabeceras pueden ocultarse. Que esa comprobación
no dé una versión clara **no significa que el objetivo esté parcheado**: solo
significa que ese indicio concreto no es concluyente. La única forma de saber
si el vector funciona es **validarlo**, no leer un número de versión.

:::avanzado De dónde viene el nombre
«Drupalgeddon» es el apodo que la comunidad dio a CVE-2014-3704 (la primera
vulnerabilidad grave y masiva de este tipo en Drupal); «Drupalgeddon2» marca
la segunda ronda de impacto similar, con CVE-2018-7600. Ambas comparten la
gravedad y el alcance, no la causa técnica exacta.
:::
