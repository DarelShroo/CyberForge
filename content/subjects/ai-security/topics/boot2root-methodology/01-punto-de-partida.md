## Punto de partida: caja negra, gris y blanca

Antes de tocar el objetivo hay que fijar **cuánto sabes de él**. Ese conocimiento previo condiciona qué fases son cortas, cuáles largas y qué se puede afirmar al final.

| Modalidad | Qué sabes al empezar | Qué se valida |
|:--|:--|:--|
| [Caja negra](#/biblioteca/conceptos/caja-negra) | Nada, salvo lo mínimo para llegar (a veces ni la IP) | Lo que un atacante externo podría conseguir |
| [Caja gris](#/biblioteca/conceptos/caja-gris) | Información parcial: una cuenta de usuario, un diagrama de red, la versión de las aplicaciones | Lo que lograría alguien con acceso limitado o información filtrada |
| [Caja blanca](#/biblioteca/conceptos/caja-blanca) | Todo: código fuente, configuración, a veces credenciales de administración | Defectos en el diseño y la implementación, incluidos los que desde fuera no se verían |

### Cómo se trabaja en este reto

La Práctica 4 es de **caja negra**: se te da una máquina y una red, nada más. Ni siquiera la dirección IP se presupone, porque en una red de laboratorio con DHCP puede cambiar entre arranques: se **identifica**. Todo lo que sepas de la máquina lo habrás descubierto tú y, por tanto, podrás justificarlo con evidencias.

Eso tiene una consecuencia pedagógica: en este tema y en los siguientes **no se te va a entregar la solución**. Las pistas orientan por niveles (primero el concepto, al final una explicación), pero la cadena de acceso la construyes tú.

### Qué cambia según la modalidad

- En caja negra la fase de **reconocimiento** pesa mucho: hay que descubrir qué existe. Se combina [reconocimiento pasivo](#/biblioteca/conceptos/reconocimiento-pasivo) (información que ya está publicada, sin enviar tráfico al objetivo) y [activo](#/biblioteca/conceptos/reconocimiento-activo) (sondear el objetivo, lo que sí deja rastro).
- En caja gris se acorta el reconocimiento y se centra el esfuerzo en lo que alcanza esa cuenta o esa información.
- En caja blanca la revisión de configuración y de código sustituye a gran parte de la exploración; es la modalidad que encuentra más defectos por hora, pero no demuestra cuánto resistiría el sistema frente a un atacante que parte de cero.

:::precision Un mismo hallazgo, distinto valor
Un servicio vulnerable descubierto desde fuera en caja negra tiene más peso que el mismo fallo encontrado leyendo la configuración en caja blanca: en el primer caso queda demostrado que **es alcanzable**. Indica siempre en el informe desde qué modalidad se obtuvo cada hallazgo.
:::
