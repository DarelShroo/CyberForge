## Escaneo de puertos y versiones

Con la IP identificada, toca saber qué servicios escuchan. Un [puerto](#/biblioteca/conceptos/puerto) abierto es un servicio que acepta conexiones; cada uno es parte de la superficie de ataque. La herramienta de referencia es [nmap](#/biblioteca/conceptos/nmap).

### La orden y el porqué de cada parámetro

```bash
nmap -sV -p- -T4 192.168.56.103
```

| Parámetro | Qué hace | Por qué se usa |
|:--|:--|:--|
| `-sV` | Sondea los puertos abiertos para averiguar servicio y **versión** | Sin versión no puedes buscar vulnerabilidades concretas |
| `-p-` | Todos los puertos TCP (1-65535) | Por defecto nmap solo mira los 1000 más comunes; un servicio en un puerto alto pasaría inadvertido |
| `-T4` | Plantilla de temporización más rápida | Aceptable en un laboratorio local; en redes reales más ruido y más riesgo de saturar |
| `-oN fichero` | Guarda la salida en texto | Las evidencias se conservan, no se copian de la pantalla |

Un escaneo en dos tiempos es una buena práctica: primero rápido y amplio (`-p-` sin `-sV`), y después `-sV` solo sobre los puertos que han salido abiertos (`-p 22,80,111`). Así la identificación de versiones, que es más lenta y más ruidosa, se dirige a lo que importa.

### Resultado real e hipótesis

`-sV` se basa en el *banner* que anuncia el servicio y en sus respuestas a sondas. Es una **huella** ([fingerprinting](#/biblioteca/conceptos/fingerprinting)), no una certeza:

- Un banner puede estar modificado o ser genérico.
- Distribuciones como Debian aplican parches de seguridad sin cambiar el número de versión, así que «Apache 2.2.22» no implica por sí solo «vulnerable a todo lo de 2.2.22».
- Que una versión sea antigua es un dato; que sea explotable es una **hipótesis** que hay que validar.

### Ruido y falsos positivos

Cada sonda queda en los registros del objetivo (reconocimiento activo). Además, un escaneo puede producir [falsos positivos](#/biblioteca/conceptos/falso-positivo): un puerto «filtrado» no es un puerto «abierto», un servicio detectado con baja confianza puede ser otro, y un puerto que responde a todo (un cortafuegos con respuestas simuladas) llena la salida de servicios inexistentes. Regla práctica: lo que sale de una herramienta es **un indicio**; se confirma conectando tú mismo (`nc`, `curl`) o con una segunda herramienta.

:::ampliacion Estados de puerto
`open` acepta conexiones; `closed` responde pero no hay servicio; `filtered` no hay respuesta (algo lo bloquea o lo descarta) y nmap no puede decidir; `open|filtered` combina ambas dudas. Un puerto `filtered` no es información sobre el servicio: solo dice que algo lo oculta.
:::
