Has hecho el ciclo completo de una **auditoría interna de cumplimiento en
materia de prevención**:

- **Nivel de partida («AS IS») frente a nivel objetivo («TO BE»).** El
  informe con los seis veredictos es la auditoría inicial que pide la
  unidad: primero se conoce el nivel de seguridad existente y después se
  corrige. El grado de cumplimiento (2/6) es el indicador que la dirección
  verá mejorar en la siguiente revisión, como mínimo a los seis meses o
  tras cualquier cambio significativo.
- **Evidencias, no impresiones.**
  - Un cortafuegos «instalado» con política *accept* no protege.
  - Una copia programada que apunta a una carpeta inexistente no copia
    nada.
  - Un control se audita comprobando su **efecto**: la regla que filtra,
    la copia que se restaura.
- **Del decálogo a la práctica.**
  - Principio 3: denegar por defecto.
  - Principio 4: cerrar lo que sobra, también su arranque automático.
  - Principios 5 y 7: cifrado **asimétrico** con la clave pública de
    auditoría, de modo que solo descifra quien tiene la privada, y
    `shred` del original.
  - Principio 6: contraseñas que caducan y con longitud mínima. Ojo:
    `login.defs` solo afecta a las cuentas nuevas y las existentes se
    corrigen con `chage`.
  - Principio 10: permisos mínimos y ningún SUID de más.
  - Principio 8: copias que de verdad funcionan y que no guardan en claro
    lo que debería ir cifrado.
- **Concienciación.**
  - La newsletter externa lleva a proveedores y clientes los mismos
    mensajes que la formación interna: enlaces y adjuntos, contraseñas,
    actualizaciones y copias.
  - Se filtra todo lo que ayudaría a un atacante: direcciones, nombres de
    equipos y cuentas, rutas.
- **Mejora continua.** Repetir la auditoría con los mismos controles y
  comparar el grado de cumplimiento es el esquema de mejora continua
  (PDCA, *kaizen*) o de madurez que pide la tarea de la unidad.
