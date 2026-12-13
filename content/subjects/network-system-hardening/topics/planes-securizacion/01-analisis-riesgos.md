## Análisis de riesgos

Una óptica con dos ordenadores pensó que «por su actividad» no necesitaba
analizar riesgos. Usaba un antivirus caducado, sufrió un *ransomware* y perdió
todos los datos. Un análisis mínimo habría detectado las dos carencias
(antimalware sin actualizar y ausencia de copias) en una tarde.

### 1. Conocer la situación actual

No se puede saber si se mejora sin conocer el punto de partida. El análisis
inicial considera:

- el **nivel de madurez** de la organización;
- los **elementos técnicos** (equipos, redes, aplicaciones, servicios en la nube);
- los **aspectos organizativos** (roles, procedimientos, proveedores);
- el **cumplimiento normativo** aplicable (RGPD, LOPDGDD, ENS…);
- la **criticidad de la información**.

Se recoge mediante entrevistas, cuestionarios y revisión documental, y exige
implicar a toda la organización. Dificultades típicas: información incompleta
(intencionada o no), falta de apoyo de áreas clave como TI y, sobre todo,
falta de apoyo de la **dirección**, sin la cual no habrá presupuesto ni plazos.

### 2. Limitar el alcance

El proyecto debe tener un **alcance acotado y realista**: qué áreas, procesos
y activos se analizan. En una empresa de investigación, el área de I+D+i será
prioritaria; en un comercio electrónico, la tienda online y los pagos.

Dentro del alcance se **identifican los activos** (información, aplicaciones,
equipos, redes, instalaciones **y personas**) y se empieza a proteger por los
más críticos. Los controles de la norma ISO/IEC 27001 son un buen catálogo de
partida.

### Modelos de madurez (CMM)

El grado de implantación de cada control se mide con una escala de madurez.
Ejemplo para el control «copias de seguridad»:

| Nivel | Descripción |
|:--|:--|
| 0 · **Inexistente** | No hay política de copias |
| 1 · **Inicial** | Hay un sistema, pero nadie lo controla ni lo planifica |
| 2 · **Repetible** | Se hacen copias, sin normalizar, normalmente bajo demanda |
| 3 · **Definido** | Hay un procedimiento claro, pero **no aprobado** por la dirección |
| 4 · **Administrado** | Procedimiento formal **aprobado** |
| 5 · **Optimizado** | Aprobado y su **eficacia se verifica** periódicamente con indicadores |

### 3. Fases del análisis

**Fase inicial: reconocimiento**

1. **Identificación de activos** y de las amenazas a las que están expuestos.
2. **Riesgo intrínseco** (o potencial): el nivel de riesgo **sin** aplicar controles.
3. **Probabilidad de ocurrencia** e **impacto**, para calcular el riesgo.
4. **Riesgos no aceptables**: los que podrían dejar a la organización sin
   servicio o causar daños graves. El control siempre es **proporcional** al
   activo protegido.
5. **Riesgo residual**: el que queda tras aplicar los controles; debe quedar en
   un nivel aceptable para la dirección.

**Cálculo del riesgo.** El material usa `Riesgo = Impacto (€) × probabilidad`.
Ejemplo: un incendio deja sin servidores a la empresa; cada día cuesta
1 000 € y la recuperación duraría 30 días. Con una probabilidad baja (2 en una
escala de 1 a 10): `(1 000 × 30) × 2 = 60 000`. Ese valor sirve para
**comparar y priorizar** riesgos, no es una pérdida esperada en euros.

> **Ampliación: análisis cuantitativo.** Cuando se quiere un importe en euros
> se usa la *pérdida anual esperada* (ALE, *Annualized Loss Expectancy*):
> `ALE = SLE × ARO`, donde **SLE** es la pérdida de un solo incidente y
> **ARO** cuántas veces al año se espera que ocurra. Con el mismo incendio
> (SLE = 30 000 €) y una ocurrencia estimada de una vez cada 20 años
> (ARO = 0,05): `ALE = 1 500 €/año`. Gastar más de eso al año en ese control
> concreto no compensaría económicamente.

**Mitigación (tratamiento) de los riesgos**

| Opción | Cuándo | Ejemplo |
|:--|:--|:--|
| **Mitigar** (implantar controles) | La más habitual; reduce probabilidad o impacto | Copias de seguridad, MFA, parches |
| **Eliminar** (evitar) | El proceso que genera el riesgo no es necesario | Retirar un servidor FTP que nadie usa |
| **Transferir** (tercerizar) | El impacto económico puede trasladarse | Ciberseguro, servicio gestionado con SLA |
| **Aceptar** *(ampliación)* | El riesgo residual es asumible o el control cuesta más que el daño | La dirección firma la aceptación |

**Indicadores y verificación.** Tras implantar controles hay que **medir** si
funcionan, con cuadros de mando. Una política de copias que nunca se prueba
no garantiza nada: se mide la frecuencia real de las copias y se verifica que
**se pueden restaurar**.

El análisis de riesgos es **continuo**: se repite periódicamente porque la
organización y su tecnología cambian.
