## Nonce, dificultad y prueba de trabajo

### El problema que resuelve el minero

Calcular el hash de un bloque es inmediato. Para que añadir bloques
**cueste**, la red exige que el hash cumpla una condición difícil de
alcanzar por azar: en aceleraCOIN, que **empiece** por un número
determinado de ceros hexadecimales. Esa condición es la **dificultad**.

Como el hash es impredecible (efecto avalancha), no hay forma de calcular
qué entrada da un hash con ceros al principio. Solo queda probar: el
minero cambia el **nonce** (`0`, `1`, `2`…) y recalcula el hash hasta que
uno cumple la condición. Encontrarlo demuestra que se ha hecho un trabajo
de cálculo: eso es la **prueba de trabajo** (*Proof of Work*, PoW).

```text
3|000997…2138|David->Ana:1;Elena->Bruno:3;|Carla|ACLC-DEMO-CARLA|0      → be3e…  ✗
3|000997…2138|David->Ana:1;Elena->Bruno:3;|Carla|ACLC-DEMO-CARLA|1      → 1574…  ✗
…
3|000997…2138|David->Ana:1;Elena->Bruno:3;|Carla|ACLC-DEMO-CARLA|15555  → 0004a5…  ✓
```

:::precision Los ceros van al principio
La condición es que el hash **empiece** por los ceros (`startswith` en
Python). Un hash que termina en `000` o que contiene `000` en medio no
cumple la dificultad. Es un error habitual al programar el minero.
:::

### Por qué el trabajo crece como 16^n

Cada carácter hexadecimal de un hash SHA-256 puede tomar 16 valores con la
misma probabilidad. La probabilidad de que un intento empiece por *n*
ceros es, por tanto, **1/16^n**, y el número **esperado** de intentos es
**16^n**:

| Dificultad | Probabilidad por intento | Intentos esperados |
|:--|:--|--:|
| `0` | 1/16 | 16 |
| `00` | 1/256 | 256 |
| `000` | 1/4.096 | 4.096 |
| `0000` | 1/65.536 | 65.536 |
| `00000` | 1/1.048.576 | 1.048.576 |

Cada cero adicional **multiplica por 16** el trabajo esperado. Es un
crecimiento exponencial: con pocos ceros más, el problema pasa de
milisegundos a años.

### Lo que se mide en la práctica

Bloque 3 de la cadena de demostración, minado con el script de Python del
taller en un portátil (un solo núcleo):

| Dificultad | Nonce ganador | Intentos | Esperados (16^n) | Tiempo |
|:--|--:|--:|--:|--:|
| `000` | 15.555 | 15.556 | 4.096 | 0,007 s |
| `0000` | 115.253 | 115.254 | 65.536 | 0,045 s |
| `00000` | 1.444.199 | 1.444.200 | 1.048.576 | 0,56 s |

Dos lecturas:

- Los intentos reales **no coinciden** con los esperados, y no tienen por
  qué: es un proceso aleatorio. 16^n es la **media** sobre muchos bloques.
  Un bloque concreto puede salir con mucha suerte o con muy poca (aquí, con
  `000` hicieron falta casi cuatro veces más intentos de la media).
- La velocidad ronda los **2,5 millones de hashes por segundo**. El doble de
  potencia de cálculo reduce el tiempo **a la mitad**, pero un cero más lo
  **multiplica por 16**.

Los tiempos dependen del equipo: los tuyos serán distintos. Los nonces y
los hashes, en cambio, son siempre los mismos para los mismos datos.

### Minar es caro, verificar es barato

Esta asimetría es la clave del sistema:

- **Minar** el bloque 3 con `0000` costó 115.254 hashes.
- **Verificar** que es válido cuesta **un solo hash**: se recalcula el SHA-256
  de la línea y se comprueba que empieza por `0000`.

Cualquiera puede comprobar en un instante el trabajo que otro ha tardado
mucho en hacer. Es la misma idea que hace segura una contraseña bien
guardada, pero al revés: allí se quiere que **probar** candidatas sea caro
para el atacante; aquí se quiere que **producir** bloques sea caro para
quien intente reescribir la historia.

### Por qué cada minero tiene un nonce distinto

En el taller, todos minan el mismo bloque al mismo tiempo, pero cada uno
incluye su propio `NOMBRE` y su `DIRECCION`. Al cambiar los datos, cambia
el problema: el nonce válido de Ana no sirve para Bruno. Gana quien
encuentra **antes** un nonce válido para **sus** datos y lo publica en la
hoja compartida. A partir de ese momento, todos pasan al bloque siguiente,
que enlaza con el hash ganador.

En Bitcoin ocurre lo mismo: cada minero pone su dirección en la
transacción que le paga la recompensa, así que cada uno resuelve un
problema distinto.

:::ampliacion La prueba de trabajo real
- En Bitcoin la dificultad no se expresa en ceros, sino como un **objetivo**
  numérico (*target*): el hash, leído como número, tiene que ser menor que
  ese objetivo. Los ceros iniciales son una consecuencia; hoy los hashes de
  bloque empiezan por unos 19 ceros hexadecimales.
- La red **reajusta la dificultad** cada 2.016 bloques (unas dos semanas)
  para que salga un bloque cada **10 minutos** de media, con independencia
  de cuánta potencia se sume a la red.
- El nonce de la cabecera tiene 32 bits (unos 4.300 millones de valores) y
  se agota enseguida: los mineros cambian también la marca de tiempo y un
  campo de la transacción de recompensa (*extra nonce*).
- Se mina con **ASIC**, circuitos diseñados solo para calcular SHA-256d.
  La red en conjunto calcula del orden de 10^20 hashes por segundo, y el
  consumo eléctrico de la minería es su crítica más conocida.
- Por eso otras cadenas usan **prueba de participación** (*Proof of
  Stake*): quien valida bloques no gasta cálculo, sino que inmoviliza
  moneda como garantía y la pierde si hace trampa. Ethereum pasó de PoW a
  PoS en septiembre de 2022.
:::
