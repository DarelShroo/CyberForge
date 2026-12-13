El 7 de diciembre, el equipo de sistemas de **ACME** descubre que el
**registro de auditoría de su cuenta de AWS** (CloudTrail) lleva horas
detenido. Nadie de la empresa lo ha parado.

La cuenta aloja la web, las copias y los documentos de **Recursos Humanos**.

Por la vía prevista en el contrato con el proveedor, has recibido una
**copia del bucket de registros** con su estructura real:
- los ficheros `.json.gz` de CloudTrail, uno por hora;
- el **fichero de resumen** (*digest*), que guarda el SHA-256 de cada
  registro tal como se escribió.

Tu trabajo es reconstruir el incidente:

1. **¿Son íntegros los registros?** Compáralos con el resumen.
2. **¿Cómo entró el atacante?** Cuenta, IP, hora y si había doble factor.
3. **¿Qué dejó para volver?** La persistencia.
4. **¿Qué se llevó?** El alcance, y si hay datos personales.
5. **¿Qué hizo para ocultarse?**

La pista: los registros de CloudTrail son JSON. Con `zcat` y `jq` se filtran
igual que lo hace un SIEM.

**Cómo se comprueba.**
- Tus hallazgos de `/root/caso/informe.txt` y la lista de objetos se comparan
  con lo que contienen de verdad los registros.
- Se verifica que la copia de los registros **sigue intacta**.
