La **Asesoría Lumen**, una empresa ficticia de doce personas, te encarga
un **dictamen técnico de seguridad**. En una visita has recogido el
inventario, un escaneo autorizado de su IP pública, la política de copias y
el estado de sus cuentas. Con esas evidencias tienes que decir qué está
mal, por qué importa y qué hacer, en un documento que la dirección pueda
entender.

### Objetivo

Aplicar el análisis completo de la práctica 1: activos, amenazas y
vulnerabilidades; CIA y ANT; medidas preventivas, detectivas y
correctivas; arquitectura de defensa; y resiliencia con RPO, RTO y la
regla 3-2-1-1-0.

### Conceptos relacionados

- CIA, ANT y medidas: [fundamentos de seguridad](#/asignaturas/foundations/temas/security-fundamentals).
- Defensa en profundidad, segmentación y mínimo privilegio: [arquitectura de defensas](#/asignaturas/foundations/temas/defense-architecture).
- Riesgo, RPO, RTO, 3-2-1-1-0 e informe técnico: [riesgo y resiliencia](#/asignaturas/foundations/temas/risk-resilience).

### Entorno y preparación

| Ruta | Contenido |
|:--|:--|
| `/root/dictamen/empresa.md` | La empresa y los objetivos de la dirección |
| `/root/dictamen/evidencias/inventario.csv` | Activos |
| `/root/dictamen/evidencias/escaneo-externo.txt` | Puertos abiertos en la IP pública |
| `/root/dictamen/evidencias/copias.txt` | Política de copias |
| `/root/dictamen/evidencias/cuentas.txt` | Cuentas y accesos |

La IP pública es una dirección de documentación (`203.0.113.10`): no
pertenece a nadie.

### Procedimiento

1. **Hallazgos**: servicios expuestos que no deberían estarlo.
2. **RPO y RTO**: cálculo y comparación con los objetivos.
3. **3-2-1-1-0**: evaluación componente a componente.
4. **Dictamen**: el documento completo.

Las tres primeras actividades tienen una respuesta concreta; el dictamen
se comprueba de forma automática solo en su estructura y contenido
mínimo: su calidad la valora quien lo lea.
