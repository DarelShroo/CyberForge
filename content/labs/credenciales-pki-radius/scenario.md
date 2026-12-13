María, responsable de sistemas, ha heredado tres problemas de credenciales en
`srv-intranet-01`:

- La **intranet** (`https://intranet.empresa.local`) usa un certificado
  autofirmado a nombre de `localhost`: los navegadores muestran el aviso de
  «sitio no seguro» y el personal se ha acostumbrado a aceptarlo, que es
  justo lo que aprovecharía un atacante para suplantarla.
- Un **proveedor de pagos** ha enviado varios certificados de su pasarela y
  hay que decidir cuáles son aceptables antes de integrarla.
- La **wifi** de la oficina se autentica contra un servidor **FreeRADIUS** en
  el que todo el mundo usa la cuenta `wifi`, las contraseñas están en claro y
  cualquier dispositivo de cualquier red puede consultarlo con secretos
  triviales.

Tu misión (criterios b–e del RA3): montar una **CA interna** y emitir el
certificado de la intranet, **validar** los certificados recibidos y dejar el
servidor **RADIUS** con cuentas personales, contraseñas en *hash* y solo los
clientes autorizados.

El encargo detallado y las altas aprobadas están en `/root/LEEME.txt`. Trabajas
como `root`; no hay systemd:

- nginx: `nginx -t && nginx -s reload`
- FreeRADIUS: `freeradius -XC` (valida) y `kill $(cat /run/freeradius/freeradius.pid); freeradius` (reinicia)
- Pruebas RADIUS: `radtest <usuario> <contraseña> 127.0.0.1 0 <secreto> 0 127.0.0.1`

Las comprobaciones se conectan de verdad a nginx y a FreeRADIUS, y contrastan tu
informe con la validación de OpenSSL.
