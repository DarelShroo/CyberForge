## Entrada basada en formularios

Julián trabaja en la nueva banca en línea de una entidad financiera: una
aplicación **expuesta a Internet** que consulta bases de datos con datos
personales. Su principal puerta de entrada son los **formularios**, y por
eso es también la primera que prueba un atacante.

### Qué es un formulario y por qué es un punto crítico

Un formulario es la vía por la que el usuario **envía datos estructurados**
a la aplicación (nombre, teléfono, contraseña, un comentario) para que los
registre o los procese. Sus elementos habituales son:

| Elemento | HTML | Lo que el servidor recibe |
|:--|:--|:--|
| Caja de texto | `<input type="text">`, `<textarea>` | Texto libre: **el más atacado** |
| Lista de selección / desplegable | `<select>` | Un valor *supuestamente* de la lista |
| Casilla de verificación | `<input type="checkbox">` | Presente o ausente |
| Botón | `<button>`, `<input type="submit">` | Envía el formulario (a veces con nombre y valor) |
| Campo oculto | `<input type="hidden">` | Un valor que el usuario no ve, pero **puede cambiar** |

La idea clave: **todo lo que llega del navegador lo controla el usuario**.
El desplegable solo ofrece tres países, el campo tiene `maxlength="50"` y un
script comprueba el formato del teléfono… pero un atacante no usa el
formulario: envía la petición que quiere con `curl`, con un proxy como Burp
Suite o cambiando el HTML con las herramientas del navegador. Las
restricciones del lado del cliente mejoran la **experiencia de uso**; la
**seguridad** solo puede estar en el servidor.

```bash
# El formulario limita el mensaje a 50 caracteres; la petición no.
curl -X POST http://127.0.0.1:8080/firmar \
     --data-urlencode "nombre=Ana" \
     --data-urlencode "mensaje=$(python3 -c 'print("A"*5000)')"
```

### Ataques de inyección: del lado del servidor y del lado del cliente

Si la aplicación usa lo recibido sin controlarlo, el atacante puede
**inyectar** código para que la aplicación haga algo distinto de lo previsto.
Hay dos familias, que conviene distinguir porque se previenen en sitios
distintos:

| | Inyección del lado del servidor (*server side*) | Inyección del lado del cliente (*client side*) |
|:--|:--|:--|
| Dónde se ejecuta el código inyectado | En el servidor: base de datos, intérprete de órdenes, plantillas, LDAP… | En el **navegador de otros usuarios** |
| Ejemplos | Inyección SQL, de órdenes del sistema, de plantillas (SSTI), LDAP | **XSS** (*Cross-Site Scripting*), inyección HTML |
| Víctima directa | La aplicación y sus datos | El **usuario**: su sesión, sus datos, lo que ve |
| Defensa principal | Consultas **parametrizadas**, API que no interpretan, validación | **Codificar la salida** según el contexto (HTML, atributo, JavaScript, URL), CSP, cookies `HttpOnly` |

Un código revisado a conciencia contra la inyección SQL puede seguir siendo
peligroso para sus usuarios si devuelve sin codificar lo que otro escribió:
eso es un XSS. El caso más grave es el **robo de sesión** (*session
hijacking*): un script inyectado lee la cookie de sesión de la víctima y la
envía al atacante, que la reutiliza para operar como ella (por ejemplo,
ordenar una transferencia).

### Cómo se protege la entrada

1. **Validar** en el servidor que cada dato es lo esperado, con una lista de
   lo permitido (*allow list*) mejor que de lo prohibido: tipo, longitud,
   formato, rango, valores de una lista cerrada. Un campo «teléfono» con
   órdenes del sistema se rechaza.
2. **Normalizar** antes de validar (espacios, mayúsculas, codificación
   Unicode) para que la comprobación vea lo mismo que verá el código.
3. Usar **parámetros dinámicos** (*bind parameters*) con la base de datos:
   la consulta lleva marcadores (`?`, `:nombre`, `@nombre`) y los valores
   viajan aparte, de modo que el dato del usuario nunca se interpreta como
   SQL.
4. **Codificar la salida** al mostrar datos: lo que se valida al entrar no
   protege lo que ya está guardado ni todos los contextos donde se muestra.
5. Rechazar con un mensaje genérico, **registrar** el intento y no devolver
   detalles internos (trazas, consultas).

> **Validar no es higienizar a mano.** Quitar comillas, `<script>` o la
> palabra `OR` se salta con variantes (`<ScRiPt>`, `<img onerror=…>`,
> codificaciones) y rompe datos legítimos («O'Connor», «<3»). Validar decide
> si un dato **se acepta**; codificar decide **cómo se muestra**; parametrizar
> decide **cómo llega a la base de datos**. Las tres cosas son necesarias.

### Ejemplo: validación positiva en Python

```python
import re

NOMBRE = re.compile(r"[A-Za-zÁÉÍÓÚÜÑáéíóúüñªº .'-]{1,40}")

def validar_comentario(nombre: str, mensaje: str) -> str | None:
    """None si es válido; si no, el motivo (para el usuario)."""
    nombre, mensaje = nombre.strip(), mensaje.strip()
    if not NOMBRE.fullmatch(nombre):
        return "Nombre no válido: 1-40 letras, espacios, punto, guion o apóstrofo."
    if not 1 <= len(mensaje) <= 500:
        return "El mensaje debe tener entre 1 y 500 caracteres."
    return None
```

El mensaje admite cualquier carácter (un comentario puede decir «<3» o
«A & B»): **no** se intenta filtrar el HTML aquí; se codifica al mostrarlo.

### Errores habituales

- Confiar en `maxlength`, `required`, `pattern` o en JavaScript como control
  de seguridad.
- Validar en el cliente y no repetirlo en el servidor.
- Usar listas negras de caracteres o palabras.
- Concatenar datos del usuario en consultas, órdenes o plantillas.
- Mostrar el error de la base de datos al usuario: confirma la inyección y
  revela la estructura.
