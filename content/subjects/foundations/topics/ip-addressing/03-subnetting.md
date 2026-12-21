## CIDR y subnetting

### Las cuatro cifras de una red

De una dirección con prefijo se calculan siempre cuatro cosas:

| Cifra | Cómo se obtiene |
|:--|:--|
| **Dirección de red** | Bits de host a **0**. Identifica la red; no se asigna a ningún equipo |
| **Dirección de difusión** (*broadcast*) | Bits de host a **1**. Llega a todos los equipos de la red; no se asigna |
| **Rango útil** | Todo lo que queda entre las dos |
| **Equipos útiles** | **2^h − 2**, siendo *h* el número de bits de host (32 − prefijo) |

### Los prefijos que hay que saber de memoria

| Prefijo | Máscara | Bits de host | Direcciones | Útiles | Uso típico |
|:--|:--|--:|--:|--:|:--|
| `/16` | `255.255.0.0` | 16 | 65.536 | 65.534 | Campus o sede grande |
| `/24` | `255.255.255.0` | 8 | 256 | 254 | Red de un aula, de una oficina, de VirtualBox |
| `/25` | `255.255.255.128` | 7 | 128 | 126 | Media red de /24 |
| `/26` | `255.255.255.192` | 6 | 64 | 62 | |
| `/27` | `255.255.255.224` | 5 | 32 | 30 | |
| `/28` | `255.255.255.240` | 4 | 16 | 14 | DMZ pequeña |
| `/29` | `255.255.255.248` | 3 | 8 | 6 | |
| `/30` | `255.255.255.252` | 2 | 4 | **2** | Enlace punto a punto entre dos routers |
| `/32` | `255.255.255.255` | 0 | 1 | 1 (el propio equipo) | Un único equipo en una regla de cortafuegos o una ruta |

### Método rápido: el tamaño del bloque

En el octeto donde «corta» la máscara, el **tamaño del bloque** es
`256 − valor de la máscara en ese octeto`. Las redes empiezan en los
múltiplos de ese tamaño.

### Ejercicios resueltos

**1. `192.168.10.77/27`**

- Máscara `/27` = `255.255.255.224`; corta en el cuarto octeto.
- Bloque: `256 − 224 = 32`. Redes: `.0`, `.32`, `.64`, `.96`…
- 77 está entre 64 y 95.

| Red | Difusión | Rango útil | Útiles |
|:--|:--|:--|--:|
| `192.168.10.64` | `192.168.10.95` | `.65` – `.94` | 30 |

**2. `172.20.130.9/20`**

- Máscara `/20` = `255.255.240.0`; corta en el **tercer** octeto.
- Bloque: `256 − 240 = 16`. Redes en el tercer octeto: 0, 16… 128, 144.
- 130 está entre 128 y 143.

| Red | Difusión | Rango útil | Útiles |
|:--|:--|:--|--:|
| `172.20.128.0` | `172.20.143.255` | `172.20.128.1` – `172.20.143.254` | 4.094 |

**3. `10.0.0.0/30`**

| Red | Difusión | Rango útil | Útiles |
|:--|:--|:--|--:|
| `10.0.0.0` | `10.0.0.3` | `10.0.0.1` – `10.0.0.2` | 2 |

Exactamente dos equipos: un enlace entre dos routers, o entre un router y
un cortafuegos.

**4. Dividir `192.168.10.0/24` en cuatro subredes iguales**

Cuatro subredes = 2² → se toman **2 bits** de host: `/24 + 2 = /26`.

| Subred | Red | Difusión | Rango útil |
|:--|:--|:--|:--|
| 1 | `192.168.10.0/26` | `.63` | `.1` – `.62` |
| 2 | `192.168.10.64/26` | `.127` | `.65` – `.126` |
| 3 | `192.168.10.128/26` | `.191` | `.129` – `.190` |
| 4 | `192.168.10.192/26` | `.255` | `.193` – `.254` |

### Ejercicios para practicar

Calcula red, difusión, rango útil y número de equipos útiles. Las
soluciones están en los ejercicios del tema.

1. `10.1.2.200/26`
2. `192.168.1.130/25`
3. `10.10.10.10/29`

:::laboratorio Comprobar con Python
El módulo estándar `ipaddress` hace estos cálculos y sirve para comprobar
los tuyos:

```python
import ipaddress
red = ipaddress.ip_network("192.168.10.77/27", strict=False)
hosts = list(red.hosts())
print(red, red.netmask, red.broadcast_address, hosts[0], hosts[-1], len(hosts))
```

```text
192.168.10.64/27 255.255.255.224 192.168.10.95 192.168.10.65 192.168.10.94 30
```
:::

:::ampliacion La excepción /31
La regla 2^h − 2 tiene una excepción: en un enlace punto a punto, el RFC
3021 permite usar un `/31` (dos direcciones) sin reservar red ni difusión,
lo que ahorra la mitad del espacio frente a `/30`. Lo admiten la mayoría de
routers actuales, pero no todos los sistemas.
:::
