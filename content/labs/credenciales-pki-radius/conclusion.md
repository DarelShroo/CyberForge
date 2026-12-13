Has aplicado en un servidor real las piezas de la gestión de credenciales:

- **PKI interna**: una CA (clave privada protegida, `CA:TRUE`) que firma
  certificados de entidad final con el nombre en `subjectAltName` y una
  vigencia corta. Basta con distribuir `ca.crt` a los equipos de la empresa
  para que confíen en todos los servicios internos, sin avisos que el
  personal aprenda a ignorar.
- **Validación de certificados**: un certificado solo es aceptable si su
  cadena llega a una CA de confianza, está en fechas, corresponde al nombre
  del servicio y no está revocado (CRL u OCSP). Cada fallo tiene un mensaje
  distinto en `openssl verify`, igual que en el navegador.
- **RADIUS (AAA)**: cuentas **personales** (trazabilidad: se sabe quién se
  conectó), contraseñas guardadas como *hash*, clientes NAS limitados por
  dirección con secretos aleatorios y `Message-Authenticator` obligatorio.

En producción, además: la clave de la CA raíz se guarda fuera de línea y se
emite desde una CA intermedia; RADIUS se protege con RADIUS/TLS (RadSec) o
dentro de una red de gestión, y las cuentas se toman del directorio (LDAP)
en lugar de un fichero local. La wifi usaría WPA2/WPA3-Enterprise (802.1X con
EAP-TLS o PEAP) contra este servidor.
