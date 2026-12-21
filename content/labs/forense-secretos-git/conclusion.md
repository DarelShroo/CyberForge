Borrar un fichero no borra su historia. En Git, la exposición de un
secreto dura mientras exista **cualquier** referencia u objeto que lo
contenga, en el servidor o en cualquier copia. La única medida que lo
neutraliza de verdad es **revocarlo**.

### Solución comentada

1. **Adquisición.** La huella del tar coincide con la de la cadena de
   custodia. Se extrae el directorio completo en lugar de clonar: un clon
   desde el servidor (o un `git bundle`) solo transfiere lo alcanzable, y
   aquí hay un commit que ninguna referencia alcanza. La copia de una ruta
   local es la excepción engañosa: Git copia o enlaza el directorio de
   objetos entero.
2. **Referencias.** `git rev-list --count HEAD` da **6** y
   `git rev-list --count --all` da **8**. Los dos que faltan son el commit
   de `feature/pagos`, rama sin fusionar (`git branch --no-merged main`),
   y el de la demo, cuya rama se borró del servidor pero sigue alcanzable
   desde la etiqueta anotada `v0.9-demo`. `git branch -a` no habría
   mostrado esa etiqueta: la vista completa la da `git for-each-ref`.
3. **Inventario.**

   | Secreto | Fichero | Commit que lo introduce | Visibilidad |
   |:--|:--|:--|:--|
   | Clave de acceso de AWS | `config/aws.ini` | «Configuración de despliegue en AWS» (4 nov.) | Historial: retirada con `git rm` el 5 nov. |
   | Contraseña de PostgreSQL | `config/settings.py` | «Conexión con la base de datos de preproducción» (10 nov.) | **HEAD** |
   | Token de la pasarela de pagos | `pagos/cliente.py` | «Pagos: integración con la pasarela (WIP)» (12 nov.) | Historial: solo en `feature/pagos` |
   | Clave privada SSH ed25519 | `deploy/id_ed25519` | «Demo para el cliente» (6 nov.) | Historial: solo la etiqueta `v0.9-demo` |
   | Contraseña del registro (en la URL) | `.gitlab-ci.yml` | Commit original del 14 nov., 09:12 | **Inalcanzable** |

   `docs/despliegue-aws.md` contiene el ejemplo publicado en la
   documentación de AWS, que termina en `EXAMPLE`, y `.env.example` un
   marcador (`cambia-esto`). Un detector los marca, pero el analista los
   descarta: son **falsos positivos**.
4. **Inalcanzable.** `git fsck --unreachable --no-reflogs` muestra un
   commit, su árbol y un blob sin referencias. Es el commit que se publicó
   con la contraseña en la URL y se sustituyó 19 minutos después con
   `--amend` y `git push --force`. Los repositorios bare no tienen reflog
   por defecto y el servidor no había ejecutado `gc`: el objeto seguía ahí.
   Quien clonó o hizo `fetch` en esos 19 minutos también lo tiene.
5. **Escaneo.** Un script que recorre `git log --all -p` encuentra los
   cuatro secretos alcanzables y los dos falsos positivos. **No** encuentra
   el commit inalcanzable: `git log --all`, y con él gitleaks en modo
   `git`, solo recorre lo alcanzable desde las referencias. La herramienta
   automatiza la búsqueda, pero no sustituye a la investigación.
6. **Preservación.** `git update-ref refs/forense/inalcanzable <sha>` en la
   copia de trabajo, nunca en el original, hace alcanzable el commit.
   Después, `git bundle create … --all` y `sha256sum`. El bundle es una
   evidencia derivada que otro analista puede verificar y reproducir.
7. **Limpieza.** La reescritura del administrador dejó tres referencias
   que aún alcanzan secretos:
   - `refs/original/refs/heads/main` y `refs/original/refs/heads/feature/pagos`:
     las copias de seguridad que crea `filter-branch` y que `push --mirror`
     subió al servidor;
   - `refs/tags/v0.9-demo`: sin `--tag-name-filter`, las etiquetas no se
     reescriben.

   Aunque se borraran, los objetos persisten hasta expirar los reflogs y
   ejecutar `git gc --prune=now`, y en el servidor ya había un commit
   inalcanzable. Por eso se usa `git filter-repo`, que reescribe todas las
   referencias, etiquetas incluidas, y no deja `refs/original`. Además se
   ejecuta en un clon espejo nuevo y se **verifica** con los mismos
   escaneos.
8. **Respuesta.** El orden importa:
   1. **revocar y rotar** las cinco credenciales, empezando por las de
      mayor impacto (AWS y la clave SSH de despliegue);
   2. **revisar los registros** de cada proveedor (CloudTrail, accesos a la
      base de datos, el registro y la pasarela) desde la fecha de cada
      commit, para distinguir expuesta de comprometida, y preservarlos;
   3. **notificar** al responsable de seguridad y documentar;
   4. **eliminar la exposición histórica** con `git filter-repo`,
      coordinando con el administrador: main está protegida y el force push
      necesita una excepción autorizada y temporal;
   5. pedir que todos vuelvan a clonar, revisar **forks, clones y cachés**
      (CI, plataformas, copias del cliente) y verificar.

   Reescribir primero no invalida una credencial que alguien ya copió y
   además destruye evidencias.

### Para profundizar

- Repite el análisis con `trufflesecurity/test_keys` en tu equipo y con
  gitleaks. Compara qué detecta la herramienta con lo que encuentras a
  mano: la URL con usuario y contraseña de `test_keys` es un buen ejemplo.
- Infraestructura como código: `bridgecrewio/terragoat` tiene contraseñas
  en ficheros Terraform que gitleaks no detecta con su configuración por
  defecto. La sección de IaC del tema explica por qué.
