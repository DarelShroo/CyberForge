Has hecho el procedimiento de notificación de la unidad de principio a fin:

- **Peligrosidad: alta.** Cada hecho es un tipo de la Tabla 3:
  - el correo es **phishing**;
  - la VPN con la cuenta robada, **compromiso de cuenta con privilegios**;
  - la copia de expedientes, **acceso no autorizado a información**;
  - el cifrado, **modificación no autorizada de información** (la tabla cita
    el ransomware), en un **sistema infectado**.

  Todos son de nivel **alto** en la Tabla 4. Cuando un suceso encaja en
  varios tipos se toma el mayor, que aquí sigue siendo alto. Ojo:
  «sabotaje» e «interrupciones» (muy alto) son físicos o por causas ajenas.
- **Impacto: el criterio más alto que se alcanza.** Se calcula con datos,
  no a ojo:
  - porcentaje de sistemas afectados (EDR frente a inventario);
  - horas de interrupción y porcentaje de usuarios;
  - jornadas-persona.
- **Nivel de notificación.** Las tablas de reporte se consultan con el
  mayor entre peligrosidad e impacto.
  - Con nivel **muy alto**: inicial inmediata, intermedia a las 72 horas y
    final a los 40 días, contados desde la inicial. Sin respuesta, el
    incidente se cierra a los 90 días.
  - Con nivel **alto**: solo la notificación inicial inmediata, y cierre
    sin respuesta a los 45 días.
- **Ventanilla única.** Un solo envío al **CCN-CERT**, el CSIRT del sector
  público, que traslada la brecha de datos personales a la **AEPD**. No
  intervienen el CNPIC (no es una infraestructura crítica) ni el
  ESP-DEF-CERT. Dentro de la organización se avisa al Responsable de
  Seguridad del ENS y al DPD.
- **Identificador del CSIRT.** Se mantiene intacto en el asunto: cambiarlo
  ralentiza la gestión.
- **Formulario (Tabla 6).**
  - La fecha del incidente es el inicio del ataque y la de detección, la
    primera alerta. No son la misma.
  - Los recursos afectados salen del EDR.
  - Que el atacante esté fuera no hace el incidente transfronterizo: lo es
    el impacto, no el origen.
- **Afectados.** La salida de DNI, domicilios y expedientes supone un alto
  riesgo, así que el RGPD obliga a comunicarlo a la ciudadanía:
  - qué ha pasado y qué datos se han visto afectados;
  - las consecuencias probables;
  - las medidas adoptadas y las recomendadas;
  - el contacto del DPD.

  Todo en lenguaje claro y sin detalles que ayuden a un atacante.
