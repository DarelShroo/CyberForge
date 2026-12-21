En el **taller aceleraCOIN** (ACLC) de la práctica 3, la clase mina una
cadena de bloques compartida en una hoja EtherCalc. Este laboratorio
reproduce las dos fases que se pueden hacer en una terminal: la
**auditoría de inmutabilidad** y el **minado automatizado** en Python.

### Objetivo

Comprobar por qué una cadena de bloques delata cualquier manipulación y
medir cómo crece el trabajo de la prueba de trabajo con la dificultad.

### Conceptos relacionados

- Hash encadenado, nonce, dificultad y 16^n: [cadena de bloques y prueba de trabajo](#/asignaturas/foundations/temas/proof-of-work).
- Efecto avalancha y `printf '%s'`: [funciones hash](#/asignaturas/foundations/temas/hash-functions).

### Entorno y preparación

Un contenedor Debian aislado, sin Internet, en el que eres `root`:

| Ruta | Contenido |
|:--|:--|
| `/root/aceleracoin/cadena.txt` | Tu copia de la cadena: bloques 0 a 3, dificultad `000` |
| `/root/aceleracoin/cadena-recibida.txt` | La copia que llega de otro nodo |
| `/root/aceleracoin/bloque4.txt` | Datos del bloque que vas a minar |

Cada bloque es una línea
`NUM_BLOQUE|HASH_ANTERIOR|TRANSACCIONES|NOMBRE|DIRECCION|NONCE`, y su hash es
el SHA-256 de esa línea exacta. Los nombres y direcciones son **ficticios**.

:::ampliacion Diferencias con el taller de clase
En clase, la fase 1 se hace en EtherCalc y con la demostración web de
Anders Brownworth, y cada alumno usa su propia dirección pública
generada en `bitaddress.org`. Aquí la cadena está en ficheros y la
dirección es `ACLC-DEMO-ALUMNO`, un valor ficticio que no tiene el formato
de una dirección real: en un laboratorio compartido no hace falta exponer
ninguna dirección propia.
:::

### Procedimiento

1. **Auditoría**: recalcular hashes y enlaces de la copia recibida.
2. **Minado 000**: escribir un minero y sellar el bloque 4.
3. **Minado 0000**: subir la dificultad y comparar intentos y tiempo.
