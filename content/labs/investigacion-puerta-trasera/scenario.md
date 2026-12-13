Una mañana salta una alerta en el SOC de **Unp4wn4ble Systems**: tráfico
inusual entre `10.0.2.7` y el puerto **6666** de **Work-PC** (`10.0.2.4`).

El usuario cuenta que recibió un correo con una «versión mejorada» de
PuTTY, la ejecutó, no notó nada y siguió trabajando. Mientras tanto,
seguridad intenta retener a un intruso que huye. No lo consigue, pero se le
cae un **pen drive**. En Work-PC falta el documento **«Fórmula de la
felicidad.docx»**.

Estás en Work-PC, todavía encendido. Tu trabajo, en este orden:

1. **Recoger lo volátil** antes de tocar nada: procesos y conexiones.
2. **Comprobar la integridad**:
   - ¿es legítimo lo que se descargó? Que «funcione» no prueba nada;
   - ¿es íntegra la imagen del pen?
3. **Investigar la persistencia**: el binario, el servicio, el cron y la
   regla de cortafuegos que abren la puerta, y quién lo ejecutó.
4. **Analizar el pen**: ¿está ahí el documento? Su nombre y su extensión
   pueden mentir; su hash, no.
5. **Compartir los indicadores** (IoC) con el CSIRT y los proveedores.
6. **Contener** sin destruir la evidencia: detener la puerta trasera,
   eliminar la persistencia y la regla, y guardar la muestra en
   cuarentena.

**Cómo se comprueba.**
- Lo recogido y los hallazgos se comparan con el estado real del sistema y
  con las huellas del escenario.
- La contención se verifica en el sistema: proceso, puerto, servicio, cron
  y cortafuegos.
- Se exige que la evidencia volátil y la muestra se hayan conservado.
