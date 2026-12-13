## SIEM

Un **SIEM** (*Security Information and Event Management*) **recoge** de
forma centralizada la información de diversas fuentes y la **correlaciona**
para detectar anomalías de seguridad. Es el **dispositivo central del SOC**:
a partir de reglas y del análisis de la información, genera **alertas**.

### Qué hace

1. **Recoger** registros de todas las fuentes.
2. **Normalizar**: unificar los distintos formatos en campos comunes.
3. **Enriquecer**: añadir información (geolocalización, reputación de la IP,
   activo afectado, usuario).
4. **Correlacionar**: relacionar eventos de fuentes distintas con reglas.
5. **Alertar** y apoyar la **investigación**.

Ejemplos de correlación de la unidad: inicio de sesión desde **IP
desconocidas**, **fuera de horario**, o desde **dos IP lejanas en poco
tiempo** (**viaje imposible**). Otro típico:

```
SI  5 o más fallos de autenticación desde la misma IP en 10 minutos
Y   después un inicio de sesión correcto desde esa IP
ENTONCES alerta «posible fuerza bruta con éxito» (prioridad alta)
```

### Reactivo, falsos positivos y mejora continua

- Es un mecanismo **reactivo**: actúa ante lo que ya ha ocurrido. Ante cada
  alerta se aplica un procedimiento de actuación, el ***playbook***.
- Está en **continuo aprendizaje**: muchas anomalías resultan ser
  comportamientos **legítimos** (**falsos positivos**). Hay que crear la
  **excepción** o ajustar la regla para que no se repita, porque consumen
  recursos del SOC que deberían ir a lo importante. **Nunca** se deja un
  falso positivo «sin hacer nada».
- Su capacidad de detectar amenazas **nuevas** no depende solo de
  actualizar el software: depende de **nuevas reglas**, de la inteligencia
  de amenazas y del ajuste continuo.

> **Matiz al material.** El material llama a los procedimientos «SOP
> (*Security Operation Playbook*)». **SOP** suele significar *Standard
> Operating Procedure* (procedimiento operativo estándar); a los
> procedimientos del SOC para cada tipo de incidente se les llama
> ***playbooks*** (y *runbooks* a sus pasos concretos).

### El SIEM en el ciclo de gestión de incidentes

| Fase | Qué se hace con el SIEM |
|:--|:--|
| Preparación (configuración) | Configurar la **auditoría** de antivirus, EDR, proxy, cortafuegos, IDS/IPS… para que **envíen** al SIEM; cargar **reglas** de detección adaptadas al contexto de la organización |
| Detección | Gestionar las **alertas** e investigar hasta encontrar su **origen** |
| Lecciones aprendidas | Mejorar el sistema para que el ataque no se repita: nuevas configuraciones seguras, más recursos económicos y humanos |

### Productos

Recomendados por el **CCN**: **SELKS**, **Splunk**, **Security Onion** y
**Elastic SIEM**. Los libres exigen mantenimiento interno; los comerciales
incluyen soporte. También se puede **externalizar** la detección en un SOC
gestionado, pero la empresa sigue implicada en la **reacción**: los
protocolos de actuación deben permitir detener el ataque.

> **Ojo con las herramientas.** **Logstash** recoge y transforma registros,
> pero por sí sola no es un SIEM; **Splunk** sí se usa como SIEM.
> **AppArmor** es un control de acceso obligatorio de Linux y **EternalBlue**
> un *exploit* de SMB.

### Qué preguntarse ante una alerta (caso de la unidad)

**¿Cómo? ¿Cuándo? ¿Por qué?** — y encontrar las respuestas en los registros.
Para mejorar la resolución: usar la experiencia y herramientas de análisis
(IA, big data), entender la red y apoyarse en su documentación, y **proponer
mejoras** para que no se repitan ni el incidente ni el falso positivo.
Priorizar siempre de lo más crítico a lo menos crítico.

### Errores frecuentes

- Comprar un SIEM sin fuentes bien configuradas ni personal para revisarlo.
- Pensar que es proactivo: detecta lo que ya pasa; la caza de amenazas
  (*threat hunting*) es la parte proactiva.
- Dejar los falsos positivos sin ajustar.

> **Resumen.** El SIEM recoge, normaliza, enriquece y correlaciona eventos
> para generar alertas. Es reactivo, se apoya en *playbooks*, exige ajustar
> los falsos positivos y participa en la preparación, la detección y las
> lecciones aprendidas.
