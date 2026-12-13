## Estrategia y fases del análisis en la nube

La metodología es la misma, **sin una fase adicional**:
1. identificación;
2. adquisición;
3. preservación;
4. análisis;
5. presentación.

Lo que cambia, sobre todo, es la **adquisición**, más en lo logístico y lo
legal que en lo técnico. Y cobra mucha importancia la **preparación previa**.

### Preparación forense (*forensic readiness*)

Una estrategia forense en la nube se decide **antes** del incidente:

1. **Registros activados y centralizados**: auditoría de la plataforma
   (AWS CloudTrail, Azure Activity Log y Entra ID, Google Cloud Audit Logs),
   flujos de red (VPC Flow Logs), registros de los servicios y de los
   sistemas.
2. **Retención** suficiente: al menos la que exige la normativa. Los ataques
   se descubren semanas después.
3. **Inmutabilidad**: los registros van a una cuenta separada, con bloqueo
   de objetos (WORM) y validación de integridad.
4. **Cuenta forense** aislada, con permisos para hacer instantáneas, copiar
   discos y lanzar máquinas de análisis.
5. **Procedimientos** (*playbooks*): cómo aislar una instancia, hacer la
   instantánea, volcar la memoria, etiquetar y calcular hashes.
6. **Contrato** con el proveedor que garantice colaboración, plazos,
   formatos, retención y auditoría.
7. **Ejercicios** periódicos.

### Las fases, con sus particularidades

| Fase | En la nube |
|---|---|
| Identificación | Se anota el **tipo de servicio** (IaaS, PaaS o SaaS), el **proveedor**, la **región** y la **legislación aplicable**. Hay que saber qué registros existen y cuánto tiempo se conservan |
| Adquisición | Hay que garantizar el acceso legal, los permisos y la validez. Técnicamente: **aislar** la instancia (grupo de seguridad sin tráfico, sin apagarla), volcar la **memoria** desde dentro (AVML o LiME, por el agente de gestión), hacer la **instantánea** de los discos y copiarla a la cuenta forense, y exportar los **registros** |
| Preservación | Hash de las instantáneas exportadas y de los registros, almacenamiento inmutable y cadena de custodia que documenta también la entrega del proveedor |
| Análisis | Igual que en local para discos y memoria. Para los registros: filtrado y correlación (jq, SIEM), con atención a identidades, claves de acceso, regiones poco usadas y cambios de configuración |
| Presentación | Informe con el modelo de servicio, la jurisdicción y cómo se obtuvo cada evidencia, además de lo habitual |

### Qué buscar en los registros de una cuenta comprometida

- **Accesos**: inicios de sesión desde IP o países inusuales, sin **MFA**,
  tras muchos fallos.
- **Persistencia**: usuarios, claves de acceso, roles o políticas nuevas
  (`CreateUser`, `CreateAccessKey`, `AttachUserPolicy`), funciones
  programadas.
- **Movimiento y abuso**: instancias en regiones que no se usan (minería),
  cambios de grupos de seguridad, instantáneas compartidas con cuentas
  externas.
- **Exfiltración**: lecturas masivas de almacenamiento (`GetObject`),
  copias a otras cuentas.
- **Antiforense**: `StopLogging`, `DeleteTrail`, borrado de registros,
  desactivación de GuardDuty.

En el laboratorio «La cuenta de AWS comprometida» aparecen todos estos
pasos.
