## Validación de compras integradas en la aplicación

Las plataformas móviles ponen mucho énfasis en evitar **pagos no autorizados**
desde las apps sin que el usuario lo sepa. Hoy se paga con el móvil e incluso
con el reloj, así que todo tiene que estar controlado y el usuario, ser
consciente de lo que paga.

### Qué protege la plataforma

Las **compras integradas** (*in-app purchases*: suscripciones, contenidos,
monedas de un juego) pasan por el sistema de pagos de la tienda (Google Play
Billing, StoreKit en iOS):

- la **confirmación expresa** del usuario, con su autenticación (código,
  huella o cara, contraseña de la cuenta);
- el **canal cifrado** entre el dispositivo y la tienda, para impedir que
  alguien en medio (*Man-in-the-Middle*) lea o altere la operación;
- controles parentales y límites;
- y la emisión de un **comprobante firmado** de cada compra.

Hasta aquí, el pago está protegido. El problema aparece después: **¿quién
decide que el usuario ya tiene premium?**

### El error: confiar en la app

Si la app recibe la respuesta de la tienda y le dice a su servidor «este
usuario ha pagado», el servidor está confiando en un cliente que el atacante
**controla**. Con un móvil rooteado, Frida o una app modificada se puede:

- inventar un recibo («`estado: comprado`») sin pagar;
- reutilizar el recibo legítimo de otra persona o el propio tantas veces
  como se quiera;
- canjear un recibo de **otra app** o de un producto más barato;
- cambiar el producto después de pagar;
- usar el recibo de una compra **reembolsada**.

### La solución: validar en el servidor

El servidor de la app no se fía de lo que dice el cliente: comprueba el recibo
**con la tienda** antes de dar nada.

1. La app compra con el sistema de la tienda y recibe el comprobante (un
   *purchase token* en Google Play; una transacción firmada en formato
   **JWS** en StoreKit 2).
2. La app lo envía a **su** servidor, autenticada con la sesión del usuario.
3. El servidor lo **verifica**:
   - en **iOS**, la **firma JWS** con los certificados de Apple, o consultando
     la **App Store Server API**;
   - en **Android**, consultando la **Google Play Developer API** con el
     token, desde el servidor y con sus propias credenciales.
4. Comprueba que el comprobante corresponde a **su app** (paquete o *bundle
   id*), a un **producto** que existe, que el pago está **completado** (no
   pendiente ni reembolsado), que pertenece al **usuario** que lo presenta y
   que **no se ha usado antes** (identificador del pedido).
5. Solo entonces activa el contenido y lo registra. Para las suscripciones,
   además, escucha las **notificaciones del servidor** de la tienda
   (renovaciones, cancelaciones, reembolsos).

Y la regla de oro: **las comprobaciones se hacen en el servidor**. Lo que
compruebe la app es una ayuda para la experiencia de usuario, no un control
de seguridad. En el laboratorio de esta unidad implantarás exactamente estas
comprobaciones.

> **Sobre el «enlace al uso de MD5»** que cita el material en este apartado:
> un resumen MD5 no sirve para validar un recibo. Cualquiera puede calcular el
> MD5 de un recibo inventado; lo que lo hace fiable es una **firma** o un
> **MAC** con una clave que el atacante no tiene, o la consulta directa a la
> tienda.
