En **ACME Ingeniería** sospechan que **Raúl Gómez**, un ingeniero de diseño,
ha enviado los **planos del nuevo modelo** a un competidor a cambio de
dinero. En su portátil corporativo no hay rastro: el canal pudo ser su
**iPhone personal**.

Raúl ha firmado el **consentimiento** y ha entregado el teléfono y su código.
El técnico de guardia hizo una **extracción lógica**: una copia de seguridad
**cifrada** con Finder, que ya está descifrada con las rutas internas de iOS
en `/evidencias/movil`.

Tu trabajo como analista:

1. **preservar** la extracción con sus huellas;
2. **identificar** el terminal;
3. **reconstruir** los mensajes y llamadas con el competidor, incluido lo
   que se **borró**;
4. revisar los **permisos** que tienen concedidos las aplicaciones.

Todo se hace con `sqlite3`, `strings` y `grep`, igual que trabajan por dentro
iLEAPP o las *suites* comerciales.

**Reglas.**
- La extracción no se modifica. Abrir una base SQLite en modo escritura
  puede cambiarla: usa `sqlite3 -readonly` o una copia.
- Las fechas se expresan en **UTC**.

**Cómo se comprueba.**
- Las huellas de la extracción se comparan con las calculadas al preparar el
  escenario.
- Los hallazgos de `/root/caso/informe.txt` se comparan con los datos
  reales.
- Los permisos se cotejan con `TCC.db`.
- Se verifica en cada paso que la extracción **sigue intacta**.
