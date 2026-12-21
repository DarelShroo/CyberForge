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

<figure class="diagram"><svg viewBox="0 0 640 200" role="img" aria-labelledby="rk-t rk-d"><title id="rk-t">Del riesgo inherente al residual</title><desc id="rk-d">Activo, amenaza y vulnerabilidad se combinan en el riesgo inherente; las salvaguardas lo reducen hasta el riesgo residual, que la dirección acepta o vuelve a tratar.</desc><rect class="box" x="10" y="10" width="140" height="44" rx="8"/><text x="80" y="37" text-anchor="middle" class="t-title">Activo</text><rect class="box" x="10" y="78" width="140" height="44" rx="8"/><text x="80" y="105" text-anchor="middle" class="t-title">Amenaza</text><rect class="box" x="10" y="146" width="140" height="44" rx="8"/><text x="80" y="173" text-anchor="middle" class="t-title">Vulnerabilidad</text><line class="line" x1="150" y1="32" x2="200" y2="100"/><line class="line" x1="150" y1="100" x2="200" y2="100"/><line class="line" x1="150" y1="168" x2="200" y2="100"/><rect class="box-danger" x="200" y="74" width="130" height="52" rx="8"/><text x="265" y="97" text-anchor="middle" class="t-title">Riesgo</text><text x="265" y="114" text-anchor="middle" class="t-small">inherente</text><line class="line-accent" x1="330" y1="100" x2="370" y2="100"/><rect class="box-accent" x="370" y="74" width="120" height="52" rx="8"/><text x="430" y="97" text-anchor="middle" class="t-title">Salvaguardas</text><text x="430" y="114" text-anchor="middle" class="t-small">P↓ o I↓</text><line class="line-accent" x1="490" y1="100" x2="520" y2="100"/><rect class="box-warn" x="520" y="74" width="110" height="52" rx="8"/><text x="575" y="97" text-anchor="middle" class="t-title">Riesgo</text><text x="575" y="114" text-anchor="middle" class="t-small">residual</text><text x="575" y="150" text-anchor="middle" class="t-muted">¿aceptable?</text><text x="575" y="168" text-anchor="middle" class="t-muted">no → tratar otra vez</text></svg><figcaption>Las salvaguardas reducen la probabilidad (P) o el impacto (I). Lo que queda es el riesgo residual.</figcaption></figure>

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

### Matriz de riesgo

Con escalas de 1 a 5 se dibuja una **matriz de calor**: cada riesgo se sitúa
en su casilla y el color indica la prioridad. Los umbrales los fija cada
organización; un reparto habitual es:

| Probabilidad ↓ / Impacto → | 1 | 2 | 3 | 4 | 5 |
|:--|:--:|:--:|:--:|:--:|:--:|
| **5 · Casi segura** | 5 | 10 | **15** | **20** | **25** |
| **4 · Probable** | 4 | 8 | 12 | **16** | **20** |
| **3 · Posible** | 3 | 6 | 9 | 12 | **15** |
| **2 · Improbable** | 2 | 4 | 6 | 8 | 10 |
| **1 · Rara** | 1 | 2 | 3 | 4 | 5 |

- **15-25 · Crítico**: tratar de inmediato.
- **8-12 · Alto**: plan de tratamiento con fecha.
- **4-6 · Medio**: vigilar y tratar si hay recursos.
- **1-3 · Bajo**: normalmente se acepta.

Ejemplo de **registro de riesgos** de una pequeña asesoría:

| Activo | Amenaza | Vulnerabilidad | P | I | Riesgo | Salvaguarda | Residual |
|:--|:--|:--|:--:|:--:|:--:|:--|:--:|
| Servidor de ficheros | *Ransomware* | Copias en una carpeta compartida | 4 | 5 | 20 | Copia inmutable diaria + MFA en el acceso remoto | 2 × 2 = 4 |
| Portátiles | Robo | Disco sin cifrar | 3 | 4 | 12 | BitLocker con clave custodiada | 3 × 1 = 3 |
| Correo | *Phishing* | Sin MFA | 4 | 4 | 16 | MFA y formación | 2 × 3 = 6 |
| Web corporativa | Desfiguración | CMS sin actualizar | 2 | 2 | 4 | Actualizaciones automáticas | 1 × 2 = 2 |

:::ampliacion Tratamiento del riesgo
Reducirlo con salvaguardas (**mitigar**) no es la única opción. Las
metodologías de análisis de riesgos (ISO/IEC 27005, MAGERIT) reconocen
cuatro tratamientos:

| Tratamiento | Qué se hace | Ejemplo |
|:--|:--|:--|
| **Mitigar** | Aplicar salvaguardas que reducen probabilidad o impacto | Parchear, cifrar, hacer copias |
| **Transferir** | Pasar el impacto económico a un tercero | Ciberseguro, servicio gestionado con SLA |
| **Evitar** | Eliminar la actividad que genera el riesgo | Dejar de guardar datos de tarjetas y usar una pasarela de pago |
| **Aceptar** | Asumirlo de forma consciente y documentada | La web corporativa de solo lectura con riesgo bajo |

Transferir no elimina el riesgo: el seguro paga, pero los datos filtrados
siguen filtrados y la responsabilidad ante la AEPD sigue siendo de la
empresa. Aceptar es una decisión de la **dirección**, no del técnico.
:::
