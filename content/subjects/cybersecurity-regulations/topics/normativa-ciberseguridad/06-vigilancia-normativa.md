## Vigilancia normativa: el plan de revisiones

Las normas cambian. En pocos años, ACME ha visto:
- el ENS de 2010 sustituido por el de 2022;
- la NIS sustituida por la NIS2;
- la ISO 27001:2013 sustituida por la de 2022;
- la llegada de DORA, que le afecta a través del banco cliente.

Si nadie vigila, la organización cumple con normas derogadas y no se entera
de las nuevas hasta que llega la sanción o la auditoría.

La **vigilancia normativa** es el proceso sistemático para:
1. **detectar** normas, jurisprudencia y resoluciones nuevas o modificadas;
2. **analizar** si aplican a la organización;
3. **incorporarlas** al inventario de obligaciones;
4. **implantar y verificar** los controles necesarios.

Es parte del sistema de gestión de compliance (ISO 37301) y de los requisitos
de la ISO 27001: las cuestiones externas del contexto y el control 5.31 de
requisitos legales, regulatorios y contractuales.

### 1. El plan de revisiones

El plan de revisiones responde a **qué** se revisa, **dónde**, **cada cuánto**
y **quién** lo hace.

| Elemento | Ejemplo en ACME |
|---|---|
| **Ámbitos** | Ciberseguridad (ENS, NIS2, PIC), protección de datos (RGPD, LOPDGDD), telecomunicaciones (Ley General de Telecomunicaciones), sector financiero (DORA, por contrato), normas ISO certificadas |
| **Fuentes** | BOE (diario y alertas «Mi BOE»), DOUE y **EUR-Lex**, Código de Derecho de la Ciberseguridad del BOE, **CENDOJ** (jurisprudencia), resoluciones de la **AEPD**, web del CCN (guías CCN-STIC y novedades del ENS), INCIBE, CNMC, ENISA, catálogo de UNE e ISO |
| **Periodicidad** | Diaria para los boletines oficiales (alertas automáticas); **mensual** para las resoluciones de la AEPD y la jurisprudencia; **trimestral** para las normas técnicas; revisión **anual** completa del inventario |
| **Responsables** | El compliance officer coordina; el CISO valora lo técnico; la asesoría jurídica interpreta; el DPD cubre la protección de datos |
| **Registro** | Cada hallazgo, con fecha, fuente, resumen, decisión de aplicabilidad y responsable |
| **Escalado** | Si la norma aplica y exige cambios, se comunica al comité de cumplimiento o de seguridad y a la dirección |

### 2. Detectar la nueva normativa

- **Alertas** del BOE y de EUR-Lex filtradas por materia o palabras clave
  («ciberseguridad», «NIS», «comunicaciones electrónicas», «protección de
  datos»).
- **Bases de datos jurídicas**: CENDOJ, Aranzadi y La Ley, y el Código
  electrónico de Derecho de la Ciberseguridad del BOE, que se actualiza al
  cambiar las normas que recoge.
- **Proyectos en tramitación**: anteproyectos, consultas públicas y plazos de
  transposición de directivas. Una directiva ya aprobada dice **cuándo**
  llegará la ley nacional, así que se puede planificar con antelación.
- **Normas técnicas**: el fin del periodo de transición de un certificado
  (por ejemplo, el de la ISO 27001:2013, que acabó en octubre de 2025) es una
  fecha que hay que tener en el calendario.

### 3. Analizar si aplica

Para cada novedad se responde:

1. **Ámbito subjetivo**: ¿qué tipo de entidad cubre? Sector, tamaño, sector
   público o proveedor del sector público, designación…
2. **Ámbito territorial**: ¿España, la UE, o terceros países donde opera la
   organización?
3. **Ámbito material**: ¿regula una actividad que hacemos?
4. **Vigencia**: ¿desde cuándo es exigible? Puede haber periodos
   transitorios.
5. **Relación con otras normas**: ¿deroga o modifica algo que ya cumplimos?
   ¿Es *lex specialis*? Por ejemplo, DORA prevalece sobre la NIS2 para las
   entidades financieras.
6. **Conclusión**:
   - **aplica**;
   - **aplica parcialmente**;
   - **no aplica**, justificándolo;
   - **pendiente**, cuando aún es un proyecto y se vigila.

### 4. Incluirla en el plan

Si aplica, se actualiza:
- el **inventario o registro de obligaciones**, con la norma, los artículos,
  la obligación concreta, el responsable y la evidencia;
- el **mapa de riesgos de cumplimiento**;
- el **calendario de revisiones**, con las nuevas fuentes que vigilar y las
  fechas de entrada en vigor;
- las **políticas y procedimientos** afectados.

### 5. Determinar e implantar los controles

Para cada obligación se hace lo siguiente:

1. Se buscan los **controles existentes** que ya la cubren, mapeando con ISO
   27002, el ENS, el NIST CSF o el SCF.
2. Se identifican las **carencias**.
3. Se diseña un **plan de acción** con responsable, plazo y presupuesto.
4. Se implanta.
5. Se **verifica** con evidencias: auditoría interna, métricas, pruebas.

> **Ejemplo: de la NIS a la NIS2 en ACME.**
>
> | Obligación nueva | Control existente | Carencia | Acción |
> |---|---|---|---|
> | Alerta temprana en 24 h (art. 23) | Procedimiento de notificación al CSIRT según la NIS | El plazo y el formato cambian | Actualizar el procedimiento y la plantilla de alerta temprana; simulacro trimestral |
> | Formación de la dirección (art. 20) | Concienciación general | No hay formación específica para el consejo | Formación anual del consejo con registro de asistencia |
> | Seguridad de la cadena de suministro (art. 21.2.d) | Cláusulas de confidencialidad | Sin evaluación de riesgo de proveedores | Cuestionario de seguridad y cláusulas de notificación en los contratos críticos |
> | MFA (art. 21.2.j) | MFA en la VPN | No cubre las consolas de administración de red | Extender MFA a las cuentas privilegiadas (métrica: 100 %) |

### Jurisprudencia y resoluciones

No solo cambian las leyes: los **tribunales** y las **autoridades** fijan
cómo se interpretan. Tres ejemplos:

- una sentencia del TJUE que invalida un mecanismo de transferencias de datos
  (Schrems II, 2020);
- las resoluciones sancionadoras de la AEPD sobre medidas de seguridad
  insuficientes;
- los criterios del CCN sobre los perfiles de cumplimiento del ENS.

Por eso la jurisprudencia también entra en el plan: en el CENDOJ, en el
buscador de resoluciones de la AEPD y en el TJUE (curia.europa.eu).
