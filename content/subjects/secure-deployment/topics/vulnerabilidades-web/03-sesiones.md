## Gestión de la sesión y ataques a la autenticación

> **Ampliación de CyberForge.** Los contenidos oficiales de la unidad
> incluyen «robo de sesión, ataque por fuerza bruta, *sniffing*, propagación
> en URL, servidores compartidos y métodos de prevención», pero el material
> de la unidad no los desarrolla. Esta sección los cubre porque los evalúan
> los criterios c) y g) del RA3.

HTTP no tiene memoria: cada petición es independiente. Tras el inicio de
sesión, la aplicación entrega un **identificador de sesión** (normalmente en
una cookie) y el navegador lo envía en cada petición. Quien tenga ese
identificador **es** el usuario para la aplicación, sin necesidad de la
contraseña. Por eso la sesión es un objetivo tan valioso como las
credenciales.

### Ciclo de vida seguro de una sesión

1. **Crear** el identificador en el servidor con un generador criptográfico
   (128 bits de entropía o más: `secrets.token_urlsafe(32)`), nunca a partir
   del usuario, la hora o un contador.
2. **Regenerarlo** al iniciar sesión y al cambiar de privilegios: evita la
   **fijación de sesión** (el atacante «regala» a la víctima un identificador
   que ya conoce).
3. **Transportarlo** solo en una cookie con atributos de seguridad (tabla
   siguiente), nunca en la URL.
4. **Caducarlo** por inactividad y por tiempo absoluto.
5. **Invalidarlo en el servidor** al cerrar sesión (borrar la cookie no basta
   si el servidor sigue aceptando el identificador).

### Atributos de la cookie de sesión

| Atributo | Qué hace | Contra qué protege |
|:--|:--|:--|
| `HttpOnly` | JavaScript no puede leer la cookie (`document.cookie` no la muestra) | Robo de la sesión mediante **XSS** |
| `Secure` | Solo se envía por HTTPS | **Sniffing** en redes inseguras, degradación a HTTP |
| `SameSite=Lax` o `Strict` | No se envía en peticiones iniciadas desde otros sitios (`Lax` la permite en la navegación normal con `GET`) | **CSRF** (*Cross-Site Request Forgery*) |
| `Path=/`, sin `Domain` | Limita a qué rutas y (sub)dominios se envía | Fugas a otras aplicaciones del mismo dominio |
| `Max-Age` / `Expires` | Caducidad en el navegador | Sesiones eternas en equipos compartidos |
| Prefijo `__Host-` | Obliga a `Secure`, `Path=/` y sin `Domain` | Sobrescritura de la cookie desde un subdominio |

```http
Set-Cookie: __Host-sesion=Qm9i…; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=1800
```

### Ataques y cómo se previenen

| Ataque | Cómo funciona | Prevención |
|:--|:--|:--|
| **Robo de sesión** (*session hijacking*) | El atacante obtiene el identificador: XSS, red sin cifrar, registros, malware | `HttpOnly`, `Secure`, HTTPS + HSTS, CSP, regenerar y caducar |
| **Fijación de sesión** | Fuerza a la víctima a usar un identificador conocido y espera a que inicie sesión | Regenerar el identificador al autenticar |
| **Fuerza bruta** | Prueba muchas contraseñas contra una cuenta | Limitar intentos por cuenta e IP con retardo creciente o bloqueo temporal, CAPTCHA tras varios fallos, MFA, avisos |
| ***Credential stuffing*** | Prueba pares usuario/contraseña filtrados en otros sitios | MFA, detección de contraseñas filtradas (listas tipo Have I Been Pwned), límites de intentos |
| **Rociado de contraseñas** (*password spraying*) | Una contraseña común contra muchas cuentas: no dispara el bloqueo por cuenta | Límites por IP y globales, política de contraseñas, MFA |
| ***Sniffing*** | Captura del tráfico en una red compartida o comprometida | Todo por **HTTPS**, HSTS, cookies `Secure` |
| **Propagación en URL** | El identificador va en la URL (`;jsessionid=…`, `?sid=…`): queda en el historial, en los registros del servidor y del proxy y en la cabecera `Referer` hacia otros sitios | Solo cookies; desactivar la reescritura de URL; `Referrer-Policy` |
| **Servidores compartidos** | En un alojamiento compartido otros clientes del mismo servidor pueden leer las sesiones guardadas en un directorio común (`/tmp`) o atacar desde el mismo dominio | Directorio de sesiones propio con permisos restrictivos, aislamiento por usuario, dominios separados |

### Limitar los intentos de inicio de sesión

Un límite razonable sigue la recomendación de NIST SP 800-63B: como mucho
**100 fallos consecutivos por cuenta**, con retardos crecientes antes; muchas
aplicaciones usan umbrales más bajos (5-10 fallos en 15 minutos) con un
bloqueo temporal, no permanente (un bloqueo permanente permite a cualquiera
bloquear cuentas ajenas: denegación de servicio). Lo importante es que:

- el límite se aplique **antes** de comprobar la contraseña (si no, el
  atacante sigue probando y solo cambia la respuesta);
- se cuente **por cuenta** y, aparte, **por origen**;
- la respuesta no revele si el usuario existe;
- quede **registrado** para que el SOC lo vea.

```python
def bloqueado(bd, usuario, maximo=5, ventana=300):
    n = bd.execute("SELECT COUNT(*) FROM intentos WHERE usuario = ? "
                   "AND fecha > strftime('%s','now') - ?", (usuario, ventana)).fetchone()[0]
    return n >= maximo
```
