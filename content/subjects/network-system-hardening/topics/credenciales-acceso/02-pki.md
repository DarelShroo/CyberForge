## Infraestructura de clave pública (PKI)

Una **PKI** es el conjunto de roles, políticas, *hardware*, *software* y
procedimientos para **crear, administrar, distribuir, usar, almacenar y
revocar certificados digitales** y gestionar el cifrado de clave pública.
Se basa en **criptografía asimétrica**: un par de claves, **privada** (solo la
tiene su dueño) y **pública** (la conoce cualquiera).

### Piezas

| Pieza | Función |
|:--|:--|
| **Certificado X.509** | Documento que **vincula una clave pública con una identidad** (persona, servidor, organización), firmado por una CA |
| **CA** (autoridad de certificación) | Comprueba la identidad y **firma** los certificados con su clave privada |
| **RA** (autoridad de registro) | Verifica la identidad del solicitante en nombre de la CA |
| **CA raíz** / **intermedia** | La raíz es autofirmada y está preinstalada en el sistema o navegador; firma intermedias, que firman los certificados finales |
| **CRL** / **OCSP** | Lista de certificados **revocados** / consulta en línea de su estado |

Campos que verás en un certificado: **sujeto** (a quién pertenece),
**emisor** (CA que lo firmó), **validez** (*Not Before* / *Not After*),
**clave pública**, **número de serie**, algoritmo de firma y extensiones como
**subjectAltName** (nombres DNS para los que vale), *basicConstraints*
(`CA:TRUE` solo en las CA) y *keyUsage*.

### Cadena de confianza

El navegador recibe el certificado del servidor, comprueba la **firma** con la
clave pública de la CA emisora y repite hasta llegar a una **raíz de
confianza** de su almacén. Después comprueba **fechas**, **nombre** (el de la
URL debe estar en `subjectAltName`) y **revocación**.

> **Corrección del material (págs. 9-10).** Se dice que la CA «genera el
> certificado para **cifrarlo** con su clave privada» y se pregunta cómo se
> «descifra» al recibirlo. Un certificado **no va cifrado**: es público y la
> CA lo **firma**. El cliente verifica esa firma con la clave pública de la CA,
> que ya tiene en su almacén. Tampoco cifra la conexión «con la clave pública
> del certificado»: en TLS 1.3 la clave de sesión se acuerda con
> Diffie-Hellman efímero y el certificado sirve para **autenticar** al servidor.
> Por último, Symantec ya no es una CA de confianza: los navegadores retiraron
> su confianza en 2018 (su negocio pasó a DigiCert).

### Certificados inválidos

| Mensaje típico | Causa |
|:--|:--|
| *self-signed certificate* | Autofirmado: no hay CA de confianza que lo respalde |
| *certificate has expired* | Fuera de su periodo de validez |
| *hostname mismatch* | El nombre del servicio no está en el certificado |
| *certificate revoked* | La CA lo anuló (p. ej. robo de la clave privada) |
| *unable to get local issuer certificate* | Falta la CA o la intermedia en la cadena |

Si roban la clave privada de un servidor se pide a la CA la **revocación** y
se emite un certificado nuevo con otra clave.

### Usos

Conexiones **TLS** (HTTPS, correo, VPN), **firma electrónica** de documentos
y código, **cifrado** de datos (S/MIME), **autenticación** de personas y equipos
(tarjeta, DNIe, 802.1X con EAP-TLS, clientes VPN) y trámites con las
administraciones públicas.

### Con OpenSSL

```bash
openssl x509 -in cert.pem -noout -subject -issuer -dates -ext subjectAltName
openssl verify -CAfile ca.crt -verify_hostname www.ejemplo.local cert.pem
openssl verify -CAfile ca.crt -CRLfile crl.pem -crl_check cert.pem
echo | openssl s_client -connect servidor:443 -servername www.ejemplo.local
```

Una organización puede tener su **CA interna** para los servicios que solo
usa su personal: basta con distribuir `ca.crt` a sus equipos. Los servicios
públicos usan una CA reconocida (p. ej. Let's Encrypt, gratuita y automatizada).
