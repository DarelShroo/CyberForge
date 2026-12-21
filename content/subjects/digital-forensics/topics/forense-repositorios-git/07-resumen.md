## Resumen

- Git guarda **objetos inmutables** (blobs, árboles, commits y etiquetas)
  identificados por el hash de su contenido. Los commits forman un **DAG**.
  Las **referencias** (ramas, etiquetas, remotas, `refs/pull`,
  `refs/original`) son nombres que apuntan a ese grafo.
- Un secreto sigue expuesto mientras **cualquier referencia u objeto** lo
  contenga, en el servidor o en cualquier copia. `git rm` y editar el
  fichero solo crean un commit nuevo: los anteriores conservan el valor.
- `git log` recorre desde HEAD; `git log --all`, desde todas las
  referencias. Las ramas sin fusionar y las etiquetas de ramas borradas
  solo aparecen con `--all` o con `git for-each-ref`. Los objetos
  **inalcanzables** (amend, push forzado, rama borrada) solo aparecen con
  `git fsck --unreachable --no-reflogs` sobre una **copia del directorio**:
  ni un clon desde el servidor ni un bundle los traen.
- `-G` busca patrones en los diffs y `-S` encuentra dónde cambia el número
  de apariciones de un texto. `git show <sha>:<fichero>` recupera
  cualquier versión.
- **Gitleaks** (`gitleaks git` desde la 8.19; `detect` en versiones
  anteriores) automatiza la búsqueda sobre el historial y produce un
  informe JSON con huella por hallazgo. Tiene falsos positivos (ejemplos de
  documentación) y falsos negativos (URL con credenciales, contraseñas con
  caracteres que sus reglas no admiten). No ve los objetos inalcanzables.
  **Un escaneo no es una auditoría.**
- Respuesta: **revocar y rotar primero**, revisar los registros para
  distinguir **expuesta** de **comprometida**, preservar evidencias y solo
  después eliminar la exposición histórica con `git filter-repo`, en un
  clon espejo nuevo, con verificación y coordinación con el administrador.
  Un force push bloqueado por la protección de ramas es un control: se pide
  una excepción autorizada, nunca se rodea.
- La reescritura no llega a **clones, forks, cachés ni copias** de la CI.
  Por eso la verificación final es que la credencial antigua ya no sirve.
- En IaC, además del código, el **estado de Terraform** guarda secretos en
  texto plano. `sensitive = true` no lo evita.

:::referencia Documentación de referencia
**Oficial (herramientas y proyectos)**

- *Pro Git*, cap. 10 «Git Internals»: [objetos](https://git-scm.com/book/en/v2/Git-Internals-Git-Objects), [referencias](https://git-scm.com/book/en/v2/Git-Internals-Git-References) y [mantenimiento y recuperación de datos](https://git-scm.com/book/en/v2/Git-Internals-Maintenance-and-Data-Recovery). Proyecto Git. El modelo de objetos y cómo recuperar objetos perdidos.
- Manual de Git: [git-log](https://git-scm.com/docs/git-log) (`--all`, `-G`, `-S`, `--diff-filter`), [git-fsck](https://git-scm.com/docs/git-fsck) (`--unreachable`, `--no-reflogs`), [git-bundle](https://git-scm.com/docs/git-bundle), [gitglossary](https://git-scm.com/docs/gitglossary) (alcanzable, colgante) y [git-filter-branch](https://git-scm.com/docs/git-filter-branch) (su advertencia contra el uso). Proyecto Git.
- [git-filter-repo](https://github.com/newren/git-filter-repo). Proyecto de Elijah Newren, recomendado por Git. Opciones `--invert-paths`, `--replace-text` y `--sensitive-data-removal`.
- [Gitleaks](https://github.com/gitleaks/gitleaks). Proyecto Gitleaks. Modos `git`, `dir` y `stdin`, cambio de la 8.19, formato del informe y `.gitleaksignore`.
- [Removing sensitive data from a repository](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository). GitHub Docs. Primero revocar, efectos de la reescritura, forks, cachés y referencias de pull requests.
- [About secret scanning](https://docs.github.com/en/code-security/secret-scanning/introduction/about-secret-scanning), [About push protection](https://docs.github.com/en/code-security/secret-scanning/introduction/about-push-protection) y [About protected branches](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches). GitHub Docs. Detección en la plataforma y protección contra force push.
- [Manage sensitive data in your configuration](https://developer.hashicorp.com/terraform/language/state/sensitive-data). HashiCorp. El estado en texto plano, backends cifrados, valores efímeros y argumentos de solo escritura.
- [Managing access keys for IAM users](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_credentials_access-keys.html). AWS. Desactivar, borrar y rotar claves de acceso.

**Marcos y guías**

- [NIST SP 800-61 Rev. 3](https://csrc.nist.gov/pubs/sp/800/61/r3/final). NIST, abril de 2025. Recomendaciones de respuesta a incidentes alineadas con CSF 2.0.
- [Incident and Vulnerability Response Playbooks](https://www.cisa.gov/resources-tools/resources/federal-government-cybersecurity-incident-and-vulnerability-response-playbooks). CISA. Procedimientos de respuesta, fase a fase.
- [Secrets Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html). OWASP. Ciclo de vida, rotación y detección de secretos.
- MITRE ATT&CK [T1552.001 Credentials In Files](https://attack.mitre.org/techniques/T1552/001/) y [T1593.003 Code Repositories](https://attack.mitre.org/techniques/T1593/003/). MITRE. Cómo usan los atacantes los secretos de los repositorios.

**Material de entrenamiento** (vulnerable a propósito; solo análisis de lectura)

- [trufflesecurity/test_keys](https://github.com/trufflesecurity/test_keys). Truffle Security. Claves de prueba en el historial y en ramas; analizado en el commit `0416560b`.
- [bridgecrewio/terragoat](https://github.com/bridgecrewio/terragoat). Bridgecrew. Terraform vulnerable; analizado en el commit `729f8da6`. Herramienta de análisis de IaC del mismo autor: [Checkov](https://www.checkov.io/).
:::
