# Seguridad

Las medidas vigentes están en [SECURITY_ARCHITECTURE](../security/SECURITY_ARCHITECTURE.md),
las amenazas en [THREAT_MODEL](../security/THREAT_MODEL.md) y lo no resuelto en
[RESIDUAL_RISKS](../security/RESIDUAL_RISKS.md). Aquí están las reglas para no
estropearlas.

## Cuándo es obligatoria la revisión de seguridad

`security-engineer` interviene **antes** (diseño) y **después** (diff) si el cambio toca:

- `backend/src/auth/`, `backend/src/common/guards/`, `backend/src/common/throttling/`, `backend/src/admin/`;
- `backend/src/laboratories/`, `lab-runner/`, `lab-env/` o las capacidades de una máquina;
- una ruta `@Public()`, CORS, CSRF, CSP, cookies o `TRUST_PROXY`;
- secretos, registro, auditoría o copias;
- `v-html`, el Markdown o cualquier texto de usuario que se muestre;
- puertos, redes, volúmenes o permisos de contenedores.

## Reglas

**Diseño.** Cerrado por defecto: sin sesión no hay ruta, sin política no hay capacidad, sin
Kata no hay laboratorio. Un fallo deniega; no abre una alternativa menos segura.

**Validación.** En el servidor, con un DTO por entrada; los campos no declarados se
rechazan. Lo que valida la interfaz es comodidad.

**Identidad y separación de usuarios.** El usuario sale de `@CurrentUser()`. Toda consulta
de datos personales lleva `userId`. Lo ajeno responde igual que lo inexistente.

**API.** `@RequirePermission` si no es para cualquier alumno. Límite de peticiones en lo
costoso. Los errores no revelan trazas ni si una cuenta existe.

**Sesiones.** Token aleatorio en cookie `HttpOnly`; en la base, solo su hash. Rota al entrar
y se revoca al cambiar la contraseña. Toda escritura pasa por el guard de CSRF.

**Secretos.** Solo por entorno o `NOMBRE_FILE`. Nunca en código, imágenes, órdenes ni
registros. Los agentes no leen `.env`.

**Órdenes y rutas.** El backend no ejecuta órdenes. Los argumentos van en lista, nunca
concatenados. Una ruta derivada de una entrada se valida con un patrón cerrado.

**SQL.** Plantillas etiquetadas; `$queryRawUnsafe` está vetado por ESLint.

**Salida.** `v-html` solo con `inline()` o `paragraphs()`, que escapan, o con HTML generado
del Markdown del repositorio. La CSP es la segunda barrera, no la primera.

**Registro.** Las acciones sensibles se auditan con quién, qué y desde dónde. Nunca con
contraseñas, tokens ni el texto de las evidencias.

**Dependencias.** Se instalan con `npm ci`. Una nueva se justifica: mantenimiento, tamaño,
permisos y alternativa en la biblioteca estándar. CI rechaza avisos altos en producción.

## Laboratorios

El alumno es root dentro de su máquina. Por eso:

- lo que devuelve es hostil: se limita en tamaño y tiempo, se valida y no se siguen redirecciones;
- una máquina por alumno, sin red con el equipo, Internet, la API u otra máquina;
- la imagen, la red y los privilegios los decide `lab-runner`, no el contenido ni la API;
- las capacidades son por laboratorio, en `lab-runner/internal/lab/policy.go`, con su motivo;
- las vulnerabilidades didácticas se quedan dentro.

## Lista OWASP aplicada

| Riesgo | Pregunta en la revisión |
|:--|:--|
| Control de acceso | ¿Qué pasa si cambio el identificador por el de otro? |
| Criptografía | ¿Se inventa algo que ya hace `common/crypto.ts`? |
| Inyección | ¿Llega texto de fuera a SQL, shell, HTML o una expresión regular? |
| Diseño | ¿Qué pasa si el navegador, o la máquina, miente? |
| Configuración | ¿Un valor ausente detiene el arranque o deja algo abierto? |
| Componentes | ¿Hay avisos nuevos? |
| Autenticación | ¿Se puede probar sin límite? ¿Se distingue si la cuenta existe? |
| Integridad | ¿Se confía en algo sin comprobar su origen? |
| Registro | ¿Quedaría rastro de un abuso? |
| SSRF | ¿El servidor abre una dirección que elige el usuario? |

## Pruebas de seguridad

Solo en la pila aislada o la VM desechable. Nada destructivo y nada contra la instancia
real ni equipos de terceros.
