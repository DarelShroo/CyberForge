## Prevención de fuga de datos (DLP)

Un **DLP** (*Data Loss Prevention*) es el conjunto de herramientas y
procesos que garantizan que los datos confidenciales no se pierdan, no se
usen de forma inapropiada y no lleguen a personas no autorizadas.

En el caso práctico, la competencia lanza un producto igual al que la empresa
desarrollaba en secreto: una **fuga de información**. Causas habituales:
empleados descontentos, extorsión, error humano, información guardada fuera
de la infraestructura (nubes personales, USB, BYOD) y *malware*.

### Cómo funciona

1. **Clasificar** la información por su criticidad (p. ej. pública, interna,
   confidencial, secreta) y **marcar** los documentos. Exige un esfuerzo
   inicial grande y la colaboración de los usuarios.
2. **Detectar** los datos sensibles allí donde estén: en reposo (servidores,
   nube), en uso (equipos) y en tránsito (correo, web), con etiquetas,
   patrones (DNI, IBAN, tarjetas), huellas de documentos o diccionarios.
3. **Aplicar políticas**: bloquear, cifrar, pedir justificación o alertar
   cuando un dato sale por un canal no autorizado.

Se complementa con la **gestión de derechos** (IRM/DRM): permisos que viajan
con el documento (quién puede abrirlo, hasta cuándo, si puede imprimirlo) y con
la **vigilancia del comportamiento**: descargas masivas, permisos nuevos sobre
carpetas, permisos no recertificados. Todo se apoya en la necesidad de conocer,
el mínimo privilegio y la **recertificación** periódica de permisos.

> **Nota.** En el material IRM aparece como *Information Resource Management*;
> en este contexto el término habitual es ***Information Rights Management***
> (gestión de derechos sobre la información).

### Ventajas

- Detecta amenazas **internas y externas** (exfiltración).
- Ayuda al **cumplimiento normativo** (RGPD y LOPDGDD en España).
- **Segrega roles**: impide enviar ciertos tipos de información sin
  autorización.

Las políticas sin tecnología suelen ser insuficientes, y la tecnología sin
clasificación ni políticas tampoco funciona. Hay soluciones comerciales
(integradas en suites de correo y *endpoint*) y algunas de código abierto con
menos funciones.
