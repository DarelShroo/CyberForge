## VLSM

### FLSM frente a VLSM

Con **FLSM** (*Fixed Length Subnet Mask*) todas las subredes tienen el
mismo tamaño. Es sencillo, pero desperdicia direcciones: si una red
necesita 100 equipos y otra 2, las dos tendrían que ser de 126.

Con **VLSM** (*Variable Length Subnet Mask*) cada subred tiene **el tamaño
que necesita**: un `/25` para la de 100, un `/30` para el enlace de 2.

### Procedimiento

1. **Ordenar** las redes de **mayor a menor** número de equipos.
2. Para cada una, buscar la **menor potencia de dos** tal que
   `2^h − 2 ≥ equipos`. Eso da los bits de host y el prefijo `32 − h`.
3. Asignar la primera dirección libre, que tiene que ser **múltiplo** del
   tamaño del bloque.
4. La siguiente red empieza justo después de la difusión de la anterior.
5. Comprobar que ninguna se **solapa** y que todas caben en el bloque.

Ordenar de mayor a menor no es una manía: si se asignan primero las
pequeñas, las grandes acaban sin un hueco alineado donde caber.

### Ejemplo original: 192.168.56.0/24

| Red | Equipos | Bloque | Prefijo | Red asignada | Máscara | Rango útil | Difusión |
|:--|--:|--:|:--|:--|:--|:--|:--|
| Usuarios / aula | 100 | 128 | `/25` | `192.168.56.0` | `255.255.255.128` | `.1` – `.126` | `.127` |
| Servidores internos | 45 | 64 | `/26` | `192.168.56.128` | `255.255.255.192` | `.129` – `.190` | `.191` |
| DMZ pública | 10 | 16 | `/28` | `192.168.56.192` | `255.255.255.240` | `.193` – `.206` | `.207` |
| Enlace router – cortafuegos | 2 | 4 | `/30` | `192.168.56.208` | `255.255.255.252` | `.209` – `.210` | `.211` |

Por qué cada prefijo:

- 100 equipos: 2⁷ − 2 = 126 ≥ 100 (2⁶ − 2 = 62 no basta) → 7 bits de host →
  `/25`.
- 45 equipos: 2⁶ − 2 = 62 ≥ 45 → `/26`.
- 10 equipos: 2⁴ − 2 = 14 ≥ 10 → `/28`.
- 2 equipos: 2² − 2 = 2 → `/30`.

Quedan libres de `192.168.56.212` a `192.168.56.255` para crecer.

<figure class="diagram"><svg viewBox="0 0 640 120" role="img" aria-labelledby="vl-t vl-d"><title id="vl-t">Reparto VLSM de 192.168.56.0/24</title><desc id="vl-d">Una barra que representa las 256 direcciones. La mitad izquierda, de .0 a .127, es la red de usuarios /25. Después, de .128 a .191, servidores /26. De .192 a .207, DMZ /28. De .208 a .211, el enlace /30. El resto, de .212 a .255, libre.</desc><rect class="box-accent" x="10" y="30" width="310" height="50"/><text x="165" y="52" text-anchor="middle" class="t-title">Usuarios /25</text><text x="165" y="70" text-anchor="middle" class="t-small t-mono">.0 – .127</text><rect class="box-info" x="320" y="30" width="155" height="50"/><text x="397" y="52" text-anchor="middle">Servidores /26</text><text x="397" y="70" text-anchor="middle" class="t-small t-mono">.128 – .191</text><rect class="box-warn" x="475" y="30" width="39" height="50"/><text x="494" y="100" text-anchor="middle" class="t-small">DMZ /28</text><rect class="box-danger" x="514" y="30" width="10" height="50"/><text x="530" y="20" text-anchor="middle" class="t-small">/30</text><rect class="box" x="524" y="30" width="106" height="50"/><text x="577" y="60" text-anchor="middle" class="t-muted t-small">libre .212 – .255</text></svg><figcaption>Cada subred ocupa una porción proporcional a su tamaño y empieza en un múltiplo de ese tamaño.</figcaption></figure>

### Segundo ejemplo: 10.20.0.0/24

Una sede necesita: oficina 60 equipos, almacén 30, wifi de invitados 12,
y dos enlaces punto a punto.

| Red | Equipos | Prefijo | Red asignada | Rango útil | Difusión |
|:--|--:|:--|:--|:--|:--|
| Oficina | 60 | `/26` | `10.20.0.0` | `.1` – `.62` | `.63` |
| Almacén | 30 | `/27` | `10.20.0.64` | `.65` – `.94` | `.95` |
| Invitados | 12 | `/28` | `10.20.0.96` | `.97` – `.110` | `.111` |
| Enlace 1 | 2 | `/30` | `10.20.0.112` | `.113` – `.114` | `.115` |
| Enlace 2 | 2 | `/30` | `10.20.0.116` | `.117` – `.118` | `.119` |

El almacén necesita 30 y `/27` da exactamente 30: cabe, pero no deja margen
para crecer. En un diseño real conviene reservar holgura.

:::referencia Calculadoras en línea
Para comprobar resultados, las calculadoras visuales
`visualsubnetcalc.com` y `vlsm-calc.net` muestran el reparto en bloques. Se
recomienda resolver primero a mano y usarlas solo para verificar.
:::
