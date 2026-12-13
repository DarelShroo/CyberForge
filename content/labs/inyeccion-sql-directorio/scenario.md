**Julián** tiene que publicar una aplicación web que consulta una base de datos y sabe que la **entrada de los usuarios** es uno de sus principales riesgos: la inyección está en el Top 10 de OWASP. Antes de ponerla en producción prueba la aplicación interna que ya usa la empresa, un **directorio de empleados**, igual que haría con DVWA.

La aplicación escucha en `http://127.0.0.1:8000`:

| Ruta | Qué hace |
|:--|:--|
| `/usuario?id=N` | Nombre y apellido del empleado `N` |
| `/buscar?apellido=T` | Empleados **en activo** cuyo apellido contiene `T` (las cuentas dadas de baja no se muestran) |
| `/codigo` | Código del nivel de seguridad activo (como «View Source» en DVWA) |

Igual que DVWA, tiene dos niveles de seguridad que se cambian con `directorio-nivel bajo` o `directorio-nivel imposible`. El código está en `/opt/lab/directorio`: `consultas.py` es el nivel bajo (el que usa la empresa) e `imposible.py` la versión de referencia de la búsqueda por identificador. El servidor vuelve a cargar `consultas.py` en cada petición, así que tus cambios se aplican al momento.

Para enviar caracteres especiales (comillas, espacios, `%`), deja que `curl` los codifique:

```
curl -G http://127.0.0.1:8000/usuario --data-urlencode "id=1"
```

Cada petición queda en `/var/log/directorio/accesos.log`, y las comprobaciones lo usan para saber qué pruebas has hecho. Tus respuestas van en `/root/informe/`. La base de datos se abre en **solo lectura**: puedes probar lo que quieras sin estropearla.
