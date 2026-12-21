## Seguridad informática, ciberseguridad y ciberdefensa

Los tres términos se usan a menudo como sinónimos, pero no protegen lo mismo
ni actúan en el mismo ámbito. Distinguirlos ayuda a entender quién hace qué
cuando algo ocurre.

| Disciplina | Qué protege | Ámbito de actuación |
|:--|:--|:--|
| **Seguridad informática** | Los **sistemas informáticos** y la información que contienen: equipos, sistemas operativos, aplicaciones y datos | Los sistemas propios de una organización, estén o no conectados a una red |
| **Ciberseguridad** | Los activos, servicios y personas que dependen del **ciberespacio**: redes, servicios en línea, datos que circulan entre organizaciones | Organizaciones y usuarios conectados; incluye medidas técnicas, organizativas y humanas |
| **Ciberdefensa** | La **seguridad nacional** frente a ataques en el ciberespacio: infraestructuras críticas y capacidades del Estado | Ámbito estatal y militar; incluye la capacidad de respuesta ante agresiones |

Una forma práctica de verlo es como círculos cada vez más amplios:

- un técnico que bastiona un servidor y configura sus copias hace
  **seguridad informática**;
- cuando ese servidor ofrece un servicio en Internet y hay que vigilar
  amenazas, coordinarse con proveedores y formar al personal frente al
  *phishing*, se habla de **ciberseguridad**;
- cuando el objetivo del ataque es un país (sus infraestructuras críticas, su
  defensa), la respuesta es **ciberdefensa**.

> **Ejemplo.** Un *ransomware* cifra los equipos de una gestoría: es un
> problema de seguridad informática (equipos y datos) y de ciberseguridad
> (llegó por correo, los datos de clientes están en juego). Si la misma
> campaña paraliza hospitales y redes eléctricas de un país, entra además en
> el terreno de la ciberdefensa.

Este curso trabaja sobre todo en **ciberseguridad**: proteger sistemas,
redes y datos de una organización conectada, con medidas técnicas y
organizativas.

### Activos tecnológicos y protección de la información

Las tres disciplinas comparten un vocabulario básico:

- **Activo**: todo lo que tiene valor para la organización y, por tanto,
  merece protección. Los **activos tecnológicos** son el hardware (servidores,
  portátiles, móviles, cabinas de discos), el software (sistemas operativos,
  aplicaciones, licencias), las redes (conmutadores, cortafuegos, enlaces) y
  los servicios (correo, ERP, web). También son activos las personas, las
  instalaciones y la reputación.
- **Información**: el activo que casi siempre importa más. Un servidor se
  repone comprando otro; los historiales clínicos, las nóminas o el código
  fuente, no. La mayoría de los activos tecnológicos existen para almacenar,
  transportar o procesar información.
- **Protección de la información**: el objetivo final. Proteger un servidor
  es un medio; el fin es que la información que contiene siga siendo
  **confidencial**, **íntegra** y **disponible**, y que se sepa **quién**
  accedió a ella. Esos principios se desarrollan en la sección de la tríada
  CIA ampliada.

| Pregunta | Seguridad informática | Ciberseguridad | Ciberdefensa |
|:--|:--|:--|:--|
| ¿Quién la ejerce? | Equipo de sistemas y de seguridad de la organización | La organización, sus proveedores, el SOC, los CERT/CSIRT y los propios usuarios | Fuerzas Armadas y organismos del Estado (en España, el Mando Conjunto del Ciberespacio) |
| ¿Contra qué? | Fallos, errores, accesos indebidos y *malware* en los sistemas propios | Ciberdelincuencia, fraude, campañas de *phishing*, espionaje industrial | Ataques de Estados o grupos patrocinados contra la seguridad nacional |
| Ejemplo de medida | Copias, parches, permisos, antivirus | Concienciación, gestión de vulnerabilidades, respuesta a incidentes, cumplimiento normativo | Protección de infraestructuras críticas, capacidades de respuesta militar |

:::precision
Las fronteras entre las tres disciplinas no son nítidas, y cada autor las
dibuja de una forma. La clasificación de esta sección es didáctica: sirve
para entender **quién responde y con qué alcance**. En la práctica, un mismo
ataque puede empezar como un problema de seguridad informática (un equipo
infectado), escalar a ciberseguridad (robo de datos de clientes) y acabar en
ciberdefensa (si el atacante es un Estado y el objetivo, un servicio
esencial).
:::
