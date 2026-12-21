## Introducción

El bloque 3 trata de las herramientas matemáticas que sostienen la
confidencialidad, la integridad y la autenticidad: hashes, cifrado, firmas y
certificados. Este primer tema empieza por la pieza más sencilla y más
usada: la **función hash**. Con ella se verifican descargas, se guardan
contraseñas, se firman documentos y se encadenan bloques.

### Qué vas a aprender

1. A distinguir **codificar**, **calcular un hash** y **cifrar**, que se
   confunden a menudo.
2. Las cinco propiedades de una función hash criptográfica.
3. Por qué MD5 ya no sirve para seguridad y SHA-256 sí.
4. A calcular y verificar hashes en Linux, Git Bash y PowerShell, y por qué
   `echo -n` importa.
5. Cómo se guardan bien las contraseñas: sal, *pepper* y funciones de
   derivación como Argon2id.

### Prerrequisitos

Los estados de la información y la tríada CIA de
[fundamentos de seguridad](#/asignaturas/foundations/temas/security-fundamentals).
Manejo básico de la terminal.

### Ruta del tema

| Sección | Nivel | Tiempo orientativo |
|:--|:--|:--|
| Codificación, hash y cifrado | Fundamental | 20 min |
| Propiedades de las funciones hash | Fundamental | 20 min |
| MD5 frente a SHA-256 | Fundamental y ampliación | 20 min |
| Hashes en la consola | Laboratorio | 30 min |
| Contraseñas: sal, *pepper* y KDF | Fundamental y avanzado | 35 min |

:::laboratorio Práctica 2
El laboratorio
[Criptografía práctica](#/laboratorios/practical-cryptography) recorre
los retos de este tema y de los dos siguientes en una terminal Linux real.
:::
