## Modelos de ejecución del software

Según cómo se ejecuta, un lenguaje puede ser:

| Modelo | Qué ocurre | Necesita | Ejemplos |
|:--|:--|:--|:--|
| **Compilado** | El código fuente se transforma **antes** en un binario para una plataforma y arquitectura | Nada más: el ordenador ejecuta el binario | C, C++, Go, Rust, Swift |
| **Interpretado** | Un programa (**intérprete**) lee el código en tiempo de ejecución y lo traduce sobre la marcha | El intérprete instalado | Python, Ruby, PHP, JavaScript |
| **Intermedio** | Se compila a un **lenguaje intermedio** (*bytecode*) que ejecuta una **máquina virtual** | La máquina virtual | Java, Scala, Kotlin (JVM); C# (.NET) |

- Un **compilador** transforma código fuente en código máquina para la
  plataforma y arquitectura elegidas. Algunos, como el de **Go**, compilan
  para otras plataformas desde la propia máquina (*compilación cruzada*:
  `GOOS=windows GOARCH=amd64 go build`).
- Los compilados suelen rendir más; los interpretados son más portables y
  cómodos.

> **Matiz.** La frontera no es tan nítida. CPython, el intérprete habitual
> de Python, **compila** primero el código a *bytecode* (los `.pyc`) y lo
> ejecuta en su máquina virtual: técnicamente es un modelo intermedio. Y la
> JVM o los motores de JavaScript usan compilación **JIT** (*just in time*)
> para acelerar. Lo importante es la idea: ¿hace falta un programa que
> ejecute mi código en el destino?

**Python** se ha convertido en uno de los lenguajes más usados: no rinde
como C o C++, pero tiene una sintaxis clara y muchísimas bibliotecas. El
«zen de Python» (`import this`) resume sus buenas prácticas.

### Autoevaluación del material

- Python es un lenguaje compilado de alto rendimiento → **Falso**: necesita
  intérprete y rinde menos.
- Ruby es interpretado → **Verdadero**.
- Go es compilado y por eso rinde más → **Verdadero**.
- Scala es intermedio (se compila para la JVM) → **Verdadero**.
