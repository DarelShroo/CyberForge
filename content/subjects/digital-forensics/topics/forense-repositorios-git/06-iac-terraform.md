## Ampliación: secretos en infraestructura como código

La [infraestructura como código](#/biblioteca/conceptos/infraestructura-como-codigo)
describe servidores, redes, bases de datos y permisos en ficheros
versionados que una herramienta aplica: Terraform/OpenTofu, Ansible,
CloudFormation, manifiestos de Kubernetes. Esos ficheros configuran
recursos que se autentican, así que **atraen secretos**. Y como viven en
Git, todo lo visto en las secciones anteriores se aplica igual.

### Dónde aparecen los secretos en Terraform

| Lugar | Ejemplo del problema |
|:--|:--|
| Argumentos de recursos | `administrator_login_password = "…"` en una base de datos |
| Valores por defecto de variables | `variable "password" { default = "…" }` |
| `terraform.tfvars` y `*.auto.tfvars` | Ficheros pensados para valores por entorno, a menudo con contraseñas |
| Bloques `provider` | `access_key` y `secret_key` escritos en el código |
| `user_data` y scripts de arranque | `export AWS_SECRET_ACCESS_KEY=…` dentro del script de la instancia, legible desde la consola y desde los metadatos de la propia máquina |
| `output` | Una salida que devuelve una contraseña generada |
| **Estado** (`terraform.tfstate`) | Atributos de todos los recursos gestionados, contraseñas y claves generadas incluidas |
| Ficheros de plan (`terraform plan -out`) | Los mismos valores que el estado |

:::fundamental El estado es un secreto
Terraform guarda en el **estado** lo que sabe de cada recurso, y la
documentación de HashiCorp advierte que, en local, ese fichero está **en
texto plano** e incluye los valores secretos de la configuración. Marcar
una variable como `sensitive = true` solo la oculta en la salida de la
consola: **sigue escrita en el estado**. Publicar un `terraform.tfstate` en
un repositorio equivale a publicar todas las credenciales que contiene.
:::

Mitigaciones:

- **estado remoto** en un *backend* con cifrado en reposo y acceso
  restringido (HCP Terraform, S3 con cifrado y bloqueo, Azure Storage…),
  nunca en Git, y `*.tfstate*`, `*.tfvars` y `.terraform/` en `.gitignore`;
- **gestores de secretos** (Vault, AWS Secrets Manager, Azure Key Vault)
  leídos con *data sources*, en lugar de escribir el valor;
- variables de entorno `TF_VAR_nombre` desde la CI, con secretos
  protegidos;
- en versiones recientes de Terraform, **valores efímeros** y **argumentos
  de solo escritura**, que no se guardan en el plan ni en el estado;
- **credenciales de corta duración**: OIDC entre la CI y la nube en lugar
  de claves fijas;
- detección en la CI con escáneres de secretos y de IaC, como **Checkov**,
  de Bridgecrew, el autor de TerraGoat.

### Laboratorio en tu equipo: `bridgecrewio/terragoat`

TerraGoat es un proyecto de Bridgecrew **vulnerable a propósito** para
practicar la seguridad de IaC con Terraform (AWS, Azure y GCP). Sirve para
aplicar las técnicas forenses a un repositorio grande y real. No hace
falta, y no se debe, ejecutar `terraform apply`: el análisis es **solo de
lectura**.

:::laboratorio Preparación reproducible
```bash
git clone https://github.com/bridgecrewio/terragoat.git && cd terragoat
git checkout 729f8da62c6a85ce4af5ad3d123de97776d954c4   # main analizado el 2026-12-20
git rev-parse HEAD                    # anota el SHA en la trazabilidad
git rev-list --all --count            # 298 commits en todas las referencias en esa fecha
gitleaks version                      # anota la versión: los resultados dependen de sus reglas
gitleaks git --redact --no-banner --report-format json --report-path informe_terragoat.json .
```
Las ramas de un proyecto vivo cambian: si tus números no coinciden,
documenta tu fecha, tus SHA y tu versión de gitleaks. El identificador de
un commit garantiza su contenido, pero el de una rama no.
:::

Resultados verificados con gitleaks 8.30.1 el 2026-12-20: 243 commits
escaneados y **9 hallazgos**. El análisis manual añade lo que la
herramienta no vio. Valores redactados:

| # | Hallazgo | Dónde | Cómo se clasifica |
|:--|:--|:--|:--|
| 1 | Pareja de claves de AWS exportada en el `user_data` de una instancia EC2 (`AKIAIOSF…` / `wJalrXUt…`) | `terraform/aws/ec2.tf` (HEAD); desde el 2020-04-02 en `terraform/ec2.tf` (commit `f00e136e`) | Los valores son el **ejemplo de la documentación de AWS** (acaban en `EXAMPLE`): falso positivo como credencial. Pero la **práctica** es un hallazgo real: credenciales en el script de arranque, legibles por quien vea la instancia |
| 2 | Contraseña de SQL Server escrita en el código (`administrator_login_password = "Aa123456…"`) | `terraform/azure/sql.tf`, líneas 15 y 83 (HEAD) | **Verdadero**. gitleaks lo detecta con la regla `hashicorp-tf-password` |
| 3 | Siete contraseñas escritas en el código (`"AdminPas…"`) | `terraform/azure/mssql.tf` (HEAD; creado en `a1d1c1ce`, 2022-01-19) | **Verdadero y falso negativo**: gitleaks no lo informa. Su regla solo acepta letras, dígitos, `=`, `_` y `-` dentro del valor, y estas contraseñas llevan `!` |
| 4 | Contraseña por defecto de una variable (`default = "Aa123432…"`) | `terraform/aws/consts.tf`, `variable "password"` (HEAD) | **Verdadero y falso negativo**: la regla busca la palabra `password` en la misma línea que el valor, y aquí está en la línea del bloque |
| 5 | La misma pareja de ejemplo del hallazgo 1, en un fichero de prueba | `terraform/aws/copy_ec2_pr_test.tf`, solo en la rama sin fusionar `bo156-test-pr-prisma-311` (commit `01479c7b`, 2025-07-13) | Falso positivo como credencial; demuestra que una rama que nadie fusiona sigue publicando lo que contiene |

En el historial de esa versión **no hay** ningún `terraform.tfstate` ni
`.tfvars`: se comprobó con
`git log --all --name-only --format= | grep -iE 'tfstate|tfvars'`. El
riesgo del estado se estudia en la teoría, pero no se puede «encontrar» en
TerraGoat. No hay que inventar hallazgos que no se han reproducido.

:::precision Qué enseñan los falsos negativos
Gitleaks no es peor que otras herramientas: sus reglas por defecto buscan
equilibrio entre ruido y cobertura. En IaC conviene **añadir reglas
propias** (por ejemplo, cualquier `*_password` con un literal entre
comillas en ficheros `.tf`) y combinar el escáner de secretos con un
analizador de IaC, que razona sobre la estructura (un argumento de
contraseña con un valor literal) y no solo sobre patrones de texto.
:::

### Evaluar la exposición en IaC

Además de las preguntas habituales (desde cuándo, en qué referencias,
quién tenía acceso), en IaC hay que preguntarse:

- **qué recurso protege** la credencial y qué permisos le da Terraform: una
  contraseña de administrador de una base de datos vale más que un token de
  lectura;
- si el recurso **llegó a desplegarse** con ese valor, y en qué entornos. El
  mismo código suele aplicarse en desarrollo, preproducción y producción;
- **dónde está el estado** y quién puede leerlo: si el repositorio tenía un
  `tfstate`, hay que revocar **todas** las credenciales que contiene, no
  solo las que aparecen en los `.tf`;
- qué copias del código y del estado existen: la CI, los módulos
  compartidos, los forks y los equipos de cada administrador.
