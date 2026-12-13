## Inyección SQL: del riesgo al requisito

La tarea de la unidad une las piezas: un **CVE** real, el **requisito ASVS**
que lo previene y la **prueba** de una inyección en una aplicación con dos
niveles de seguridad.

### Un CVE de inyección: CVE-2023-39417

| | |
|:--|:--|
| **Descripción** | Inyección SQL en los **scripts de extensiones** de PostgreSQL: si un script usa `@extowner@`, `@extschema@` o `@extschema:…@` dentro de una construcción entrecomillada (`$$…$$`, `'…'` o `"…"`), el valor sustituido puede romper las comillas |
| **Impacto** | Un usuario con privilegio `CREATE` en la base de datos puede **ejecutar código arbitrario como el superusuario** inicial, si un administrador instaló una extensión vulnerable de terceros marcada como *trusted*. CVSS 3.1: **8,8** (alta). CWE-89 |
| **Productos y versiones** | PostgreSQL 11 a 15 anteriores a 11.21, 12.16, 13.12, 14.9 y 15.4 (y la beta de la 16) |
| **Soluciones** | Actualizar a esas versiones o posteriores; revisar las extensiones de terceros instaladas; no conceder `CREATE` en la base de datos a usuarios que no lo necesitan (mínimo privilegio) |

Muestra que la inyección no es solo cosa de formularios web: aparece en
cualquier sitio donde **un dato se pega dentro de una orden SQL**.

### Cómo se produce

Una aplicación busca un usuario por su identificador construyendo la consulta
como texto:

```python
consulta = f"SELECT nombre, apellido FROM usuarios WHERE id = '{id_}';"
```

| Entrada | Consulta que recibe la base de datos | Resultado |
|:--|:--|:--|
| `1` | `… WHERE id = '1';` | El usuario 1 |
| `'''` | `… WHERE id = ''''';` | **Error de sintaxis**: las comillas quedan desparejadas. El mensaje de error confirma que la entrada llega sin filtrar a la consulta |
| `' OR '1'='1` | `… WHERE id = '' OR '1'='1';` | **Todos** los usuarios: la condición es siempre cierta (*tautología*) |
| `%' AND activo = 0 -- ` (en una búsqueda con `LIKE '%…%' AND activo = 1`) | `… LIKE '%%' AND activo = 0 -- %' AND activo = 1` | Lo que el filtro ocultaba: `--` comenta el resto de la consulta |

La entrada del usuario deja de ser un **dato** y pasa a ser **código SQL**.

### Nivel bajo frente a nivel «imposible»

Entornos de práctica como DVWA (*Damn Vulnerable Web Application*) ofrecen
el mismo formulario con distintos niveles de seguridad para comparar el
código. En el nivel **bajo** la consulta se concatena como arriba. En el
nivel **imposible**:

1. Se **valida** la entrada: si no es un número, no se consulta nada
   (validación positiva, ASVS 5.1.3).
2. La consulta es **preparada** (parametrizada): el texto de la consulta y
   los datos viajan **por separado**, y el motor nunca interpreta el dato
   como SQL (ASVS 5.3.4).
3. Se limita el resultado (`LIMIT 1`) y se comprueba que llega exactamente
   una fila.
4. Se añade un **token anti-CSRF** a la petición.
5. Los errores de la base de datos **no** se muestran al usuario (ASVS
   7.4.1).

```python
if not id_.isdigit():                      # validación
    return []
consulta = "SELECT nombre, apellido FROM usuarios WHERE id = ? LIMIT 1"
filas = conexion.execute(consulta, (int(id_),)).fetchall()   # parámetro
```

Con `'''` o `' OR '1'='1` la aplicación no devuelve nada ni da error: la
validación descarta la entrada y, aunque no lo hiciera, la consulta
compararía el identificador con el texto literal `' OR '1'='1`.

> **Las soluciones que no lo son.** Quitar las comillas de la entrada,
> «escaparlas» a mano o filtrar palabras como `OR` o `UNION` se salta con
> facilidad y rompe datos legítimos (un apellido como O'Connor). La defensa
> es la **consulta parametrizada**; la validación y el mínimo privilegio de la
> cuenta de la base de datos son capas adicionales.

### Practícalo

El laboratorio **Inyección SQL: probar, entender y corregir** reproduce la
tarea en una aplicación interna de Julián, con nivel bajo e imposible:
provocar el error con comillas, reconstruir la consulta, extraer datos con
una tautología, descubrir cuentas ocultas y, por último, corregir el código
con consultas parametrizadas sin romper las búsquedas legítimas.
