## Escaneo automatizado: gitleaks y procedimientos alternativos

### Cómo trabaja gitleaks

La teoría de la detección (patrones de formatos conocidos más entropía,
falsos positivos y negativos, en qué puntos se aplica) está en
[gestión de secretos](#/asignaturas/secure-deployment/temas/git-secure-release).
Aquí se trata la herramienta concreta que pide la investigación.

**Gitleaks** es una herramienta de código abierto que busca secretos en
repositorios Git, directorios y en la entrada estándar. Cada una de sus
**reglas** combina una expresión regular, unas **palabras clave** que
filtran antes de aplicarla, un umbral de **entropía** opcional y listas de
permitidos (*allowlists* y *stopwords*) para descartar ejemplos o valores
conocidos. La configuración por defecto viene dentro del binario y se puede
ampliar con un `.gitleaks.toml` propio.

TruffleHog, de Truffle Security, añade la **verificación** de credenciales
contra el proveedor. Esa verificación es justo lo que las reglas de
compromiso de una investigación prohíben sin autorización expresa del
propietario del servicio.

### Modos de escaneo y sintaxis según la versión

| Orden | Qué analiza |
|:--|:--|
| `gitleaks git [ruta]` | El historial: los parches de `git log -p` de **todas las referencias** |
| `gitleaks dir [ruta]` | Los ficheros tal como están en disco (el estado actual) |
| `gitleaks stdin` | Lo que se le pase por la entrada estándar |

Desde la **versión 8.19.0**, `git` y `dir` sustituyen a `detect` y
`protect`. Las órdenes antiguas siguen funcionando, aunque ya no aparecen
en la ayuda. En la 8.30.1 se comprobó que
`gitleaks detect --source . --verbose` da el mismo resultado que
`gitleaks git`. Si tienes una versión anterior a la 8.19, solo existe
`detect`.

```bash
# Versiones actuales (8.19 o posterior): historial completo, informe JSON
gitleaks git --verbose --no-banner --report-format json --report-path informe_gitleaks.json .

# Versiones antiguas (o compatibilidad)
gitleaks detect --source . --verbose

# Estado actual del directorio, sin historial
gitleaks dir --no-banner .

# Redactar los secretos en la salida (100 % por defecto; --redact=20 oculta el 20 %)
gitleaks git --redact --no-banner -v .

# Limitar el recorrido: las opciones van a git log
gitleaks git --log-opts="main" .
gitleaks git --log-opts="--all commitA..commitB" .
```

**Código de salida**: `0` si no hay hallazgos y `1` si hay hallazgos o un
error (configurable con `--exit-code`). Así se usa como control en una CI.

### Resultado real sobre `test_keys`

Gitleaks 8.30.1 sobre `trufflesecurity/test_keys` (commit
`0416560b1330d8ac42045813251d85c688717eaf`), en un contenedor sin red y con
el repositorio montado en solo lectura:

```text
$ gitleaks git --no-banner --report-format json --report-path informe_gitleaks.json .
INF 6 commits scanned.
WRN leaks found: 5
```

| RuleID | File | Commit | Línea | Secret (redactado) |
|:--|:--|:--|:--|:--|
| `aws-access-token` | `keys` | `fbc1430` | 4 | `AKIAYVP4…` |
| `generic-api-key` | `keys` | `fbc1430` | 5 | `Zt2U1h26…` |
| `private-key` | `keys` | `77b2a3e` | 6 | `-----BEG…` |
| `aws-access-token` | `new_key` | `0416560` | 2 | `AKIAQYLP…` |
| `generic-api-key` | `new_key` | `0416560` | 3 | `1tUm636u…` |

Escanea 6 commits porque el *merge* no tiene parche propio, e incluye
`add-README`: el modo `git` recorre todas las referencias. Con
`--log-opts="main"` escanea 5.

Hay tres lecciones en esta tabla:

1. **La clave secreta de AWS aparece como `generic-api-key`.** La detecta
   la regla genérica por entropía y contexto, no una regla de AWS. El
   analista la **reclasifica**: es la pareja del identificador `AKIA…` de la
   línea anterior.
2. **`fbc1430` ya no está en HEAD** y aun así se informa: el modo `git` mira
   el historial. `gitleaks dir` sobre el mismo directorio solo encuentra 3
   hallazgos, los de los ficheros actuales.
3. **Falta la URL con credenciales** (`https://admin:…@the-internet.herokuapp.com/basic_auth`,
   que está en HEAD). Las reglas por defecto de la 8.30.1 detectan usuario
   y contraseña dentro de una orden `curl` (opción `-u` o cabecera
   `Authorization`), pero no en una URL suelta. Es un **falso negativo**: la herramienta no lo ve; el analista,
   sí.

### Cómo leer el informe JSON

Cada hallazgo es un objeto con estos campos:

| Campo | Significado |
|:--|:--|
| `RuleID`, `Description` | Regla que ha saltado y su descripción |
| `File`, `StartLine`, `EndLine`, `StartColumn`, `EndColumn` | Dónde está |
| `Commit`, `Author`, `Email`, `Date`, `Message` | El commit que **añade** esa línea y sus metadatos (declarativos) |
| `Match` | El fragmento que encaja con la regex (contiene el secreto) |
| `Secret` | El valor extraído |
| `Entropy` | Entropía de Shannon del valor |
| `Fingerprint` | `commit:fichero:regla:línea`. Identifica el hallazgo; se usa en `.gitleaksignore` |
| `Link` | Enlace al commit, si el remoto es una plataforma conocida |

:::precision El informe también es un secreto
Sin `--redact`, `Match` y `Secret` contienen los valores completos. El
informe se trata como evidencia sensible: se genera con `--redact` o se
redacta antes de entregarlo, y nunca se sube al repositorio. Para
documentar un hallazgo basta con `RuleID`, `File`, `Commit`, `StartLine`,
`Fingerprint` y el valor truncado.
:::

### Falsos positivos y falsos negativos

| | Qué es | Ejemplo verificado |
|:--|:--|:--|
| **Falso positivo** | La herramienta avisa, pero no es una credencial | `AKIAIOSF…EXAMPLE`, el ejemplo de la documentación de AWS (termina en `EXAMPLE`), aparece en `terragoat` y gitleaks lo informa como `aws-access-token` |
| **Falso negativo** | Es una credencial y la herramienta no avisa | La URL con *basic auth* de `test_keys`; las contraseñas con `!` de `terragoat/terraform/azure/mssql.tf` (sección de IaC) |

Clasificar es trabajo del analista. Un falso positivo se descarta con
**justificación** («valor publicado en la documentación oficial como
ejemplo», «marcador `cambia-esto` en `.env.example`»), y la decisión se
documenta. Si el falso positivo es recurrente, se añade a una allowlist o a
`.gitleaksignore` por su huella, nunca desactivando la regla entera.

### Sin gitleaks: el procedimiento alternativo

Cuando la herramienta no está disponible (equipo aislado, laboratorio sin
red, política que no permite instalar binarios), el mismo trabajo se hace
con Git, `grep` y un poco de Python:

```bash
# Búsqueda rápida sobre todos los parches de todas las referencias
git log --all -p | grep -nE '(AKIA[0-9A-Z]{16}|BEGIN .*PRIVATE KEY|https?://[^:@/]+:[^@]+@)' | cut -c1-60

# Búsqueda en las instantáneas de todos los commits (también ve lo que nunca cambió)
git grep -nE 'AKIA[0-9A-Z]{16}' $(git rev-list --all) | cut -c1-90
```

| Patrón | Qué detecta | Qué se le escapa |
|:--|:--|:--|
| `AKIA[0-9A-Z]{16}` | Identificadores de clave de larga duración de AWS | Claves temporales `ASIA…` y la clave secreta, que no tiene prefijo |
| `BEGIN .*PRIVATE KEY` | Cabeceras PEM y OpenSSH | Claves en base64 sin cabecera o dentro de JSON |
| `https?://[^:@/]+:[^@]+@` | Usuario y contraseña en una URL | Credenciales en otra parte de la orden (`curl -u`) |

Para un informe estructurado como el de gitleaks, un script recorre
`git log --all -p --format='C %H'`: las líneas `C <sha>` abren un commit,
`+++ b/<ruta>` da el fichero y las que empiezan por `+` son las añadidas. A
cada una se le aplican las expresiones y se guarda `RuleID`, `File`,
`Commit` y el valor **truncado**. Es lo que se pide en el
[laboratorio](#/laboratorios/forense-secretos-git).

:::fundamental Un escaneo no es una auditoría
Ningún escáner basado en `git log --all` ve los objetos inalcanzables,
porque solo recorre lo que alcanzan las referencias. Las reglas fallan con
formatos propios, valores partidos, codificados en base64 o comprimidos.
El informe automático es un **punto de partida**: la investigación lo
completa con el DAG, las referencias, la base de objetos y el contexto de
cada hallazgo.
:::
