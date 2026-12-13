## Riesgo, vulnerabilidad y CVSS 3.1

### Riesgo y sus piezas

- **Activo.** Recurso de valor, tangible o intangible, cuya pérdida o daño
  supondría un riesgo para la organización.
- **Amenaza.** Evento que puede causar un incidente con pérdidas o daños en
  los activos.
- **Vulnerabilidad.** Debilidad que puede explotarse al materializarse una
  o varias amenazas sobre un activo.
- **Riesgo.** Pérdida potencial, daño o destrucción de un activo como
  resultado de explotar una vulnerabilidad al materializarse una amenaza.

Ejemplo: el servidor de correo es el activo, un grupo de ransomware la
amenaza y un Exim sin actualizar la vulnerabilidad. El riesgo es perder el
correo y los datos.

### CVSS: medir la criticidad con un estándar

No todas las vulnerabilidades pesan igual. Una que ralentiza un servicio
afecta solo a la disponibilidad. Una ejecución remota de órdenes compromete
las tres dimensiones. Para medirlo de forma coherente existe **CVSS**
(*Common Vulnerability Scoring System*), estándar abierto que mantiene
**FIRST** (*Forum of Incident Response and Security Teams*). La versión del
material es la **3.1**.

La criticidad **no** es la opinión del auditor: sale de unas métricas y unas
fórmulas. El resultado son dos cosas:

- una **puntuación** de 0 a 10;
- un **vector** que recoge cada valor elegido, por ejemplo
  `CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H`.

### Métricas base

Describen la vulnerabilidad en sí. Son obligatorias.

| Métrica | Valores | Pregunta |
|---|---|---|
| **AV** vector de ataque | N red · A adyacente · L local · P físico | ¿Desde dónde se explota? |
| **AC** complejidad | L baja · H alta | ¿Hacen falta condiciones fuera del control del atacante (ganar una carrera, conocer un secreto del entorno)? |
| **PR** privilegios requeridos | N ninguno · L bajos · H altos | ¿Qué cuenta necesita el atacante antes de empezar? |
| **UI** interacción del usuario | N ninguna · R requerida | ¿Tiene que hacer algo otra persona (abrir un enlace, instalar algo)? |
| **S** alcance | U sin cambio · C cambiado | ¿El impacto cruza a otro ámbito de seguridad (de una VM al hipervisor, de una web al navegador)? |
| **C, I, A** | N · L bajo · H alto | ¿Cuánto pierde el componente afectado en cada pilar? |

> **Corrección al documento del material.** El documento de CVSS de la
> unidad incluye «alguna interacción con el usuario» en AC alta. En la
> especificación de FIRST, la interacción va **solo** en UI. AC recoge
> condiciones ajenas al atacante y al usuario.

### Métricas temporales

Cambian con el tiempo. Son opcionales, aunque la tarea las pide.

| Métrica | Valores (multiplicador) |
|---|---|
| **E** madurez del exploit | X no definido (1) · H alto (1) · F funcional (0,97) · P prueba de concepto (0,94) · U no probado (0,91) |
| **RL** nivel de remediación | X (1) · U no disponible (1) · W provisional no oficial (0,97) · T temporal oficial (0,96) · O oficial (0,95) |
| **RC** confianza en el informe | X (1) · C confirmado (1) · R razonable (0,96) · U desconocido (0,92) |

Un exploit público y fiable mantiene la puntuación. Un parche oficial la
baja.

### Métricas de entorno

Ajustan la puntuación al entorno concreto:

- **requisitos** CR, IR y AR (bajo, medio o alto) según la importancia del
  activo;
- métricas base **modificadas** (MAV, MAC, …, MA). Por ejemplo, un servicio
  que en tu red corre sin privilegios puede bajar MC, MI y MA.

### Cómo se calcula la base

1. ISS = 1 − (1 − C) × (1 − I) × (1 − A), con H = 0,56, L = 0,22 y N = 0.
2. Impacto:
   - con S:U, 6,42 × ISS;
   - con S:C, 7,52 × (ISS − 0,029) − 3,25 × (ISS − 0,02)^15.
3. Explotabilidad = 8,22 × AV × AC × PR × UI, con:
   - AV: N 0,85 · A 0,62 · L 0,55 · P 0,2;
   - AC: L 0,77 · H 0,44;
   - PR: N 0,85 · L 0,62 (0,68 con S:C) · H 0,27 (0,5 con S:C);
   - UI: N 0,85 · R 0,62.
4. Base:
   - si el impacto es 0 o menos, la base es 0;
   - con S:U, Roundup(mín(impacto + explotabilidad, 10));
   - con S:C, Roundup(mín(1,08 × (impacto + explotabilidad), 10)).
5. Temporal = Roundup(base × E × RL × RC).

**Roundup** redondea **hacia arriba** al primer decimal: 9,31 pasa a 9,4.

**Ejemplo.** `AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H`:
- ISS = 1 − 0,44³ = 0,915, e impacto = 5,87;
- explotabilidad = 8,22 × 0,85 × 0,77 × 0,85 × 0,85 = 3,89;
- suma 9,76 → **9,8**.

Con `E:F/RL:O/RC:C`: 9,8 × 0,97 × 0,95 = 9,03 → **9,1**.

En la práctica se usa la calculadora oficial de FIRST:
https://www.first.org/cvss/calculator/3.1

### Escala cualitativa

| Puntuación | Calificación |
|---|---|
| 0,0 | Ninguna |
| 0,1 – 3,9 | Baja |
| 4,0 – 6,9 | Media |
| 7,0 – 8,9 | Alta |
| 9,0 – 10,0 | Crítica |

### Errores típicos al valorar

- **Encadenar ataques en el alcance.** Que desde el servidor comprometido
  se llegue a otra subred (pivotar) no es S:C. S:C es cuando la propia
  vulnerabilidad impacta fuera de su ámbito. El pivote se cuenta en el
  riesgo y en el entorno.
- **Poner AV:A por estar en la red interna.** Adyacente significa limitado
  al mismo segmento (broadcast, Bluetooth, la misma VLAN). Un servicio
  enrutable desde la LAN es N. Que no esté en Internet se recoge en el
  entorno.
- **Confundir PR con UI.** PR son las credenciales del atacante. UI es lo
  que tiene que hacer una víctima.
- **Olvidar el redondeo hacia arriba** de la temporal.

### Clasificación de vulnerabilidades

| Criterio | Tipos |
|---|---|
| **Acceso al componente** | **Remota**: accesible por red, a menudo expuesta en Internet. **Local**: exige acceso local, sea físico o tras comprometer antes el equipo |
| **A quién afecta** | **De cliente**: el impacto recae en el usuario de la aplicación (por ejemplo, un XSS que roba su sesión). **De servidor**: recae en el componente o servicio |
| **Tiempo de vida** | **Zero day**: desconocida para el fabricante, explotada o reportada pero sin parche publicado. **One day**: el fabricante publica un parche; comparando versiones se localiza el fallo; la prueba de concepto no suele ser pública. **Pública**: fallo conocido de versiones antiguas, con código de explotación público |

El código de las zero day no está en sitios reconocidos del sector: como
mucho, a la venta en la DarkWeb.
