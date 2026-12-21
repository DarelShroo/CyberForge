## Resumen, errores frecuentes y glosario

### Resumen

- **Mínimo privilegio**, **defensa en profundidad** y reducción de la
  **superficie de ataque** son la base de una arquitectura segura.
- **IAM**: cuentas **nominales**, sin cuentas genéricas compartidas,
  **segregación de funciones** y un ciclo de vida completo (**onboarding**,
  cambios y **offboarding** con revocación de credenciales, *tokens* y
  accesos remotos).
- Las medidas son **preventivas**, **detectivas** o **correctivas**.
- *Firewall* (L3/L4) y **WAF** (L7) se complementan; el **IDS** detecta y
  alerta fuera de línea, el **IPS** bloquea en línea.
- **Zero Trust** verifica cada petición (identidad, dispositivo, permisos
  mínimos). **AuthN** = quién eres (401); **AuthZ** = qué puedes hacer (403).

### Errores frecuentes

| Error | Corrección |
|:--|:--|
| Dar permisos de administrador «para que no se queje» | Mínimo privilegio: se amplían solo si se justifican y con fecha de revisión |
| Bloquear la contraseña de un empleado que se va y dar la baja por hecha | Hay que revocar también VPN, claves SSH, *tokens* y sesiones |
| Cuenta «recepcion» compartida por tres turnos | Una cuenta por persona: si no, no hay trazabilidad |
| Pensar que con un IDS ya se bloquean los ataques | El IDS solo alerta; bloquear es función del IPS |
| Confundir 401 y 403 | 401: no autenticado; 403: autenticado sin permiso |
| Creer que el cortafuegos de red frena una inyección SQL | Ve IP y puertos (L3/L4), no el contenido HTTP: hace falta un WAF (L7) y código seguro |
| Poner un IPS en línea sin pensar qué pasa si falla | Hay que decidir *fail-open* o *fail-closed* y dimensionarlo para todo el tráfico |
| Pensar que la defensa en profundidad es «muchos cortafuegos seguidos» | Son capas **distintas** (perímetro, red, sistema, aplicación, datos): si todas son iguales, un mismo fallo las atraviesa todas |

### Glosario

Las definiciones de los términos del tema están en la [biblioteca de conceptos](#/biblioteca), la fuente única de la terminología del curso. Cada ficha incluye la explicación práctica, los conceptos relacionados y los temas donde se estudia:

[ACL](#/biblioteca/conceptos/acl) · [IAM](#/biblioteca/conceptos/iam) · [IDS](#/biblioteca/conceptos/ids) · [IPS](#/biblioteca/conceptos/ips) · [MFA](#/biblioteca/conceptos/mfa) · [Offboarding](#/biblioteca/conceptos/offboarding) · [Onboarding](#/biblioteca/conceptos/onboarding) · [RBAC](#/biblioteca/conceptos/rbac) · [Segregación de funciones](#/biblioteca/conceptos/segregacion-funciones) · [Superficie de ataque](#/biblioteca/conceptos/superficie-ataque) · [WAF](#/biblioteca/conceptos/waf)

### Relación con otros temas

- Estados de la información y CIA+ANT:
  [fundamentos de seguridad](#/asignaturas/foundations/temas/security-fundamentals).
- Capas en las que trabaja cada defensa:
  [modelos OSI y TCP/IP](#/asignaturas/foundations/temas/network-models).
- Aplicación práctica del mínimo privilegio y del *offboarding* en un
  servidor: laboratorio [Integridad, permisos y copias](#/laboratorios/integrity-backup).
