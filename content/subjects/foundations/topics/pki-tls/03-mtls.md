## TLS mutuo (mTLS)

En el TLS habitual **solo el servidor** presenta un certificado: el cliente
sabe con quién habla, pero el servidor no sabe quién es el cliente hasta que
este inicia sesión con una contraseña o un *token*. En el **TLS mutuo**
(mTLS), **los dos** presentan un certificado y se autentican en el propio
saludo.

| | TLS convencional | mTLS |
|:--|:--|:--|
| Certificado del servidor | Sí | Sí |
| Certificado del cliente | No | **Sí**: el servidor lo pide (*CertificateRequest*) y el cliente prueba que tiene su clave privada |
| Autenticación del cliente | Después, en la aplicación (contraseña, *token*) | En la conexión: sin certificado válido, no hay conexión |
| Uso típico | Webs públicas | Comunicación **entre servicios**, API entre empresas, dispositivos IoT, acceso Zero Trust |

### Dónde se usa

- **Microservicios**: en una arquitectura con decenas de servicios internos,
  cada uno tiene su certificado y solo acepta conexiones de los servicios
  autorizados. Las mallas de servicios (*service mesh*, como Istio o
  Linkerd) lo automatizan, emitiendo y renovando certificados de vida muy
  corta.
- **Zero Trust**: no basta con estar «dentro de la red» para ser de
  confianza; cada conexión se autentica. mTLS identifica al dispositivo o al
  servicio, no solo al usuario.
- **API entre organizaciones** (banca, sanidad) y **dispositivos IoT**, que
  se identifican con un certificado instalado en fábrica.

### Ejemplo de laboratorio

Con la CA de la sección anterior se emite también un certificado de
**cliente** y se arranca un servidor que lo exige:

```bash
# Certificado de cliente firmado por la misma CA
openssl req -newkey ed25519 -keyout cli.key -out cli.csr -nodes -subj "/CN=servicio-pedidos"
openssl x509 -req -in cli.csr -CA ca.crt -CAkey ca.key -CAcreateserial -out cli.crt -days 30

# Servidor que EXIGE certificado de cliente (-Verify, en mayúscula)
openssl s_server -accept 127.0.0.1:8443 -cert srv.crt -key srv.key -CAfile ca.crt -Verify 1 -www

# Cliente que presenta su certificado (en otra terminal)
openssl s_client -connect 127.0.0.1:8443 -servername intranet.lab.test \
  -CAfile ca.crt -cert cli.crt -key cli.key -brief </dev/null
# Verification: OK
```

Si el cliente se conecta **sin** su certificado, el servidor corta el saludo
con la alerta `certificate required`.

:::precision mTLS no sustituye a la autorización
mTLS responde a «¿quién eres?», no a «¿qué puedes hacer?». El servicio
`servicio-pedidos` autenticado sigue necesitando reglas que limiten a qué
operaciones puede acceder (mínimo privilegio). Además, la seguridad depende
de proteger las claves privadas de cada servicio y de poder **revocar** o
dejar caducar rápido un certificado comprometido.
:::
