## Estándares de autenticación y autorización

Cuando una aplicación o un servicio web publica datos que no son públicos,
debe saber **quién** pide y **qué** puede hacer.

| | Autenticación (*AuthN*) | Autorización (*AuthZ*) |
|:--|:--|:--|
| Pregunta | ¿Eres quien dices ser? | ¿Puedes hacer esto con este recurso? |
| Cuándo | Primero | Después, **en cada petición** |
| Resultado típico | Una sesión o un token | Permitir o denegar (403) |
| Fallo típico | Credenciales débiles, fuerza bruta, sesión robada | **Control de acceso roto** (OWASP A01): un usuario lee o modifica lo de otro |

La autorización no se comprueba solo al entrar ni solo en el menú que ve el
usuario: cada petición al servidor debe verificar los permisos. Ocultar el
botón «Borrar» a quien no es moderador no impide que alguien envíe
`POST /moderar/borrar?id=7` directamente.

### Roles: mínimo privilegio con modularidad

Para no asignar permisos usuario a usuario se agrupan en **roles**
(*RBAC, Role-Based Access Control*): «cliente», «gestor», «moderador»,
«administrador». Cada usuario recibe el rol que necesita (**mínimo
privilegio**) y el código comprueba el rol o, mejor, el **permiso** concreto:

```python
PERMISOS = {"cliente": {"ver_cuenta"}, "gestor": {"ver_cuenta", "aprobar_prestamo"}}

def autorizar(usuario, permiso):
    if usuario is None:
        raise NoAutenticado()          # 401
    if permiso not in PERMISOS.get(usuario.rol, set()):
        raise Prohibido()              # 403
```

Además del rol, muchas acciones exigen comprobar la **propiedad** del recurso
(«la cuenta 1234 es de este cliente»). Si no, aparece el fallo IDOR
(*Insecure Direct Object Reference*): cambiar el número de la URL da acceso a
la cuenta de otro.

### Mecanismos estándar

| Mecanismo | Cómo funciona | Cuándo usarlo | Precauciones |
|:--|:--|:--|:--|
| **Basic Auth** (RFC 7617) | Cabecera `Authorization: Basic base64(usuario:contraseña)` en cada petición | Servicios internos o datos con pocas restricciones; REST o SOAP | Base64 **no es cifrado**: solo sobre HTTPS; sin cierre de sesión ni protección frente a fuerza bruta propia |
| **Certificados de cliente (TLS mutuo, mTLS)** | En el saludo TLS el cliente presenta su certificado y el servidor lo valida contra su CA | Servicio a servicio, API entre empresas | Gestión de certificados (emisión, caducidad, revocación); incómodo para personas |
| **JWT** (*JSON Web Token*, RFC 7519) | Token firmado (`cabecera.carga.firma`) con *claims* (`sub`, `exp`, `roles`); el servidor verifica la firma sin consultar una base de datos | API REST, aplicaciones de una página, microservicios | Rechazar `alg: none`, fijar el algoritmo esperado, caducidad corta, **no** guardar datos sensibles en la carga (va en Base64, no cifrada) |
| **OAuth 2.0** (RFC 6749) | Protocolo de **autorización delegada**: un servidor de autorización emite *access tokens* para que una aplicación actúe en nombre del usuario | «Permitir que esta app lea tu calendario», API públicas | Usar el flujo *authorization code* con **PKCE**; OAuth 2.0 por sí solo **no** autentica |
| **OpenID Connect** | Capa de **autenticación** sobre OAuth 2.0: añade el *ID token* (un JWT con la identidad) | «Entrar con…», inicio de sesión único (SSO) | Validar emisor, audiencia, caducidad y *nonce* |

> **Corrección al material.** El material dice que OAuth 2.0 deja la
> autenticación «fuera del alcance» y que cada implementación la resuelve a
> su manera. Es cierto para OAuth 2.0, pero la forma estándar de autenticar
> sobre OAuth 2.0 es **OpenID Connect**; construir una autenticación propia
> encima de *access tokens* es un error clásico. OAuth 1.0a está en desuso.

### REST y SOAP

| | REST | SOAP |
|:--|:--|:--|
| Qué es | Estilo de arquitectura sobre HTTP (recursos, verbos `GET`/`POST`/`PUT`/`DELETE`) | Protocolo de mensajes XML con un contrato (WSDL) |
| Formato | Normalmente JSON | XML (sobre HTTP u otros transportes) |
| Seguridad habitual | HTTPS + tokens (OAuth 2.0, JWT), claves de API | HTTPS + **WS-Security** (firma y cifrado en el propio mensaje) |
| Riesgos típicos | Control de acceso roto en cada recurso, exposición de datos de más | Inyección XML y **XXE** (entidades externas), mensajes enormes |

Los dos admiten Basic Auth y certificados. Lo importante no es el estilo sino
que **toda** petición se autentique y se autorice en el servidor.

### Errores habituales

- Comprobar permisos solo en la interfaz (ocultar botones).
- Confiar en un campo enviado por el cliente (`rol=admin`, `es_admin=1`).
- Tokens JWT sin caducidad o firmados con una clave débil compartida.
- Mensajes de error que distinguen «usuario inexistente» de «contraseña
  incorrecta»: facilitan enumerar cuentas.
