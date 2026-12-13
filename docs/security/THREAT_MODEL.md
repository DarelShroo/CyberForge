# Modelo de amenazas

## Supuestos

- La instancia es pública y quien la usa estudia seguridad ofensiva: se da por
  hecho que intentarán atacarla, también desde una cuenta legítima.
- En su máquina de laboratorio, el alumno **es root** y puede hacer lo que quiera.
- El equipo anfitrión, el proxy inverso y quien administra son de confianza.

## Qué se protege

1. El equipo anfitrión y su red.
2. Cuentas y sesiones.
3. El progreso y las notas: que nadie vea ni altere lo ajeno, ni falsee lo propio.
4. Las soluciones de ejercicios y evaluaciones.
5. La disponibilidad durante la clase.

## Fronteras

| Frontera | Cruza | Control principal |
|:--|:--|:--|
| Internet → API | Cualquiera | Sesión, CSRF, límites, validación |
| Alumno → datos de otro | Alumno con cuenta | El identificador sale de la sesión |
| Laboratorio → API, datos, Internet | Alumno con root en su máquina | Espacios de red sin conexión con nada y cortafuegos en el extremo |
| API → `lab-runner` | API comprometida | Token; solo crea máquinas de configuración fija |
| MicroVM → equipo | Alumno que rompe el núcleo invitado | KVM; QEMU sin privilegios, seccomp y AppArmor |
| `lab-runner` → containerd | `lab-runner` comprometido | Ninguno posterior: equivale a root en el equipo |

## Amenazas

| Amenaza | Mitigación | Riesgo que queda |
|:--|:--|:--|
| Fuerza bruta o contraseñas filtradas | Límites por IP y cuenta, Argon2id, lista de contraseñas comunes | No hay segundo factor |
| Robo de sesión | `HttpOnly`, `__Host-`, CSP, revocación, caducidad | Un equipo compartido con la sesión abierta |
| CSRF, XSS, inyección SQL | Ver [SECURITY](SECURITY.md#peticiones) | Bajo |
| Ver o cambiar datos ajenos | Filtro por usuario en cada consulta, pruebas específicas | Bajo |
| Subir de privilegios | El rol no se acepta en ninguna ruta del alumno; matriz probada rol por ruta | Bajo |
| Hacer trampas en un laboratorio | Las comprobaciones se ejecutan en la máquina del alumno, que es root: **puede falsearlas**. Solo se falsea a sí mismo | Aceptado: no uses los laboratorios como única nota |
| Escapar del laboratorio | MicroVM con núcleo propio; QEMU sin ficheros compartidos, sin privilegios, con seccomp y AppArmor | Un fallo de KVM o de QEMU. Mantén al día el núcleo y Kata, y dedica la VM solo a esto |
| Atacar a un compañero desde el laboratorio | Una red por máquina, sin nada en común | Bajo |
| Llegar a servicios del anfitrión desde el laboratorio | El anfitrión no tiene interfaz ni ruta en esa red | Bajo |
| Leer las respuestas de otros laboratorios en `/labs` | Solo se monta el laboratorio en uso | Las comprobaciones del propio laboratorio sí se pueden leer |
| Agotar recursos | Límites de CPU, memoria, procesos y disco; 8 máquinas a la vez; límite de inicios | Con más de 8 personas a la vez hay que subir `LAB_MAX_ACTIVE` y la memoria |
| Crear cuentas en masa | Límite por IP; registro que se puede cerrar | Sin CAPTCHA: si hay abuso, `CYBERFORGE_REGISTRATION=closed` |
| Dejar fuera a un compañero fallando con su usuario | El límite estricto es por cuenta **y** IP | Desde muchas IP se puede alcanzar el límite de 100 intentos y bloquear el acceso 15 minutos; las sesiones abiertas siguen |
| Falsear la IP | `TRUST_PROXY` solo admite direcciones concretas | Si se configura con una red amplia, vuelve a ser posible |
| Contenido malicioso en `content/` | Solo se publica lo que está en el servidor, tras validarlo | Quien pueda escribir en `content/` controla lo que ven los demás |
| Dependencias comprometidas | Versiones exactas, `npm ci --ignore-scripts`, `npm audit` en CI | Las imágenes base se fijan por versión y no por resumen |
| Perder los datos | Copias verificadas y restauración en una sola transacción | Hay que programarlas y sacarlas del equipo |
| Robo de una copia de seguridad | Permisos 0600 | No van cifradas |

## Matriz STRIDE

Probabilidad y severidad **después** de las medidas. «Prueba» es el fichero que
comprueba la medida; lo que no tiene prueba automática lo dice.

| Id | Componente | STRIDE | Vector | Impacto | Prob. | Sev. | Medida | Prueba |
|:--|:--|:--|:--|:--|:--|:--|:--|:--|
| T01 | Máquina de laboratorio | E | Fallo de KVM o QEMU aprovechado desde la microVM | Control del anfitrión | Muy baja | **Alta** | Kata con QEMU mínimo, sin privilegios, seccomp y AppArmor; VM dedicada y parcheada | `12-kata-isolation` (contención). Ni KVM ni QEMU se han atacado |
| T02 | `lab-runner` | E | Comprometer el único proceso con acceso al motor | Control del anfitrión | Muy baja | **Alta** | Sin red, token, dos parámetros validados, servicio recortado | `12-kata-isolation` |
| T03 | Red de laboratorio | I, E | Conectar con servicios del anfitrión | Servicios internos expuestos | Muy baja | Baja | Espacios de red sin conexión | `12-kata-isolation` |
| T04 | Red de laboratorio | I, T | Alcanzar la máquina de otro alumno | Ver o alterar su trabajo | Muy baja | Baja | Una red por máquina | `11-isolation`, `12-kata-isolation` |
| T05 | API | S, E | Usar la plataforma desde el laboratorio | Saltarse el control de red | Muy baja | Baja | No hay red entre ambos; rechazo por dirección | `12-kata-isolation`, `security.spec` |
| T06 | API | T | Respuestas manipuladas del agente | SSRF, memoria, datos corruptos | Baja | Baja | Sin redirecciones, 2 MB, plazos, formato validado | `labs.spec` |
| T07 | API | E, I | Cambiar identificadores (IDOR) | Datos ajenos | Muy baja | Baja | Identidad solo de la sesión | `security.spec`, `labs.spec` |
| T08 | API | E | Asignarse un rol | Administración | Muy baja | Baja | DTO con lista blanca, matriz rol × ruta | `security.spec`, `admin.spec` |
| T09 | Acceso | S | Fuerza bruta | Robo de cuenta | Baja | Media | Argon2id y límites por cuenta e IP. Sin segundo factor | `limits.spec` |
| T10 | Anfitrión | D | Llenar el disco | Caída total | Baja | Media | Disco de 1 GB de tamaño fijo por máquina | `12-kata-isolation` |
| T11 | Laboratorios | D | Ocupar las 8 plazas con varias cuentas | Nadie más practica | Media | Media | Límite de inicios, caducidad, registro cerrado | Sin prueba: riesgo aceptado |
| T12 | Progreso | T | Falsear la comprobación siendo root | Nota propia falsa | Alta | Media | Ninguna posible con el agente dentro de la máquina | Sin prueba: riesgo aceptado |
| T13 | Contenido | I | Leer respuestas de otros laboratorios | Copiar soluciones | Muy baja | Baja | Disco con un solo laboratorio | `12-kata-isolation` |
| T14 | Auditoría | R, T | Borrar o alterar el rastro | Incidente sin investigar | Muy baja | Media | El rol de la aplicación no puede modificar ni borrar | `security.spec` |
| T15 | Suministro | T | Dependencia o acción de CI alterada | Código ajeno en la plataforma | Baja | Alta | `npm ci` sin guiones, versiones exactas, acciones por hash | CI |

Movimiento lateral desde un laboratorio: no hay red que seguir; solo queda la
frontera de la microVM. Compromiso total: T01 o T02.

## Mejoras posibles

Ver [RESIDUAL_RISKS](RESIDUAL_RISKS.md).
