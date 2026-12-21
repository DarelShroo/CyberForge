## HMAC-SHA256

Un hash detecta cambios, pero **cualquiera** puede calcularlo: si un
atacante modifica un mensaje, también puede recalcular su SHA-256. **HMAC**
(*Hash-based Message Authentication Code*) mezcla el mensaje con una **clave
secreta compartida**: solo quien conoce la clave puede producir el valor
correcto.

| | **SHA-256** | **HMAC-SHA256** |
|:--|:--|:--|
| Entrada | Mensaje | Mensaje **y clave secreta** |
| ¿Quién puede calcularlo? | Cualquiera | Solo quien tiene la clave |
| Garantiza | Integridad frente a errores, si la huella llega por un canal de confianza | **Integridad y autenticidad** del origen |
| No repudio | — | **No**: las dos partes tienen la misma clave, cualquiera de ellas pudo generarlo |

```bash
MENSAJE='{"pedido":42,"importe":"19.99"}'
echo -n "$MENSAJE" | sha256sum                                   # cualquiera lo calcula
echo -n "$MENSAJE" | openssl dgst -sha256 -hmac "secreto-compartido"
# SHA2-256(stdin)= 737e12d452ce85c874f2c2de01924944f1379851c59ce8596416baf9b0118732
```

### Webhooks y API

Un ***webhook*** es una petición HTTP que un servicio envía a tu aplicación
cuando ocurre algo (un pago, un *push* en un repositorio). ¿Cómo sabe tu
aplicación que la petición viene de verdad del servicio y no de alguien que
ha descubierto la URL?

1. Al configurar el *webhook*, el servicio y tú acordáis un **secreto**.
2. En cada envío, el servicio calcula el HMAC-SHA256 del cuerpo con ese
   secreto y lo pone en una cabecera (GitHub, por ejemplo, usa
   `X-Hub-Signature-256: sha256=<hmac>`).
3. Tu aplicación recalcula el HMAC del cuerpo **recibido** y lo compara, en
   **tiempo constante**, con el de la cabecera. Si no coinciden, rechaza la
   petición.

```python
import hashlib, hmac

def firma_valida(cuerpo: bytes, cabecera: str, secreto: bytes) -> bool:
    esperado = "sha256=" + hmac.new(secreto, cuerpo, hashlib.sha256).hexdigest()
    return hmac.compare_digest(esperado, cabecera)
```

Otros usos: la firma de peticiones a API en la nube (AWS Signature v4 se
basa en HMAC-SHA256), los JWT firmados con `HS256` y la protección de la
integridad de las *cookies* de sesión.

:::avanzado Por qué no vale SHA-256(secreto + mensaje)
Concatenar la clave y calcular un hash parece equivalente, pero con SHA-256
es vulnerable al **ataque de extensión de longitud**: conociendo el hash de
`secreto + mensaje`, un atacante puede calcular el de `secreto + mensaje +
datos_añadidos` sin conocer el secreto. HMAC aplica el hash dos veces con la
clave preparada de forma distinta y no tiene ese problema. Por eso se usa
HMAC, no una construcción casera.
:::

:::precision HMAC no es cifrado
HMAC no oculta el mensaje: el cuerpo del *webhook* viaja legible (protegido,
en todo caso, por HTTPS). HMAC solo garantiza que **no ha cambiado** y que
viene de **quien conoce el secreto**.
:::
