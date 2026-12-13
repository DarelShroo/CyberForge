**Recambios Ficticios S.L.** fabrica repuestos de automóvil. La dirección ha
aprobado una política de protección del puesto de trabajo basada en el
**Decálogo básico de ciberseguridad del CCN**. Como primer paso del plan de
prevención, el CISO te encarga una **auditoría interna de cumplimiento** de
**PC-ADMIN-03**, el equipo del departamento de administración: guarda las
nóminas y se usa también para dar soporte al teletrabajo.

La política (`/root/auditoria/politica.txt`) fija seis controles
verificables, C1–C6:

| Control | Principio del decálogo |
|---|---|
| C1 Cortafuegos con denegación por defecto | 3. Software de seguridad |
| C2 Sin servicios expuestos salvo SSH | 4. Superficie de exposición |
| C3 Nóminas cifradas con la clave de auditoría | 5 y 7. Cifrado y borrado seguro |
| C4 Contraseñas: ninguna vacía, caducidad y longitud | 6. Contraseñas |
| C5 Permisos de la carpeta y sin SUID ajenos | 10. Revisar permisos |
| C6 Copia diaria que funciona | 8. Copias de seguridad |

El encargo, en orden:

1. **Auditar** el estado de partida, control a control, con órdenes y no
   por intuición. Deja el veredicto y el grado de cumplimiento en
   `/root/auditoria/informe.txt`.
2. **Corregir** lo que no cumpla: superficie de exposición, cifrado,
   cuentas y permisos, y copias.
3. Redactar la **newsletter externa** de ciberseguridad para proveedores y
   clientes. La cultura de seguridad abarca también la cadena de
   suministro. Al ser externa, no puede revelar ningún detalle interno.

**Cómo se comprueba.**
- En cada reinicio fallan **cuatro controles**, pero no siempre los mismos
  ni de la misma forma. El informe se compara con el estado real del
  equipo al empezar el intento.
- Las correcciones se verifican en el sistema:
  - reglas de nftables y servicios en escucha;
  - un descifrado de prueba con la clave **privada** de auditoría, que tú
    no tienes;
  - `/etc/shadow`, `chage`, permisos y SUID;
  - una **ejecución real** de la copia, cuyo contenido se revisa.
- La newsletter debe seguir la estructura de boletín de la unidad, incluir
  recomendaciones útiles y no filtrar IP, equipos, cuentas ni rutas
  internas.

Todo es ficticio: empresa, empleados, DNI e IBAN son inventados.
