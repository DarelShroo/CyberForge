## Resumen

### Modelos y características de la nube

- **Modelos de despliegue**:
  - **pública**: del proveedor y compartida; poco control;
  - **privada**: propia y en las instalaciones; la más cara y la de más
    control;
  - **híbrida**: lo sensible en privado; un término medio.
- **Modelos de servicio**: IaaS, PaaS y SaaS. Cuanto más alto, menos control
  y menos evidencias propias. La responsabilidad es **compartida**.
- **Características** con impacto forense: elasticidad, ubicuidad,
  abstracción, volatilidad y compartición de recursos.

### Retos

- **Legales**:
  - jurisdicción y ubicación del dato; una evidencia de otra jurisdicción
    puede ser inadmisible;
  - **RGPD**: centrado en el dato, aplicable desde 2018, con el proveedor
    como encargado y brechas en 72 h;
  - **CLOUD Act** y Patriot Act;
  - NIS2 y DORA.
- **Organizativos**: contrato, responsabilidad compartida, servicio
  transparente u opaco, varios actores.
- **Técnicos**: sin acceso físico, instantáneas, volatilidad, retención
  corta, multi-tenant, integridad de los registros y cifrado.

### Estrategia y fases

- **Las mismas fases**, sin una adicional. Cambia la **adquisición** (en lo
  logístico y lo legal).
- En la identificación se anota el servicio, el proveedor, la región y la
  ley.
- **Preparación forense**:
  - registros activados, centralizados, **retenidos** e **inmutables**,
    con validación de integridad;
  - cuenta forense;
  - procedimientos;
  - contrato.

### Análisis

- En los registros se buscan:
  - accesos sin MFA;
  - persistencia (usuarios, claves, políticas);
  - abuso de recursos;
  - exfiltración (GetObject masivos);
  - antiforense (StopLogging).
- Las herramientas forenses tienen conectores a la nube; las de la nube
  (CloudTrail, GuardDuty, Azure Monitor) añaden telemetría. Para filtrar,
  **jq**.

### Contrato

- Ubicación, transparencia, registros, colaboración forense, notificación,
  auditoría y portabilidad.
- Contrato de encargo del art. 28.
- El cliente sigue siendo el **responsable**.
