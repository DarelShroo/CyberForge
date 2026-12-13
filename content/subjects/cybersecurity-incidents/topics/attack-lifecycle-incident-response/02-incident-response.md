## Respuesta a incidentes

Un **incidente** de seguridad es un suceso que compromete (o puede
comprometer) la confidencialidad, la integridad o la disponibilidad. La
respuesta no se improvisa: sigue un **ciclo** definido de antemano.

### El ciclo

El ciclo de la clase sigue el modelo clásico del **NIST** (guía SP 800-61,
revisión 2), que la guía nacional de gestión de ciberincidentes de
**INCIBE** también recoge:

```
 1 Preparación ─▶ 2 Detección y análisis ─▶ 3 Contención ─▶ 4 Erradicación y recuperación ─▶ 5 Lecciones aprendidas
        ▲                                                                                              │
        └──────────────────────────────────────── mejora ─────────────────────────────────────────────┘
```

> El NIST agrupa contención, erradicación y recuperación en una sola fase;
> la clase separa la **contención** porque es la decisión más urgente.

| Fase | Objetivo | Acciones |
|:--|:--|:--|
| **1. Preparación** | Estar listos **antes** del incidente | Plan de respuesta, contactos, herramientas, registros activados, copias probadas, formación |
| **2. Detección y análisis** | Saber si hay un incidente, qué alcance tiene y cuánto urge | Recibir alertas, **triaje**, buscar **IOC**, determinar equipos y datos afectados |
| **3. Contención** | **Frenar la extensión** del daño | **Aislar** equipos de la red, bloquear cuentas y dominios, cortar conexiones, **preservar evidencias** |
| **4. Erradicación y recuperación** | Eliminar la causa y volver a la normalidad | Eliminar el *malware* y las cuentas del atacante, corregir la vulnerabilidad, **recuperar desde copias limpias**, vigilar después |
| **5. Lecciones aprendidas** | No repetir el incidente | **Informe post-incidente**, mejoras del plan y de las defensas |

### Conceptos clave

- **Triaje**: clasificar y priorizar las alertas según su gravedad y su
  urgencia, para atender primero lo importante (igual que en urgencias de un
  hospital). Separa los falsos positivos de los incidentes reales.
- **IOC** (*Indicator of Compromise*): huella que indica que un sistema está
  comprometido: una IP o un dominio del atacante, el *hash* de un fichero
  malicioso, un proceso o una cuenta extraños. Sirven para buscar el mismo
  ataque en otros equipos y bloquearlo.
- **Preservación de evidencias**: antes de limpiar, se conserva lo
  necesario para investigar (y, si procede, denunciar): copias de memoria y
  disco, registros, con su *hash* y una cadena de custodia (quién las tuvo y
  cuándo). **Apagar o reinstalar** de inmediato **destruye** pruebas.
- **Aislamiento**: desconectar el equipo afectado de la red (no apagarlo)
  para que el atacante pierda el control y el *malware* no se propague, sin
  perder lo que hay en memoria.
- **Recuperación desde copias limpias**: restaurar desde una copia
  **anterior** a la infección y verificada; restaurar una copia que ya
  contiene el *malware* o la puerta trasera reinfecta el sistema.
- **Informe post-incidente**: qué pasó, cronología, causa raíz, impacto,
  qué funcionó, qué no y qué se va a cambiar (con responsables y fechas).

> **Ejemplo.** El EDR alerta de un cifrado masivo en un servidor (**detección**).
> El triaje lo clasifica como crítico. Se **aísla** el servidor y se bloquea
> la cuenta usada (**contención**), copiando antes la memoria y los registros
> (**evidencias**). Se identifica el acceso inicial, se eliminan las
> herramientas del atacante, se parchea y se restaura desde la copia
> inmutable de la noche anterior (**erradicación y recuperación**). Una
> semana después, el informe concluye que el RDP expuesto sin MFA fue la
> entrada (**lecciones aprendidas**). Si había datos personales, se valora la
> notificación a la AEPD en 72 horas (ver [marco legal](#/asignaturas/ethical-hacking/temas/roles-legal-framework)).
