## Conceptos generales del hacking ético

### Qué es

El **hacking ético** comprueba el nivel de madurez en seguridad de un
activo o sistema. Para ello lanza **pruebas de seguridad** (pruebas de
intrusión o auditorías de hacking ético) con las mismas técnicas que usaría
un atacante.

- **Propósito:** encontrar las vulnerabilidades **antes** que un
  ciberdelincuente.
- **Finalidad:** que se corrijan y nadie pueda aprovecharlas.

La diferencia con un ataque no está en las técnicas, sino en la
**autorización** del propietario, el **alcance** acordado y el **destino de
lo encontrado**. El marco legal (Código Penal, reglas de compromiso) se
estudia en el tema «Equipos de seguridad, marco legal y reglas de
compromiso» de esta misma unidad.

### Actores

| Actor | Conocimientos | Qué hace con lo que encuentra |
|---|---|---|
| **Hacker** | Experto técnico en seguridad | Se rige por la ética: comunica los fallos al fabricante o los publica para que se corrijan |
| **Ciberdelincuente** | Igual de amplios | Se **lucra** explotándolos: ransomware, robo de datos, chantaje, daño económico o reputacional |
| **Hacktivista** | Hacker ético | Actúa con fines **sociales, ecológicos, humanitarios** o de defensa de los derechos humanos |

La prensa suele llamar «hacker» al ciberdelincuente: es la confusión que la
unidad quiere deshacer.

### Actividades

- **Auditoría de hacking ético o test de intrusión.** Con **permiso del
  propietario**. Se reportan los fallos para que se solucionen.
- **Incidente de seguridad o ataque.** Uno o varios ciberdelincuentes
  obtienen un beneficio explotando una vulnerabilidad.
- **Hacktivismo.** Actividades con componente social:
  - libre compartición de información (Wikipedia);
  - liberación de información clasificada (Wikileaks, papeles de Pandora);
  - paralización de actividades económicas: muchas personas acceden a la
    vez a una tienda en línea hasta colapsarla.

> **Ojo.** Que el fin sea social no hace legal la acción. Colapsar una
> tienda o publicar información clasificada sigue siendo delito; el
> material lo describe como actividad, no lo legitima.

### Redes en Internet

| Red | Qué contiene | Ejemplo |
|---|---|---|
| **ClearNet** | Lo público, o lo accesible con un usuario de la plataforma | Una tienda en línea y su catálogo |
| **DeepWeb** | Lo privado, no disponible para el público, aunque parte se vea a través de la ClearNet | La base de datos de esa tienda |
| **DarkWeb** | Redes privadas de ciberdelincuentes: venta de servicios, datos robados, vulnerabilidades no reportadas, material prohibido. Se accede con **Tor** | Foros de venta de credenciales |

La DarkWeb **no es confiable**: hay muchos engaños. Además, los atacantes
la usan como red puente para ocultar su origen.

### Seguridad de la información y seguridad informática

- **Seguridad de la información.** Medidas de una organización, pública o
  privada, para proteger la información garantizando su
  **confidencialidad, integridad y disponibilidad**. Es **estratégica**.
- **Seguridad informática.** Rama tecnológica que protege las
  infraestructuras (hardware y software) y la información que contienen,
  procesan o transmiten. Es **operacional**.

Una política de clasificación de documentos en papel es seguridad de la
información. Un cortafuegos es seguridad informática.

### Los tres principios (CIA)

| Principio | Requiere | Lo rompe, por ejemplo |
|---|---|---|
| **Confidencialidad** | Que solo accedan las personas autorizadas | Una fuga de datos o un acceso sin privilegios |
| **Integridad** | Que la información no se modifique sin autorización | Alterar un registro o una web |
| **Disponibilidad** | Que el sistema esté accesible, sin degradación ni interrupción | Una denegación de servicio |

Estos tres pilares son los que valora después CVSS en sus métricas de
impacto (C, I y A).
