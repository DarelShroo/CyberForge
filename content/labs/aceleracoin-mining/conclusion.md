Has visto las dos caras de la prueba de trabajo: **producir** un bloque
cuesta miles de intentos y **comprobarlo** cuesta un solo hash.

### Solución comentada

1. **Auditoría.** `diff` muestra que el bloque 2 de la copia recibida dice
   `Carla->David:9;` en lugar de `1` y que su nonce es otro (3776). Quien lo
   manipuló volvió a minarlo: su hash, `00064c9d…`, empieza por `000` y su
   enlace con el bloque 1 es correcto. Pero el bloque 3 sigue guardando el
   hash **antiguo** del 2 (`000997…`): ese es el primer enlace roto. Para
   ocultarlo habría que volver a minar también el 3 y todos los siguientes,
   más rápido que el resto de la red.
2. **Minado 000.** Con el hash del bloque 3 (`0004a5f2…`) y nonces desde 0, el
   primero válido es **2754**: 2.755 intentos, menos de los 4.096 esperados.
3. **Minado 0000.** El primero válido es **92848**: 92.849 intentos, más de
   los 65.536 esperados. Son medias: cada bloque concreto varía. Un cero más
   multiplica por 16 el trabajo esperado.

Un minero mínimo:

```python
import hashlib, itertools
lineas = open('/root/aceleracoin/cadena.txt', encoding='utf-8').read().splitlines()
anterior = hashlib.sha256(lineas[3].encode()).hexdigest()
base = f'4|{anterior}|Elena->Ana:2;Bruno->David:1;|alumno|ACLC-DEMO-ALUMNO|'
for nonce in itertools.count():
    if hashlib.sha256((base + str(nonce)).encode()).hexdigest().startswith('0000'):
        print(base + str(nonce), 'intentos:', nonce + 1)
        break
```

### Respuestas a las preguntas de comprobación

1. Cambiar un carácter cambia todo el hash (efecto avalancha) y rompe el
   enlace con el bloque siguiente.
2. Volver a minar un bloque no basta: hay que rehacer todos los posteriores.
3. Doble potencia de cálculo reduce el tiempo a la mitad; un cero más lo
   multiplica por 16.

### Para profundizar

- [Ataque del 51 % y límites de la inmutabilidad](#/asignaturas/foundations/temas/proof-of-work).
