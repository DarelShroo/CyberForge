## Drupal 7 y CVE-2018-7600

En DC-1, la cabecera HTTP `X-Generator: Drupal 7` identifica el gestor de
contenidos (CMS) **Drupal**. Es el caso ideal para practicar la verificación:
hay un CVE famoso, conocido como **Drupalgeddon 2**, y es fácil que una IA lo
presente como un hecho sobre la máquina.

### El aviso y el CVE

- **CVE-2018-7600** es el identificador del fallo.
- **SA-CORE-2018-002** es el aviso de seguridad (*security advisory*) que
  publicó el proyecto Drupal sobre él.
- Es una ejecución remota de código **sin autenticación**: no hace falta tener
  cuenta para que el fallo sea relevante. Por eso se priorizó con urgencia.
- Está en el concepto [Drupalgeddon 2](#/biblioteca/conceptos/drupalgeddon2).

Según el aviso, afecta a:

| Rama | Versiones afectadas | Versión corregida |
|:--|:--|:--|
| Drupal 7.x | anteriores a 7.58 | **7.58** |
| Drupal 8.0.x a 8.3.x | anteriores a 8.3.9 | **8.3.9** |
| Drupal 8.4.x | anteriores a 8.4.6 | **8.4.6** |
| Drupal 8.5.x | 8.5.0 | **8.5.1** |

### Rama frente a versión exacta

La cabecera dice «Drupal 7». Eso es la **rama** (la serie 7.x), no la
**versión exacta** (7.26, 7.57, 7.58…). La rama sola no permite decidir:

- Drupal 7.58 o posterior **no** es vulnerable a este fallo.
- Drupal 7.57 o anterior **puede** serlo.

Por eso «Drupal 7, luego vulnerable a CVE-2018-7600» es un **indicio**, no una
confirmación. La conclusión correcta es «hay que averiguar la versión exacta».

:::precision El parche aparte
Una versión antigua no equivale a vulnerabilidad confirmada. Los sistemas
pueden tener el arreglo **aplicado por separado** sin cambiar el número de
versión (un parche suelto del aviso, o la corrección que una distribución
retroporta a su paquete). En Drupal 7, el arreglo añade el fichero
`includes/request-sanitizer.inc` y lo carga desde `includes/bootstrap.inc`.
Es el mismo problema que con otros
[falsos positivos por backport](#/biblioteca/conceptos/falso-positivo-backport):
el número de versión es una pista, no un veredicto.
:::

### Cómo se verifica sin explotar

El objetivo es decidir si la afirmación de la IA es confirmada, indicio o falsa
**sin ejecutar el ataque**. En la práctica, y solo sobre DC-1:

1. **Identificar la rama.** `curl -I http://<IP_DC1>/` y buscar
   `X-Generator` (indicio).
2. **Buscar la versión.** En Drupal 7, el fichero público `CHANGELOG.txt` de la
   raíz suele empezar con la última versión instalada. Se lee con
   `curl -s http://<IP_DC1>/CHANGELOG.txt | head -n 5`. Si el sitio la oculta o
   la ha borrado, no hay respuesta y la versión queda desconocida.
3. **Comparar con el aviso.** Si la versión es anterior a 7.58, la máquina
   **es candidata**; si es 7.58 o posterior, el CVE no aplica.
4. **Comprobar el parche aparte.** Con acceso autorizado al código, buscar
   `includes/request-sanitizer.inc` y ver que `includes/bootstrap.inc` lo
   carga. Pedirlo por HTTP no sirve: el `.htaccess` de Drupal 7 deniega los
   ficheros `.inc`, así que la respuesta normal es 403 exista o no.
5. **Declarar el estado.** «Drupal 7» solo: indicio. Versión anterior a 7.58
   según `CHANGELOG.txt`: indicio fuerte, aún sin confirmar. La confirmación
   exige una prueba directa y autorizada, y está fuera de este tema: aquí se
   documenta y se prioriza, no se explota.

:::avanzado Por qué no se explota para «confirmar»
Ejecutar un exploit para comprobar un aviso modifica el sistema y puede
dañarlo. Las reglas de compromiso de la práctica limitan la actividad a lo
autorizado, y un informe de verificación puede ser suficiente sin ir más lejos.
No se incluyen aquí cargas útiles ni pasos de explotación.
:::

### En DC-1 hay un segundo problema

Drupal no conectaba con MySQL y respondía HTTP 500. Un sitio roto **no se
puede asumir** vulnerable ni seguro: el estado de la aplicación afecta a lo que
se puede observar, y el ruido de Nikto sale de ahí. Esta máquina muestra por qué
una IA que concluye «explotable» a partir de una cabecera comete tres errores
a la vez: confunde rama y versión, ignora el parche aparte y no mira el
estado real del servicio.

### `settings.php` y mitigaciones

El fichero `sites/default/settings.php` contiene las **credenciales de la
base de datos**. Debe cumplir:

- **No legible por otros usuarios** del sistema.
- **No escribible por el usuario del servidor web** (`www-data`).
- Permisos típicos: `440` o `640`, con propietario `root` y grupo `www-data`
  (el grupo puede leerlo para servir la web; nadie más).

```bash
# Comprobar permisos y propietario (con acceso autorizado al sistema)
ls -l <raíz_web>/sites/default/settings.php
```

Mitigaciones generales frente a este tipo de fallo (por orden de prioridad):

1. **Actualizar** a una versión corregida (en Drupal 7, 7.58 o posterior) o
   aplicar el parche del aviso. La 7.58 corrige este CVE, no los posteriores
   (la 7.59 ya corrigió otro fallo grave), y Drupal 7 no recibe soporte de
   seguridad desde el 5 de enero de 2025: la solución duradera es migrar.
2. **Reducir la exposición**: no publicar el CMS si no hace falta, filtrar por
   red y quitar ficheros informativos como `CHANGELOG.txt`.
3. **Mínimo privilegio**: el usuario de la web sin permiso de escritura sobre
   el código ni sobre `settings.php`.
4. **Supervisar**: registros del servidor y alertas sobre peticiones
   anómalas.

La mitigación 2 también es una **decisión de verificación**: quitar
`CHANGELOG.txt` dificulta que el atacante averigüe la versión, pero también que
tú la compruebes desde fuera. Es un compromiso aceptado.

### Resumen: qué dice la IA y qué se acepta

| La IA afirma… | Estado correcto | Qué falta |
|:--|:--|:--|
| «Es Drupal 7» | Indicio | Versión exacta |
| «Es vulnerable a CVE-2018-7600» | Indicio, por la rama | Versión anterior a 7.58 y ausencia del parche |
| «Es explotable» | No verificada | Prueba directa y autorizada (fuera de este tema) |
| «Actualiza a 7.58 o posterior» | Confirmada | Es la corrección del aviso oficial |

Enlaces a fuentes oficiales: el
[aviso SA-CORE-2018-002](https://www.drupal.org/sa-core-2018-002) y la ficha
del [NVD](https://nvd.nist.gov/vuln/detail/CVE-2018-7600). Más sobre el
sistema en el concepto [Drupal](#/biblioteca/conceptos/drupal).
