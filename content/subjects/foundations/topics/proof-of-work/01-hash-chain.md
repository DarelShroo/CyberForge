## Hash encadenado y bloque génesis

### Qué es un bloque

Un **bloque** es un paquete de datos con, al menos, tres cosas:

1. Los **datos** que se quieren proteger (en una criptomoneda, las
   transacciones).
2. El **hash del bloque anterior**.
3. Un **nonce**: un número que el minero va cambiando hasta que el hash del
   bloque cumple una condición (se explica en la sección siguiente).

El **hash del bloque** se calcula sobre todo su contenido, incluido el hash
del anterior. Así cada bloque queda «atado» al previo, y el previo al suyo,
hasta llegar al primero.

<figure class="diagram"><svg viewBox="0 0 640 210" role="img" aria-labelledby="hc-t hc-d"><title id="hc-t">Cadena de bloques</title><desc id="hc-d">Tres bloques en fila. Cada uno contiene número, hash anterior, transacciones y nonce, y produce su propio hash. El hash del bloque 0 se copia en el campo hash anterior del bloque 1, y el del bloque 1 en el del bloque 2.</desc><rect class="box-accent" x="10" y="30" width="180" height="130" rx="6"/><text x="100" y="52" text-anchor="middle" class="t-title">Bloque 0 (génesis)</text><text x="22" y="76" class="t-small">anterior: 0000…0000</text><text x="22" y="96" class="t-small">datos: Génesis</text><text x="22" y="116" class="t-small">nonce: 5455</text><text x="22" y="146" class="t-mono t-accent">hash: 000863…</text><rect class="box" x="230" y="30" width="180" height="130" rx="6"/><text x="320" y="52" text-anchor="middle" class="t-title">Bloque 1</text><text x="242" y="76" class="t-small">anterior: 000863…</text><text x="242" y="96" class="t-small">datos: Ana→Bruno:5</text><text x="242" y="116" class="t-small">nonce: 2536</text><text x="242" y="146" class="t-mono t-accent">hash: 0007f3…</text><rect class="box" x="450" y="30" width="180" height="130" rx="6"/><text x="540" y="52" text-anchor="middle" class="t-title">Bloque 2</text><text x="462" y="76" class="t-small">anterior: 0007f3…</text><text x="462" y="96" class="t-small">datos: Bruno→Carla:2…</text><text x="462" y="116" class="t-small">nonce: 6261</text><text x="462" y="146" class="t-mono t-accent">hash: 000997…</text><line class="line-accent" x1="190" y1="142" x2="230" y2="72"/><line class="line-accent" x1="410" y1="142" x2="450" y2="72"/><text x="320" y="192" text-anchor="middle" class="t-muted">El hash de cada bloque entra en el siguiente</text></svg><figcaption>Cada bloque guarda el hash del anterior. Cambiar un bloque cambia su hash y rompe el enlace con el siguiente.</figcaption></figure>

### El bloque génesis

El **bloque génesis** es el primero de la cadena. No tiene bloque anterior,
así que su campo «hash anterior» se rellena con un valor fijo,
habitualmente 64 ceros. Todos los participantes lo conocen y lo verifican
antes de empezar: si dos personas parten de génesis distintos, sus cadenas
son incompatibles desde el primer bloque.

### El formato de aceleraCOIN

En el taller, cada bloque se representa como una sola línea de texto con
seis campos separados por `|`:

```text
NUM_BLOQUE|HASH_ANTERIOR|TRANSACCIONES|NOMBRE|DIRECCION|NONCE
```

| Campo | Contenido | Ejemplo ficticio |
|:--|:--|:--|
| `NUM_BLOQUE` | Posición en la cadena | `1` |
| `HASH_ANTERIOR` | Hash SHA-256 del bloque previo (64 hex) | `000863…9ded` |
| `TRANSACCIONES` | Movimientos, cada uno terminado en `;` | `Ana->Bruno:5;` |
| `NOMBRE` | Quién mina el bloque | `Ana` |
| `DIRECCION` | Dirección **pública** del minero, que recibe la recompensa | `ACLC-DEMO-ANA` |
| `NONCE` | Número que se prueba hasta cumplir la dificultad | `2536` |

El hash del bloque es el SHA-256 de esa línea **exacta**, sin salto de
línea al final.

### Verificar el génesis en la terminal

La cadena de demostración de este tema empieza así:

```bash
printf '%s' '0|0000000000000000000000000000000000000000000000000000000000000000|Génesis aceleraCOIN|Docente|ACLC-DEMO-DOCENTE|5455' | sha256sum
```

```text
000863013399a58dfbcd833491aa95df5f684b6c7f968a3990595147c9fa9ded  -
```

El hash empieza por `000`: el bloque es válido para una dificultad de tres
ceros. Ese hash es el que el bloque 1 copia en su campo `HASH_ANTERIOR`:

```bash
printf '%s' '1|000863013399a58dfbcd833491aa95df5f684b6c7f968a3990595147c9fa9ded|Ana->Bruno:5;|Ana|ACLC-DEMO-ANA|2536' | sha256sum
```

```text
0007f31b71968fcf09ac00efaf0364b5a70ae3de16388b2bd2ee761f025e5048  -
```

:::precision Cuidado con el salto de línea y los acentos
`echo` sin `-n` añade `\n` y el hash sale completamente distinto: con
`printf '%s'` no hay sorpresas. Además, la cadena se codifica en **UTF-8**:
«Génesis» con tilde no da el mismo hash que «Genesis» sin ella, y en
PowerShell 5.1 hay que forzar UTF-8 (véase
[hashes en la consola](#/asignaturas/foundations/temas/hash-functions)).
:::

### La cadena completa de demostración

| Bloque | Transacciones | Minero | Nonce | Hash |
|:--|:--|:--|--:|:--|
| 0 | `Génesis aceleraCOIN` | Docente | 5455 | `000863013399a58d…9fa9ded` |
| 1 | `Ana->Bruno:5;` | Ana | 2536 | `0007f31b71968fcf…25e5048` |
| 2 | `Bruno->Carla:2;Carla->David:1;` | Bruno | 6261 | `000997260563f291…95d2138` |
| 3 | `David->Ana:1;Elena->Bruno:3;` | Carla | 15555 | `0004a5f290f16158…b7e05c0` |

Los cuatro bloques usan la dificultad `000`, y cada uno toma como
`HASH_ANTERIOR` el hash completo de la fila anterior.

:::ampliacion Cómo es un bloque real de Bitcoin
El formato de aceleraCOIN es una simplificación didáctica. En Bitcoin:

- Lo que se hashea es una **cabecera de 80 bytes** en binario, no una línea
  de texto: versión, hash del bloque anterior, **raíz de Merkle**, marca de
  tiempo, objetivo de dificultad (`bits`) y nonce.
- Las transacciones no van en la cabecera: se resumen en la **raíz de un
  árbol de Merkle**, un hash de hashes que permite demostrar que una
  transacción está en un bloque sin descargarlo entero.
- Se aplica **SHA-256 dos veces** (SHA-256d).
- El bloque génesis de Bitcoin se minó en enero de 2009.
:::
