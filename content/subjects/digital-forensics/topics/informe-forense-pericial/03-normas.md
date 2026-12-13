## Normas y recomendaciones

### Recomendaciones de redacción

- **Objetividad.** Nada de opiniones ni comentarios que no se basen en
  hechos.
- **Ceñirse a las evidencias** y **al alcance.** No se comentan aspectos
  ajenos a las evidencias ni fuera del alcance definido, aunque parezcan
  interesantes.
- **Resumen ejecutivo** en lenguaje **formal y directo**. Se escribe **al
  final**, a partir de las conclusiones, aunque se coloca al principio.
- **Lenguaje técnico** en el proceso de análisis.
- **Reproducibilidad.** Explicar cómo se llega a cada conclusión.
- **Economía del lenguaje.** Expresar la información con las mínimas
  palabras necesarias, de forma clara y concisa. No es lo mismo que ser
  escueto a costa de la claridad.
- **Forma impersonal.** «Se ha verificado», «consta en EV-01». La primera
  persona («he visto», «creo») resta objetividad, aunque el perito actúe en
  nombre propio.

### Marco legal del peritaje en España

| Norma | Qué establece |
|---|---|
| **Ley de Enjuiciamiento Civil**, art. 299.2 | Admite como medios de prueba los de reproducción de la palabra, el sonido y la imagen, y los instrumentos que archivan y reproducen datos. Una prueba informática que pueda estudiarse, almacenarse y dar conclusiones reproducibles es un medio de prueba |
| LEC, arts. 335 y siguientes | Objeto del dictamen pericial y promesa o juramento de decir verdad y de actuar con la mayor objetividad posible |
| LEC, art. 340.1 | Los peritos deben tener el **título oficial** que corresponda a la materia. Si no hay título oficial para esa materia, se nombran entre **personas entendidas** en ella |
| **Ley de Enjuiciamiento Criminal**, arts. 456 y siguientes | En el proceso penal, los peritos pueden ser **titulares** (con título oficial de una ciencia o arte regulado por la Administración) o **no titulares** (sin título, pero con conocimientos o práctica especiales) |

Conviene **estar al día** de los cambios legales. Las leyes procesales se
reforman, y aparecen nuevas normas de protección de datos o de
ciberseguridad que afectan a cómo se obtiene y se presenta la evidencia.

### Marcado TLP

Un informe forense casi siempre contiene **información sensible**: datos
personales, vulnerabilidades, nombres de sistemas. El **Traffic Light
Protocol** (TLP) indica en la cabecera **con quién se puede compartir**.
INCIBE tiene una guía sobre él. La versión vigente es la **TLP 2.0** (FIRST,
2022):

| Marca | Se puede compartir con |
|---|---|
| **TLP:RED** | Solo los destinatarios presentes o nombrados. Nadie más |
| **TLP:AMBER+STRICT** | Solo dentro de la organización del destinatario |
| **TLP:AMBER** | La organización del destinatario y sus clientes, cuando necesiten saberlo para protegerse |
| **TLP:GREEN** | La comunidad (sector, socios), pero no públicamente |
| **TLP:CLEAR** | Cualquiera, sin restricción (en la versión 1.0 se llamaba **TLP:WHITE**) |

Un informe pericial con datos personales, dirigido a un juzgado o a un
cliente concreto, llevaría normalmente **TLP:AMBER** o **TLP:RED**, nunca
GREEN ni CLEAR.
