## Introducción

El repositorio Git es la **fuente de verdad** de un proyecto: de él salen las
pruebas, los despliegues y las versiones que llegan a los usuarios. Si
alguien puede reescribir su historial, colar una credencial o mover una
etiqueta de versión, todo lo que viene detrás hereda el problema. Este tema
mira Git con ojos de seguridad: cómo garantiza la integridad, dónde no la
garantiza y qué controles hay que añadir para publicar software en el que se
pueda confiar.

El tema [despliegue seguro con DevOps](#/asignaturas/secure-deployment/temas/despliegue-seguro-devops)
presentó Git (estados, ramas, roles, hooks del servidor) y la cadena de
integración y despliegue. Aquí se profundiza en lo que allí se apuntó en una
frase: por qué el control de un `pre-commit` no vale y el de un `pre-receive`
sí, cómo se protege `main` del *force push*, qué hacer con un secreto que ya
está en el historial y cómo se publica una versión firmada.

### Qué vas a aprender

1. Cómo guarda Git los datos (objetos *blob*, *tree*, *commit* y *tag*) y por
   qué cualquier cambio en el historial se nota.
2. A montar un servidor Git propio: repositorio *bare*, cuenta con
   `git-shell` y claves SSH restringidas.
3. Los riesgos del *force push* y del borrado de ramas, y cómo se protegen
   `main` y las etiquetas.
4. La diferencia entre controles locales (`pre-commit`, `pre-push`) y
   centrales (`pre-receive`), y por qué `--no-verify` lo cambia todo.
5. A gestionar secretos: `.gitignore`, `.env`, `.env.example`, detección,
   falsos positivos, rotación y respuesta a una fuga.
6. A publicar una release: versionado semántico, etiquetas anotadas y
   firmadas, artefactos reproducibles y evidencias.

### Conocimientos previos

- Git básico y hooks del servidor:
  [despliegue seguro con DevOps](#/asignaturas/secure-deployment/temas/despliegue-seguro-devops).
- Funciones hash y firma digital:
  [funciones hash](#/asignaturas/foundations/temas/hash-functions) y
  [criptografía aplicada](#/asignaturas/foundations/temas/applied-cryptography).
- SSH con claves y su bastionado:
  [configuración de sistemas](#/asignaturas/network-system-hardening/temas/configuracion-sistemas).

### Ruta del tema

| Sección | Nivel | Tiempo orientativo |
|:--|:--|:--|
| Git por dentro: objetos e integridad | Fundamental y avanzado | 30 min |
| Servidor Git propio por SSH | Fundamental y laboratorio | 25 min |
| Proteger ramas y etiquetas | Fundamental | 25 min |
| Hooks: controles locales y centrales | Fundamental y laboratorio | 30 min |
| Gestión de secretos | Fundamental | 30 min |
| Publicar una versión segura | Fundamental y laboratorio | 30 min |

:::laboratorio
Las actividades 1, 5, 6 y 7 del laboratorio
[aceleraCOIN: de prototipo a release segura](#/laboratorios/aceleracoin-secure-release)
aplican este tema: servidor Git por SSH, rotación del token filtrado, hooks
y release firmada.
:::
