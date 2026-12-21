## Introducción

Este tema cierra el bloque 3 con una aplicación de las funciones hash que
mucha gente conoce de oídas: la **cadena de bloques** y la **prueba de
trabajo** (*Proof of Work*) que usa Bitcoin. No es un tema de
criptomonedas: lo que interesa aquí es cómo un hash encadenado y un
problema costoso de resolver, pero barato de comprobar, permiten detectar
cualquier manipulación de un registro.

La práctica de clase es el **taller colaborativo aceleraCOIN** (ACLC): toda
la clase mina los bloques de una cadena compartida en una hoja de cálculo
EtherCalc, comprueba qué pasa al alterar una transacción y automatiza el
minado con Python.

### Qué vas a aprender

1. Qué es un bloque, cómo se encadena con el anterior y qué es el bloque
   **génesis**.
2. Qué son el **nonce** y la **dificultad**, y por qué el trabajo esperado
   crece como **16^n**.
3. Por qué minar cuesta mucho y **verificar cuesta un solo hash**.
4. Por qué alterar un bloque invalida todos los siguientes (**inmutabilidad**
   práctica) y cuáles son sus límites.
5. A escribir y probar un minero sencillo en Python.

### Prerrequisitos

[Funciones hash](#/asignaturas/foundations/temas/hash-functions): sobre todo
el efecto avalancha, la unidireccionalidad y el uso de `printf '%s'` o
`echo -n` para no añadir un salto de línea.

### Ruta del tema

| Sección | Nivel | Tiempo orientativo |
|:--|:--|:--|
| Hash encadenado y bloque génesis | Fundamental | 20 min |
| Nonce, dificultad y prueba de trabajo | Fundamental y ampliación | 30 min |
| Auditoría de inmutabilidad | Fundamental y avanzado | 20 min |
| Taller aceleraCOIN | Laboratorio | 60 min |

:::laboratorio Práctica 3
El laboratorio [Taller aceleraCOIN](#/laboratorios/aceleracoin-mining)
reproduce las tres fases del taller en una terminal Linux: verificación del
génesis, auditoría de inmutabilidad y minado automatizado.
:::

:::referencia Datos de los ejemplos
Todos los nombres, transacciones y direcciones de este tema son
**ficticios** (`Ana`, `ACLC-DEMO-ANA`…). Las direcciones de ejemplo no
tienen el formato de una dirección real de Bitcoin, a propósito. Todos los
nonces y hashes se han calculado y comprobado.
:::
