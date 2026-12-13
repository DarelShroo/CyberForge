Lunes, 7 de diciembre de 2026, 08:00. En **FS-COMERCIAL**, el servidor de
ficheros del área comercial, los documentos aparecen como `*.lock` y hay
una nota de rescate en `/srv/datos`: pagar 2 BTC o se publica la lista de
clientes. El CISO te encarga la respuesta completa, sin desconcierto y en
orden:

1. **Causa raíz**: por dónde entró, con qué cuenta, desde dónde, cómo
   consiguió la contraseña, cuándo y qué se llevó.
2. **Erradicación**: elimina todo lo que dejó el atacante y cierra la vía
   de entrada, pero no rompas lo legítimo.
3. **Restauración** desde la **última copia limpia**. Cuidado: una copia
   reciente puede contener el malware dormido.
4. **Vigilancia en cuarentena**: un script programado que avise si la
   muestra reaparece.
5. **Escalado**: peligrosidad según la Guía Nacional, a quién se notifica y
   qué se decide sobre el rescate.
6. **Lecciones aprendidas**: causa, coste y medidas.

La empresa es privada y no presta servicios esenciales. Tienes los
indicadores del CSIRT en `/root/caso/ioc.txt` y los datos del coste en
`/root/caso/datos-coste.txt`. Las copias de `/srv/copias`, `auth.log` y los
ficheros del caso son evidencias: no se modifican.

**Cómo se comprueba.**
- Los hallazgos se comparan con los registros y las huellas del escenario.
- La erradicación y la restauración se verifican en el sistema: cuentas,
  claves, cron, binarios, cortafuegos y el contenido exacto de `/srv/datos`.
- La vigilancia se prueba de verdad: se deja la muestra con otro nombre y
  tu script debe avisar.
- Las lecciones deben tener las tres secciones, el coste correcto y medidas
  que ataquen la causa.

Todo es ficticio: la «muestra» es un script que no hace nada.
