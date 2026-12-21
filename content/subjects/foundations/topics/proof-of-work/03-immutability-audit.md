## Auditoría de inmutabilidad

### El experimento

En la fase 2 del taller se cambia **un solo carácter** de una transacción
ya minada y se observa qué ocurre. En la cadena de demostración, el
bloque 2 decía que Carla pagaba 1 ACLC a David; se cambia por 9:

```text
Original: 2|0007f3…5048|Bruno->Carla:2;Carla->David:1;|Bruno|ACLC-DEMO-BRUNO|6261
Alterado: 2|0007f3…5048|Bruno->Carla:2;Carla->David:9;|Bruno|ACLC-DEMO-BRUNO|6261
```

| | Hash del bloque 2 |
|:--|:--|
| Original | `000997260563f2914ae6ec11a9786bf7560f6f9fa47c5663593725dbf95d2138` |
| Alterado | `6b5061020736e86d32c5ce7841978c98c83e77efcb9ce1e559a923ef30856525` |

Pasan dos cosas:

1. **El bloque alterado deja de ser válido.** Por el efecto avalancha, el
   hash cambia por completo y ya no empieza por `000`.
2. **El enlace con el bloque siguiente se rompe.** El bloque 3 guarda en
   `HASH_ANTERIOR` el hash **original** del bloque 2 (`000997…`), que ya no
   coincide con el nuevo. El bloque 3, y todos los posteriores, quedan
   descolgados.

<figure class="diagram"><svg viewBox="0 0 640 200" role="img" aria-labelledby="ia-t ia-d"><title id="ia-t">Efecto de alterar un bloque</title><desc id="ia-d">Los bloques 0 y 1 siguen válidos. El bloque 2, alterado, tiene un hash que ya no cumple la dificultad. El bloque 3 apunta al hash antiguo del bloque 2, así que el enlace está roto y queda inválido.</desc><rect class="box" x="10" y="40" width="130" height="90" rx="6"/><text x="75" y="66" text-anchor="middle" class="t-title">Bloque 0</text><text x="75" y="96" text-anchor="middle" class="t-accent">válido</text><rect class="box" x="170" y="40" width="130" height="90" rx="6"/><text x="235" y="66" text-anchor="middle" class="t-title">Bloque 1</text><text x="235" y="96" text-anchor="middle" class="t-accent">válido</text><rect class="box-danger" x="330" y="40" width="130" height="90" rx="6"/><text x="395" y="66" text-anchor="middle" class="t-title">Bloque 2</text><text x="395" y="90" text-anchor="middle" class="t-small">David:1 → David:9</text><text x="395" y="112" text-anchor="middle" class="t-danger t-mono">6b5061… ✗</text><rect class="box-warn" x="490" y="40" width="140" height="90" rx="6"/><text x="560" y="66" text-anchor="middle" class="t-title">Bloque 3</text><text x="560" y="90" text-anchor="middle" class="t-small">anterior: 000997…</text><text x="560" y="112" text-anchor="middle" class="t-danger">no enlaza ✗</text><line class="line-accent" x1="140" y1="85" x2="170" y2="85"/><line class="line-accent" x1="300" y1="85" x2="330" y2="85"/><line class="line-danger" x1="460" y1="85" x2="490" y2="85"/><text x="320" y="170" text-anchor="middle" class="t-muted">Un cambio invalida el bloque y todos los que vienen detrás</text></svg><figcaption>Alterar el bloque 2 rompe su prueba de trabajo y el enlace con el bloque 3.</figcaption></figure>

### ¿Y si el atacante vuelve a minar?

Un atacante podría volver a minar el bloque 2 alterado. Con `000` le basta
con 3.777 intentos:

```text
2|0007f3…5048|Bruno->Carla:2;Carla->David:9;|Bruno|ACLC-DEMO-BRUNO|3776
→ 00064c9d563fdb26a6d5db48589f78c865e2f164a0def39fc83486ed3fcb4e7e  ✓
```

Pero eso no basta: el bloque 3 sigue apuntando a `000997…`, así que
también tiene que **volver a minar el bloque 3**, y el 4, y todos los
siguientes. Y mientras lo hace, el resto de la red sigue añadiendo
bloques a la cadena legítima.

### La regla de la cadena con más trabajo

Cuando hay dos versiones de la cadena, los nodos aceptan la que acumula
**más trabajo** (en la práctica, la más larga con la misma dificultad).
Para imponer su versión, el atacante tiene que rehacer todos los bloques
desde el alterado y, además, **adelantar** a la red. Solo lo consigue de
forma sostenida si controla más potencia de cálculo que todos los demás
juntos: es el **ataque del 51 %**.

Por eso la inmutabilidad de una cadena de bloques es **práctica**, no
absoluta: alterar el pasado no es imposible, solo extraordinariamente
caro. Y cuanto más profundo está un bloque, más caro es cambiarlo. En
Bitcoin es habitual esperar unas **seis confirmaciones** (seis bloques
encima) antes de dar por firme un pago grande.

:::avanzado Límites que conviene tener claros
- **Basura dentro, basura fuera.** La cadena garantiza que nadie ha
  modificado lo que se escribió, no que lo escrito sea verdad.
- **Cadenas pequeñas, poca seguridad.** Con poca potencia total en la red,
  alquilar la suficiente para un ataque del 51 % puede ser barato. Varias
  criptomonedas pequeñas han sufrido reorganizaciones de este tipo.
- **Las claves siguen siendo el punto débil.** La mayoría de los robos de
  criptomonedas no rompen la cadena: roban claves privadas mediante
  phishing, malware o fallos de las plataformas de intercambio.
:::

### La misma idea fuera de las criptomonedas

El hash encadenado, sin necesidad de minar, se usa en muchos sistemas de
seguridad:

| Uso | Cómo aplica el encadenamiento |
|:--|:--|
| Git | Cada *commit* incluye el hash de su padre: cambiar un *commit* antiguo cambia todos los hashes posteriores |
| Registros de auditoría | Cada entrada incluye el hash de la anterior; borrar o editar una entrada rompe la cadena y se detecta |
| Transparencia de certificados | Los registros públicos de certificados TLS son árboles de Merkle a los que solo se pueden añadir entradas |

### Verificar una cadena con un script

Este verificador lee un bloque por línea y comprueba los enlaces y la
dificultad. Es el mismo trabajo que hace cada nodo de la red al recibir
bloques:

```python
#!/usr/bin/env python3
"""Verifica una cadena aceleraCOIN: un bloque por línea."""
import hashlib
import sys

DIFICULTAD = "000"
anterior = "0" * 64
with open(sys.argv[1], encoding="utf-8") as f:
    for num, linea in enumerate(f):
        linea = linea.rstrip("\n")
        campos = linea.split("|")
        h = hashlib.sha256(linea.encode("utf-8")).hexdigest()
        if len(campos) != 6:
            print(f"bloque {num}: formato incorrecto"); sys.exit(1)
        if campos[1] != anterior:
            print(f"bloque {num}: ROTO, no enlaza con el bloque anterior"); sys.exit(1)
        if not h.startswith(DIFICULTAD):
            print(f"bloque {num}: ROTO, su hash {h[:12]}… no cumple la dificultad"); sys.exit(1)
        print(f"bloque {num}: OK {h[:12]}…")
        anterior = h
print("cadena íntegra")
```

```text
$ python3 verificar.py cadena.txt
bloque 0: OK 000863013399…
bloque 1: OK 0007f31b7196…
bloque 2: OK 000997260563…
bloque 3: OK 0004a5f290f1…
cadena íntegra

$ python3 verificar.py cadena-alterada.txt
bloque 0: OK 000863013399…
bloque 1: OK 0007f31b7196…
bloque 2: ROTO, su hash 6b5061020736… no cumple la dificultad
```
