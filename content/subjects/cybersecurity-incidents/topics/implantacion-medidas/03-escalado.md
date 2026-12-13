## Flujos de decisión y escalado

El conjunto de flujos de toma de decisiones y de escalado forma la
**estrategia de contención de incidentes**. Debe contemplar **todos los
tipos de incidente** y, para cada uno, los criterios para decidir.

### Criterios de decisión

- Cuestiones **forenses**: si hay que preservar las evidencias para una
  investigación posterior.
- **Daño potencial** a la organización.
- **Hurto de activos** y su valor.
- **Disponibilidad** del servicio afectado y tiempo para restablecerlo.
- **Tiempo y recursos** para aplicar la estrategia.
- **Efectividad**: contención total o parcial.
- **Vigencia** de la solución: provisional o definitiva.

### Con quién aprender

Los flujos no se diseñan solo con los incidentes propios. Es fundamental
**adherirse a las comunidades de ciberseguridad**. Lo que mejor resultado
da, según el material:
- abrir un **capítulo de hacking ético** propio, conectado con esas
  comunidades (forma **orgánica**);
- o, si no hay recursos, **contratar** una empresa de pentesting y hacking
  ético (forma **inorgánica**).

La iniciativa más popular es **Kali Linux**, la distribución de **Offensive
Security**, con cientos de herramientas actualizadas a diario.

### Escalado interno: quién se entera y cuándo

En la tarea de la unidad se trabaja con una estructura típica:

| Rol | En un incidente |
|---|---|
| **CISO** | Dirige la respuesta técnica; primer aviso |
| **CSO** | Estrategia de seguridad global, también física |
| **CIO / CTO** | Sistemas y tecnología afectados; recursos para recuperar |
| **CLO** (jurídico) | Obligaciones legales, notificaciones, denuncia y extorsión. Clave en ciberseguridad |
| **CEO** | Decisiones de negocio (parar un servicio, comunicar en público) |
| **CMO** | Comunicación a clientes y prensa |
| **CFO** | Coste, seguros y pagos |

El escalado depende de la **peligrosidad** y el **impacto**: un escaneo se
queda en el equipo técnico; un ransomware con fuga de datos llega a la
dirección en minutos.

### Escalado externo

La **Guía nacional de notificación y gestión de ciberincidentes** fija:
- niveles de **peligrosidad** (crítico, muy alto, alto, medio, bajo) según
  el tipo de incidente. Un APT es crítico; el robo con intrusión física en
  el CPD, muy alto; un ransomware, alto: es «modificación no autorizada de
  información» (encriptado de datos) en un «sistema infectado», y ambos
  tipos son de nivel alto. Ojo: «sabotaje» e «interrupciones», de nivel muy
  alto, son físicos o por causas ajenas (incendios, cortes de cable,
  desastres). Si un suceso encaja en varios tipos, se toma el de **mayor**
  peligrosidad;
- niveles de **impacto** según lo afectado;
- **plazos** de notificación para los sujetos obligados.

Destinos habituales:
- el **CSIRT de referencia**: INCIBE-CERT para empresas y ciudadanos;
  CCN-CERT para el sector público;
- la **AEPD** si hay una brecha de datos personales: en **72 horas**,
  artículo 33 del RGPD;
- las **Fuerzas y Cuerpos de Seguridad** si hay delito.

### ¿Pagar el rescate?

Las autoridades recomiendan **no pagar**:
- no garantiza recuperar los datos ni que no se publiquen;
- financia al delincuente y marca a la víctima como pagadora.

La decisión, si se plantea, pasa por dirección y jurídico. Lo que de verdad
la evita es tener **copias limpias**.
