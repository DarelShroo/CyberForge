## Análisis de evidencias e investigación

### Análisis preliminar

Su objetivo es identificar los **ciberincidentes reales**: no todo evento o
alerta lo es. Con las evidencias recogidas e íntegras, se filtra y se
completa la información:

1. **Identificar** el incidente según los criterios de cada organización. Lo
   que en una empresa es una alerta, como cierto número de accesos fallidos
   por segundo, en otra es lo normal. Esos patrones los fija el equipo
   técnico.
2. **Eliminar** la información sobrante o confusa. El exceso de datos alarga
   la investigación y hace perder la mejor ventaja de la detección temprana:
   **el factor tiempo**.
3. **Complementar** con información adicional valiosa, como el histórico de
   incidentes del entorno, que conoce bien el equipo técnico.
4. **Correlacionar**: localizar lotes de incidentes aparentemente
   relacionados para llegar a la **causa raíz**.

### Técnicas de investigación según el momento

| Momento | Técnicas |
|---|---|
| **Antes** del incidente (prevención) | Inventario de activos, evaluación de vulnerabilidades, pruebas de intrusión, análisis de brecha, análisis de riesgos y plan director, copias y restauración automatizadas, DFIR a priori (plan de respuesta), detección por tráfico (DPI, IoC), SIEM, **SOC**, **Red Team** |
| **Durante** el incidente | Ejecutar el plan de respuesta. Defensa proactiva (**Blue Team**) y gestión de la seguridad de los activos (**Purple Team**) |
| **Después** del incidente | **DFIR a posteriori**: forense de los sistemas, tráfico y eventos; búsqueda de **IoC** (indicadores de compromiso) e **IoA** (indicadores de ataque); correlación |

### Los equipos de colores

- **Rojo**: emula a los atacantes para descubrir debilidades. Actúa
  **antes** del incidente.
- **Azul**: defiende, detecta y responde. Actúa **durante** el incidente.
- **Morado**: une a rojos y azules para que lo que descubren los primeros
  mejore la detección de los segundos. Según el material, actúa durante el
  incidente.
- **Blanco**: organiza y arbitra los ejercicios.

### SOC

Un **centro de operaciones de seguridad** monitoriza los eventos de
seguridad y la salud de los sistemas. Desde él se hacen tareas de
**contención, prevención y asesoramiento** en la resolución de incidentes.
Se apoya en el SIEM, el EDR y los casos de uso de detección.

### IoC e IoA

| | Qué es | Ejemplos |
|---|---|---|
| **IoC** (indicador de compromiso) | Huella técnica de que un sistema ha sido comprometido | Hash de un fichero malicioso, IP o dominio de mando y control, nombre de servicio, clave de registro, puerto |
| **IoA** (indicador de ataque) | Comportamiento que revela un ataque en curso, aunque cambien las herramientas | Un documento de Office que lanza PowerShell, volcado de LSASS, muchos ficheros renombrados en poco tiempo |

Un buen IoC **no produce falsos positivos**. El hash de una copia de
`python3` usada por el atacante no sirve como indicador: marcaría todos los
equipos.
