## Gestión del riesgo

> El proceso completo de análisis de riesgos dentro de un plan de
> securización (situación actual, alcance, madurez) está en
> [Diseño de planes de securización](#/asignaturas/network-system-hardening/temas/planes-securizacion).
> Aquí se fijan los conceptos de la clase y cómo se relacionan.

### Conceptos

| Concepto | Qué es | Ejemplo (tienda en línea) |
|:--|:--|:--|
| **Activo** | Lo que tiene valor para la organización y hay que proteger: información, servicios, equipos, personas | La base de datos de clientes |
| **Amenaza** | Lo que puede causar un daño (intencionado o no) | Un atacante, un *ransomware*, un incendio, un error humano |
| **Vulnerabilidad** | La debilidad que permite que la amenaza se materialice | La aplicación sin parchear, una contraseña débil, no hay copias |
| **Riesgo inherente** | El riesgo que existe **antes** de aplicar medidas | Robo de la base de datos a través de la aplicación sin parchear |
| **Salvaguardas** | Las medidas que reducen el riesgo | Parches, WAF, cifrado, copias, formación |
| **Riesgo residual** | El riesgo que **queda** después de aplicar las salvaguardas | Una vulnerabilidad nueva aún sin parche |

Sin amenaza o sin vulnerabilidad no hay riesgo: un servidor sin parchear que
no está conectado a nada ni lo usa nadie no corre el mismo riesgo que el que
está publicado en Internet.

### La relación

```
Activo + Amenaza + Vulnerabilidad  →  Riesgo inherente
Riesgo inherente − Salvaguardas    →  Riesgo residual
```

El riesgo residual **nunca es cero**. La dirección decide si es **aceptable**;
si no lo es, se añaden más salvaguardas.

### Probabilidad e impacto

Un riesgo se valora combinando dos factores: la **probabilidad** de que la
amenaza se materialice y el **impacto** (el daño) si ocurre. Una escala
sencilla de 1 a 5 para cada uno da un riesgo de 1 a 25:

```
Riesgo = Probabilidad × Impacto
```

Las salvaguardas actúan sobre uno u otro factor, y conviene saber cuál:

| Reducen la **probabilidad** (preventivas) | Reducen el **impacto** (correctivas y de contención) |
|:--|:--|
| Parches, MFA, cortafuegos, formación contra el *phishing* | Copias de seguridad, cifrado de los datos robados, segmentación, plan de respuesta |

> **Ejemplo.** *Ransomware* en el servidor de ficheros: probabilidad 4 (los
> empleados reciben *phishing* a diario), impacto 5 (se paran todos los
> proyectos) → riesgo inherente **20**.
> - Formación y filtrado del correo bajan la **probabilidad** a 2 → riesgo 10.
> - Copias diarias desconectadas y probadas bajan el **impacto** a 2 (se
>   pierde como mucho un día de trabajo) → riesgo residual **4**.
>
> Con solo una de las dos medidas el riesgo seguiría siendo alto: hay que
> trabajar ambos factores.
