## Resumen, errores habituales y referencias

### Resumen

- Git guarda **objetos** (*blob*, *tree*, *commit*, *tag*) con el hash de su
  contenido: cambiar un byte antiguo cambia todos los commits posteriores.
  Eso es **integridad**; la **autenticidad** exige firmas.
- Ramas y etiquetas son **referencias**: moverlas es escribir otro hash. Un
  servidor guarda repositorios ***bare***, donde el reflog está desactivado
  por defecto (`core.logAllRefUpdates`).
- Servidor propio: cuenta `git` con **`git-shell`**, claves con
  **`restrict`**, sin contraseña, repositorio propiedad de `git` y hooks de
  root.
- `main` no admite **force push** ni borrado; las etiquetas `v*` publicadas
  son **inmutables**. Con `receive.*` (todo el repositorio) o con un
  `pre-receive` (política a medida).
- Los hooks de **cliente** avisan pero se saltan (`--no-verify`) y no se
  clonan; el **`pre-receive`** del servidor es el control. Revisa todos los
  commits nuevos.
- Secretos: fuera del código (variables de entorno, `.env` ignorado y
  `chmod 600`, gestor de secretos), `.env.example` versionado, detección con
  patrones y entropía (con falsos positivos y negativos) y, ante una fuga,
  **revocar primero**.
- Releases: **SemVer** (`1.0.0-secure` es una preversión), etiqueta
  **anotada y firmada**, artefacto con `git archive` y **SHA-256**, y
  evidencias de seguridad.

### Errores habituales

| Error | Corrección |
|:--|:--|
| Confiar en el `pre-commit` como control | Es un aviso; el control es el `pre-receive` del servidor |
| Revisar solo el último commit de un *push* | `git rev-list $old..$new` (o `--not --all` para ramas nuevas) |
| Borrar el secreto en un commit nuevo y darlo por resuelto | Revocarlo; el historial lo conserva |
| Añadir `.env` a `.gitignore` cuando ya estaba confirmado | Además, `git rm --cached .env` (y revocar lo que contenía) |
| `receive.denyDeletes` para proteger `main` | También impide borrar ramas de trabajo: política en el hook si se quiere distinguir |
| Crear el repositorio del servidor como root | Como la cuenta `git`; hooks y `config`, de root |
| Etiqueta ligera para una release | Anotada y, mejor, firmada |
| Mover una etiqueta publicada para corregir una versión | Publicar una versión nueva |
| Generar el paquete comprimiendo el directorio de trabajo | `git archive` desde la etiqueta |

### Glosario

Las definiciones están en la [biblioteca de conceptos](#/biblioteca):

[Git](#/biblioteca/conceptos/git) · [Objetos de Git](#/biblioteca/conceptos/objetos-git) · [Repositorio bare](#/biblioteca/conceptos/repositorio-bare) · [Force push](#/biblioteca/conceptos/force-push) · [Hooks de Git](#/biblioteca/conceptos/hooks-git) · [SSH](#/biblioteca/conceptos/ssh) · [Secretos en el repositorio](#/biblioteca/conceptos/secretos-repositorio) · [Detección de secretos](#/biblioteca/conceptos/secret-scanning) · [Fichero .env](#/biblioteca/conceptos/fichero-env) · [Versionado semántico](#/biblioteca/conceptos/versionado-semantico) · [Gestión de releases](#/biblioteca/conceptos/gestion-releases) · [Firma de commits y etiquetas](#/biblioteca/conceptos/firma-commits-etiquetas) · [Cadena de suministro del software](#/biblioteca/conceptos/cadena-suministro-software) · [Bastionado](#/biblioteca/conceptos/bastionado) · [Trazabilidad](#/biblioteca/conceptos/trazabilidad)

### Referencias técnicas

| Recurso | Organismo o proyecto | Para qué sirve |
|:--|:--|:--|
| [Pro Git, cap. 10: Git Internals](https://git-scm.com/book/en/v2/Git-Internals-Plumbing-and-Porcelain) | Proyecto Git | Objetos, referencias y empaquetado explicados paso a paso |
| [githooks](https://git-scm.com/docs/githooks) | Proyecto Git | Cada hook, cuándo se ejecuta, qué recibe y cuáles salta `--no-verify` |
| [git-config](https://git-scm.com/docs/git-config) | Proyecto Git | `receive.denyNonFastForwards`, `receive.denyDeletes`, `core.logAllRefUpdates`, `gpg.format` |
| [git-shell](https://git-scm.com/docs/git-shell) | Proyecto Git | Shell restringida para cuentas que solo sirven Git |
| [Git en el servidor (Pro Git, cap. 4)](https://git-scm.com/book/es/v2/Git-en-el-Servidor-Configurando-el-servidor) | Proyecto Git | Montaje de un servidor Git por SSH |
| [sshd(8): formato de authorized_keys](https://man.openbsd.org/sshd#AUTHORIZED_KEYS_FILE_FORMAT) | OpenSSH | Opciones `restrict`, `command=`, `environment=` |
| [Semantic Versioning 2.0.0](https://semver.org/lang/es/) | SemVer | Reglas de versionado y precedencia de preversiones |
| [Secrets Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html) | OWASP | Ciclo de vida, almacenamiento, rotación y detección de secretos (buena práctica) |
| [Servidor OpenSSH en Ubuntu Server](https://ubuntu.com/server/docs/how-to/security/openssh-server/) | Canonical (Ubuntu) | Instalación y configuración de sshd en Ubuntu Server |

### Relación con otros temas

- Lo que se publica aquí se audita antes: [auditoría de código seguro](#/asignaturas/secure-deployment/temas/secure-code-audit).
- Roles con grupos Unix, integración y despliegue continuos: [despliegue seguro con DevOps](#/asignaturas/secure-deployment/temas/despliegue-seguro-devops) y su laboratorio.
- Hash encadenado e inmutabilidad: [taller aceleraCOIN](#/asignaturas/foundations/temas/proof-of-work).
- Bastionado de SSH: [configuración de los sistemas informáticos](#/asignaturas/network-system-hardening/temas/configuracion-sistemas).
