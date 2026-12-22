Has hecho el recorrido completo de una inyección SQL, del síntoma a la corrección:

- **Detección**: unas comillas desparejadas producen un error de la base de datos. Ese error indica que la entrada llega **sin filtrar** a la consulta, y además da pistas al atacante: por eso el nivel imposible muestra un mensaje genérico (ASVS 7.4.1).
- **Explotación**: con una **tautología** (`' OR '1'='1`) la condición siempre es cierta y salen todas las filas. Con un **comentario** (`--`) se anula el resto de la consulta, incluido el filtro `AND activo = 1` que ocultaba las cuentas dadas de baja. Ocultar datos en la interfaz no es un control de acceso (A01 del Top 10).
- **Comparación**: el nivel imposible **valida** la entrada (solo números), usa una **consulta preparada** y espera una sola fila. La misma entrada ya no hace nada.
- **Corrección**: con **consultas parametrizadas** el dato viaja aparte y nunca se interpreta como SQL. Es el requisito **ASVS v4.0.3-5.3.4** (niveles 1, 2 y 3) contra la debilidad **CWE-89**. Quitar o duplicar comillas a mano es frágil y rompe datos legítimos como «O'Connor».

Defensa en profundidad: además de parametrizar, la cuenta de la aplicación debería tener el **mínimo privilegio** en la base de datos (aquí, solo lectura), y los errores deberían registrarse sin mostrarse al usuario.

Sigue con [DVWA en tu equipo: detectar, comparar y corregir una inyección SQL](#/laboratorios/dvwa-sql-injection).
