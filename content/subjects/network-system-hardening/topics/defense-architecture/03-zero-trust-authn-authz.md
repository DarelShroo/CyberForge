## Zero Trust, autenticación y autorización

> El tema [Introducción al bastionado](#/asignaturas/network-system-hardening/temas/introduccion-bastionado)
> desarrolla Zero Trust a partir del material de la unidad BRS01 (principios,
> piezas, ventajas e inconvenientes). Aquí se trabajan los puntos de la clase:
> el contraste con el castillo y el foso y la diferencia entre AuthN y AuthZ.

### Del castillo y el foso a «nunca confiar, verificar siempre»

El **modelo tradicional de castillo y foso** protege un perímetro (el foso:
cortafuegos, VPN) y confía en todo lo que hay dentro (el castillo). Su
debilidad: quien cruza el foso (un atacante con una contraseña robada, un
equipo infectado conectado a la red) se mueve con libertad.

**Zero Trust** elimina la confianza por ubicación: **nunca confiar, verificar
siempre**. Se **verifica cada petición**, también las que vienen de la red
interna, con tres comprobaciones:

1. **Identidad**: quién pide el acceso (usuario o servicio autenticado).
2. **Estado del dispositivo**: desde qué equipo (gestionado, actualizado, sin
   alertas de seguridad).
3. **Permisos mínimos**: si esa identidad necesita ese recurso concreto, y
   solo ese.

### Autenticación (AuthN) y autorización (AuthZ)

Son dos preguntas distintas que se hacen **en este orden**:

| | **Autenticación (AuthN)** | **Autorización (AuthZ)** |
|:--|:--|:--|
| Pregunta | **¿Quién eres?** | **¿Qué puedes hacer?** |
| Comprueba | La identidad | Los permisos sobre un recurso |
| Mecanismos | **Contraseña**, **MFA** (más de un factor), **certificados**, **claves SSH** | **RBAC** (permisos por rol), **ACL** (lista de quién puede qué sobre un recurso), **permisos POSIX** (propietario, grupo y otros: `rwx`) |
| Si falla, en HTTP | **401 Unauthorized**: no se sabe quién eres (falta o es inválida la credencial) | **403 Forbidden**: se sabe quién eres, pero no tienes permiso |

> El nombre del código 401 («*Unauthorized*») confunde: en realidad indica un
> fallo de **autenticación**. El de **autorización** es el 403.

Ejemplo en Linux, con permisos POSIX:

```
$ ls -l /srv/nominas/enero.pdf
-rw-r----- 1 ana rrhh 52133 ene 31 enero.pdf
```

Luis inicia sesión con su clave SSH (**autenticación** correcta), pero no es
`ana` ni pertenece al grupo `rrhh`: al abrir el fichero obtiene *Permission
denied* (**autorización** denegada).

En Zero Trust las dos comprobaciones se repiten **en cada petición**, no solo
al iniciar sesión.
