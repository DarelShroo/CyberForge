La **Agencia de Trámites Digitales (ATD)** es un organismo público
autonómico ficticio, sujeto al **Esquema Nacional de Seguridad**. Esto ha
pasado entre el 9 y el 10 de diciembre de 2026:

- un correo de «renovación de certificado» robó la contraseña de una cuenta
  de administración;
- el atacante entró por la VPN, se dio privilegios de dominio y se llevó la
  base de expedientes de la ciudadanía;
- de madrugada cifró servidores y puestos, y la sede electrónica se quedó
  sin servicio.

La respuesta técnica ya está en marcha. A ti, en la Oficina de Seguridad,
te toca la **notificación**, con la Guía nacional de notificación y gestión
de ciberincidentes en la mano:

1. **Valorar**:
   - peligrosidad, con las Tablas 3 y 4;
   - impacto, con la Tabla 5, calculado a partir de los registros;
   - nivel que rige la notificación y si es obligatoria.
2. **Decidir a quién**: CSIRT de referencia y ventanilla única, organismos
   receptores, notificación interna y afectados.
3. **Calcular los plazos** (Tablas 7 y 9) y mantener el identificador del
   CSIRT en el asunto.
4. **Rellenar el formulario** de la Tabla 6 con datos coherentes con los
   registros.
5. **Redactar el comunicado** a la ciudadanía afectada (art. 34 del RGPD).

Tienes:
- `/root/notificacion/caso.txt`, el inventario y los partes de horas;
- la respuesta del CSIRT;
- los eventos del SIEM, el estado del EDR y la monitorización de la sede,
  en `/var/log`.

**Cómo se comprueba.**
- Los equipos afectados, las horas de interrupción y el esfuerzo **cambian
  en cada reinicio**, y con ellos el impacto y los plazos. Hay que
  calcularlos, no recordarlos.
- Cada entrega se compara con lo que se deriva de los registros de tu
  intento y con las tablas de la Guía.
- El comunicado debe tener el contenido del artículo 34 del RGPD sin
  revelar equipos, IP ni cuentas internas.

Organismo, personas, dominios y direcciones son ficticios.
