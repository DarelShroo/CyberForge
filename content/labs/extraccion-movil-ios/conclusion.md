Has analizado una extracción lógica de iOS como lo hace una herramienta
forense por dentro.

- **Huellas primero.** La extracción se verifica antes de abrir nada. Abrir
  una SQLite en modo escritura puede alterarla (diario, WAL, `VACUUM`
  automático).
- **Identificación.** El número, el IMEI y el modelo salen del `Info.plist`
  de la copia. El IMEI identifica el **terminal**; la línea se identifica
  con el número, la ICCID y la IMSI.
- **La fuga:**
  - el 3 de diciembre a las 21:14:09 UTC, Raúl envió `planos-v3.zip` a
    +34 699 00 11 22 (Javier Soto, de Rivalia Motors);
  - antes hubo llamadas con ese número;
  - el mensaje que pactaba el pago se **borró**, pero su texto seguía en las
    páginas libres de `sms.db`. SQLite no sobrescribe lo borrado salvo con
    `secure_delete` o `VACUUM`.
- **Fechas.** `message.date` cuenta **nanosegundos desde 2001**;
  `ZCALLRECORD.ZDATE`, **segundos desde 2001**. Sin convertirlas bien, la
  línea temporal es falsa.
- **Permisos.**
  - Una linterna con acceso al **micrófono, la cámara y los contactos** es
    desproporcionada: puede ser *spyware* o una app que comercia con datos.
  - En iOS, cada permiso se concedió en un diálogo explícito. El usuario
    aceptó, aunque probablemente sin pensar en para qué.

En un caso real, además:
- se documentaría el **emparejamiento** creado al conectar el iPhone;
- se calcularía el hash de la copia de seguridad completa;
- se analizarían WhatsApp, fotos y ubicaciones (`Photos.sqlite`,
  `knowledgeC.db`);
- se contrastarían los registros del operador con orden judicial;
- todo constaría en el informe pericial con la cadena de custodia del
  terminal.
