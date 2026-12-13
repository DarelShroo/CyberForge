## Herramientas y contratación de servicios en la nube

### Herramientas

Hay dos categorías:

- **Herramientas forenses con conectores a la nube.** Extraen datos de los
  principales servicios con credenciales o tokens del usuario, con
  autorización:
  - Cellebrite (UFED Cloud);
  - Magnet AXIOM Cloud;
  - Belkasoft X;
  - Oxygen Cloud Extractor.

  OWADE (recuperación de credenciales de Windows para servicios en línea) y
  FROST (adquisición de nubes privadas OpenStack) son proyectos
  académicos.
- **Herramientas de la propia nube.** Además de extraer, dan
  **telemetría**: quién accede, desde dónde y qué hace.
  - **AWS CloudTrail**, GuardDuty, Detective y VPC Flow Logs;
  - Azure Monitor y Activity Log, y Microsoft Purview (auditoría de
    Microsoft 365);
  - Google Cloud Audit Logs.

  Plataformas como Cado o Velociraptor automatizan la recogida.

**Ventajas de las herramientas de la nube:**
- facilitan el cumplimiento de políticas y normas;
- acceden a varios servicios sin importar el modelo;
- detectan accesos no autorizados y envían alertas en tiempo real;
- ofrecen un entorno de búsqueda sobre todos los datos.

Para el análisis de registros basta muchas veces con **jq**:

```sh
zcat *.json.gz | jq -r '.Records[] | [.eventTime, .eventName, .userIdentity.userName, .sourceIPAddress] | @tsv' | sort
```

### Qué exigir al contratar un servicio en la nube

Es el contenido de la tarea de la unidad: preparar el contrato para que,
llegado el incidente, se pueda investigar.

1. **Ubicación y jurisdicción**:
   - regiones donde estarán los datos y las copias;
   - sede del proveedor y de sus subencargados;
   - leyes que le permiten a un tercero acceder a los datos (CLOUD Act).
2. **Transparencia**: lista de subencargados, certificaciones (ISO 27001,
   ENS en el sector público), informes SOC 2, aviso de cambios.
3. **Registros**: qué se registra, durante cuánto tiempo, cómo se accede a
   ellos y si se pueden exportar a un almacenamiento propio e inmutable.
4. **Colaboración forense**: plazos de respuesta, entrega de instantáneas y
   registros con hash y cadena de custodia, punto de contacto 24×7.
5. **Notificación de incidentes** del proveedor al cliente en un plazo que
   permita cumplir las 72 horas del RGPD y los plazos de la NIS2.
6. **Auditoría**: derecho a auditar o a recibir informes independientes.
7. **Portabilidad y fin del contrato**:
   - devolución de los datos en un formato estructurado y de uso común;
   - borrado certificado;
   - el **art. 20 del RGPD** reconoce al **interesado** la portabilidad de
     sus datos personales, y el cliente necesita poder atenderla.
8. **Contrato de encargo del art. 28 del RGPD**: el proveedor trata los
   datos **por cuenta** del cliente.

### Obligaciones del cliente

- El **cliente sigue siendo el responsable del tratamiento**:
  - debe elegir un encargado con garantías suficientes;
  - debe fijar sus instrucciones;
  - responde ante los interesados y la autoridad.
- **No se puede «convertir»** al proveedor en responsable de los datos solo
  por alojarlos. Si el proveedor decidiera los fines, sería responsable,
  pero entonces dejaría de ser un mero proveedor del servicio. Lo que sí se
  puede es repartir **responsabilidades contractuales**: indemnizaciones,
  niveles de servicio.
- **Servicio opaco**: si el proveedor no informa, el cliente no puede
  demostrar la diligencia debida ni investigar los incidentes. Está
  incumpliendo su propio deber de responsabilidad proactiva.

### Si la máquina investigada la gestiona un subcontratista

Si la máquina comprometida pertenece a un subcontratista que, a su vez, la
tiene en la nube de un tercero:
- la investigación depende de **dos contratos**: el tuyo con el
  subcontratista y el suyo con la nube;
- hay que pedir la colaboración por la vía contractual;
- pueden ser necesarias autorizaciones o requerimientos judiciales en la
  jurisdicción del dato;
- conviene documentar cada entrega en la cadena de custodia.
