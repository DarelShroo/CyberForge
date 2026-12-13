Has convertido un análisis en un **informe pericial**: reproducible,
veraz, correcto, completo y comprensible.

- **Inventario e integridad.**
  - EV-01 y EV-02 coinciden con el acta. **EV-03 no**: la empresa abrió el
    pendrive antes de entregarlo.
  - No invalida automáticamente la evidencia, pero hay que declararlo como
    **limitación**: lo que se diga del pendrive describe la copia
    entregada, no necesariamente el pendrive tal como estaba.
  - Por eso la recepción documenta quién entrega, cuándo, cómo y con qué
    hash.
- **Cronología en UTC.**
  - El registro de la VPN está en hora de Madrid (CET, +01:00 en
    noviembre): 23:14:05 es 22:14:05 UTC.
  - El `Date:` del correo lleva su desfase (+0100).
  - La imagen ext4 guarda los tiempos en UTC.

  Sin normalizar, el correo parecería enviado *antes* del acceso a la VPN.
- **Hechos y conclusiones.**
  - **Hechos**: el acceso de la *cuenta* lmartin (A1), el envío desde la
    *cuenta* de correo (A3) y el fichero de la imagen entregada (A5).
  - **Falso**: que EV-03 coincida con el acta (A7).
  - **Hipótesis**: que la persona fuera Laura Martín (A2), su intención
    (A4), el portátil (A6) y el domicilio (A8). Para convertirlas en hechos
    harían falta otras evidencias:
    - datos de la operadora sobre la IP, con autorización judicial;
    - el portátil y sus registros USB;
    - el segundo factor de la VPN.
  - Hablar de hipótesis no es malo, pero hay que **justificarlas** y no
    venderlas como hechos.
- **Informe.**
  - Lleva el marcado **TLP** (2.0: RED, AMBER+STRICT, AMBER, GREEN o
    CLEAR). Contiene datos personales y va a destinatarios concretos, así
    que AMBER o RED.
  - El **resumen ejecutivo** va al principio, aunque se escribe al final a
    partir de las conclusiones, y sin tecnicismos.
  - El peritaje en un proceso civil se rige por la **Ley de Enjuiciamiento
    Civil**:
    - art. 299 (medios de prueba);
    - arts. 335 y siguientes (dictamen y promesa de objetividad);
    - art. 340 (titulación del perito).

    En el proceso penal rige la LECrim (arts. 456 y siguientes).

**Rúbrica para revisar tu redacción** (no automática):
- ¿Otro perito llegaría a lo mismo con las mismas evidencias y tu
  descripción de herramientas y pasos?
- ¿Cada afirmación es un hecho apoyado en una evidencia o una hipótesis
  justificada?
- ¿Respondes a las preguntas del cliente y dices cuáles no se pueden
  responder y por qué?
- ¿Te ciñes al alcance, con economía del lenguaje?
- ¿Las figuras tienen pie y las horas, zona horaria?
