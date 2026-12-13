## Equipos y perfiles profesionales

La ciberseguridad de una organización la sostienen varios equipos con
objetivos distintos que se necesitan entre sí.

| Equipo | Misión | Responsabilidades típicas |
|:--|:--|:--|
| **Red Team** | **Atacar** de forma autorizada, como lo haría un adversario real | Pruebas de intrusión, simulación de campañas, búsqueda de vulnerabilidades y de fallos de detección |
| **Blue Team** | **Defender**: proteger, detectar y responder | Bastionado, gestión de parches, monitorización, respuesta a incidentes |
| **SOC** (*Security Operations Center*) | Centro que **vigila** la seguridad de forma continua (a menudo 24×7) | Recibir y analizar alertas, triaje, escalado y primera respuesta; es parte operativa del Blue Team |
| **Purple Team** | **Unir** ataque y defensa | Red y Blue trabajan juntos: cada técnica de ataque se ejecuta, se comprueba si se detecta y se mejora la defensa |
| **GRC** (*Governance, Risk and Compliance*) | **Gobierno, riesgo y cumplimiento** | Políticas, análisis de riesgos, cumplimiento normativo (RGPD, ENS), relación con la dirección |
| **Auditoría** | **Verificar** de forma independiente | Comprobar que los controles existen y funcionan, y emitir informes con hallazgos y recomendaciones |

### Cómo colaboran

- El **Red Team** encuentra un camino de ataque; el **Blue Team** lo corrige y
  el **SOC** crea alertas para detectarlo. Si lo hacen juntos y en tiempo
  real, es un ejercicio **Purple Team**.
- **GRC** traduce los hallazgos en **riesgo** para la dirección y fija las
  políticas; la **auditoría** comprueba después que se cumplen.
- El Red Team solo actúa con **autorización expresa y por escrito**, dentro
  de unas reglas acordadas (las RoE del apartado siguiente).

> **Ejemplo.** El Red Team consigue acceso a un servidor con una contraseña
> por defecto. El Blue Team la cambia y revisa el resto de equipos; el SOC
> añade una alerta para los inicios de sesión con cuentas por defecto; GRC
> incorpora a la política la prohibición de mantener credenciales de fábrica
> y la auditoría lo verifica en la siguiente revisión.
