## Fundamentos de programación

**Caso práctico.** Julián, programador recién incorporado, se siente cómodo
con Python aunque ha trabajado con C y C++. En su primer proyecto, una
aplicación sencilla en la que el rendimiento no importa, duda qué lenguaje
usar y compara:

- **Rendimiento**: un lenguaje **compilado** rinde más que uno
  **interpretado**, pero el binario solo funciona en la plataforma para la
  que se compiló.
- **Facilidad**: los interpretados suelen ser más sencillos, por su mayor
  nivel de abstracción.

Elige Python: programará más rápido, a cambio de que la máquina donde se
ejecute necesite el intérprete.

### Por qué importa en seguridad

Tras la transformación digital, casi todo pasa por aplicaciones. Si están
mal programadas, un atacante puede **controlar el flujo de ejecución** y
alterar o robar información. Este módulo trata del **software**: los
**programas**, es decir, secuencias de instrucciones, entendibles por el
ordenador, con un objetivo concreto (el *hardware* son los componentes
físicos).

### Niveles de los lenguajes

El ordenador solo entiende **binario** (0 y 1). Para programar con
comodidad aparecieron los lenguajes de programación:

| Nivel | Características | Ejemplos |
|:--|:--|:--|
| **Bajo** | Cercanos al binario y a la arquitectura; difíciles de programar | Lenguaje máquina, ensamblador |
| **Alto** | Cercanos al lenguaje humano; hay que traducirlos | C, C++, Python, Go, Java, PHP |

La elección del lenguaje en un proyecto depende de:

- los **requisitos técnicos** de otras piezas de software o hardware con
  las que hay que comunicarse;
- el **plazo de entrega**;
- la **necesidad de rendimiento**.

Y, en seguridad, de algo más: cómo gestiona la **memoria** el lenguaje, la
madurez de sus bibliotecas y la capacidad del equipo para escribir y revisar
código seguro en él (lo verás en el último apartado).

> **Una cita para pensar.** «Si la depuración es el proceso de eliminar
> errores, entonces la programación debe ser el proceso de introducirlos.»
> (Edsger W. Dijkstra)
