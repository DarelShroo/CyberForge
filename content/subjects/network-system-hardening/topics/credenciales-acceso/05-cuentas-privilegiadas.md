## Gestión de cuentas privilegiadas

En el caso práctico, Francisco y Luis administran con la misma cuenta
`administrador`. Cuando se borran unos ficheros por accidente, el registro
solo dice «administrador»: **no hay trazabilidad**. Principio: ir **de la
máxima restricción a la estrictamente necesaria**.

### Cuentas, grupos y roles

- **Cada persona, su cuenta** y su contraseña (o mejor, su clave o su
  certificado). Las cuentas compartidas solo como excepción, guardadas en una
  bóveda y con registro de quién las usa.
- Los permisos se asignan a **grupos** que representan **roles**, no a
  personas: las personas cambian; los roles, mucho menos.
- **Convención de nombres**: «definir evita errores» (p. ej. `adm-flopez`
  para la cuenta administrativa de `flopez`).
- **Cuenta separada para administrar**: el correo y la navegación se hacen
  con la cuenta normal.

### Atributos de las cuentas

| Atributo | Uso | En Linux |
|:--|:--|:--|
| Horario de inicio de sesión | Limitar cuándo se opera | `pam_time` |
| Equipos desde los que puede entrar | Limitar dónde | `AllowGroups`/`pam_access` |
| **La cuenta expira** | Cuentas temporales (becarios, auditores) | `usermod -e AAAA-MM-DD`, `chage -E` |
| Cambiar la contraseña en el siguiente inicio | Altas y restablecimientos | `chage -d 0` / `passwd -e` |
| La contraseña nunca caduca / el usuario no puede cambiarla | Cuentas de **servicio** | `chage -M -1`; mejor sin contraseña y sin *shell* (`nologin`) |
| Cifrado reversible | **No activarlo nunca** | — |
| De confianza para delegación | Funciones delegadas (copias de seguridad) | `sudo` con órdenes concretas |

En Windows/Active Directory hay grupos de **seguridad** (con identificador
SID, se les dan permisos) y de **distribución** (solo correo, sin permisos), y
**grupos integrados** con derechos predefinidos (Administradores, Operadores
de copia de seguridad…).

### Administración delegada

Repartir la administración evita un «superusuario» para todo. En AD se
delega sobre **unidades organizativas** (OU), organizadas por ubicación,
departamento o tipo de recurso. En Linux, **`sudo`** permite que un grupo
ejecute **solo** las órdenes que necesita:

```
# /etc/sudoers.d/web  (editar con visudo -f)
%web-operadores ALL=(root) /usr/sbin/nginx -t, /usr/sbin/nginx -s reload
```

### Ataques a las cuentas privilegiadas

Una vez dentro, el atacante busca credenciales para **moverse lateralmente**
y **escalar privilegios** hasta el controlador de dominio.

> **Corrección del material (pág. 19).** *Pass the hash* y *pass the ticket*
> **no** son técnicas de *phishing* ni de ingeniería social. Son técnicas de
> **reutilización de credenciales robadas** de la memoria o del disco de un
> equipo ya comprometido: en *pass the hash* el atacante se autentica (NTLM)
> con el ***hash*** de la contraseña, sin conocerla; en *pass the ticket*
> reutiliza un **ticket Kerberos**. El *phishing* suele ser solo la puerta de
> entrada. El material tampoco cita fuente para la cifra de «menos de 48 horas».

Medidas:

- Proteger primero las cuentas de **mayor riesgo**: administradores del
  dominio y **administradores locales**.
- Contraseña de administrador local **distinta en cada equipo** (Windows
  **LAPS**): con la misma en todos, un *hash* robado abre toda la red.
- No iniciar sesión con cuentas privilegiadas en equipos de usuario; niveles
  (*tiering*) de administración; Credential Guard.
- Renombrar o deshabilitar la cuenta de administrador integrada.

### Consecuencias de una gestión ineficaz

Robo de credenciales, propagación de *ransomware*, robo de datos personales,
borrado accidental o intencionado de información y desestabilización de la
infraestructura por cambios hechos por quien no domina el sistema.
