## Secretos en repositorios: cómo se filtran y qué riesgo suponen

### Prevención y forense: dos perspectivas distintas

La seguridad de los secretos en Git tiene dos caras que conviene no
mezclar:

| | Prevención (DevSecOps) | Investigación (respuesta a incidentes) |
|:--|:--|:--|
| Pregunta | ¿Cómo evito que un secreto llegue al repositorio? | El secreto ya llegó: ¿qué se expuso, desde cuándo, quién pudo verlo y qué hago? |
| Herramientas | `.gitignore`, `.env` fuera del repositorio, gestores de secretos, `pre-commit`, `pre-receive`, ramas protegidas, protección de envíos de la plataforma | `git log --all`, `git show`, `git fsck`, escáneres sobre el historial, registros del proveedor, cadena de custodia |
| Momento | Antes del commit o del push | Después, a veces meses después |
| Dónde se estudia | [Git seguro y publicación de versiones](#/asignaturas/secure-deployment/temas/git-secure-release) (gestión de secretos, hooks, ramas protegidas) con su [laboratorio](#/laboratorios/aceleracoin-secure-release); [despliegue seguro y DevOps](#/asignaturas/secure-deployment/temas/despliegue-seguro-devops) y el laboratorio [integración y despliegue continuos](#/laboratorios/pipeline-despliegue), con su hook que rechaza secretos | **Este tema** |

Este tema empieza cuando la prevención ya ha fallado. La progresión
completa es:

```text
PREVENCIÓN DE FUGAS → DETECCIÓN DE LA EXPOSICIÓN → INVESTIGACIÓN FORENSE
→ EVALUACIÓN DEL ALCANCE → RESPUESTA (revocar, rotar, contener)
→ ERRADICACIÓN Y RECUPERACIÓN → VERIFICACIÓN Y MEJORA CONTINUA
                                     (que vuelve a la prevención)
```

### Reconocer un secreto

Qué es un secreto, dónde debe guardarse y cómo se detecta están explicados
en [gestión de secretos](#/asignaturas/secure-deployment/temas/git-secure-release).
Un investigador necesita además **reconocer los formatos** al leer un diff,
porque de ellos dependen el tipo, el servicio afectado y quién puede
revocarlo:

| Tipo | Formato reconocible |
|:--|:--|
| Claves de acceso de AWS | Identificador `AKIA…` (20 caracteres, clave de larga duración de un usuario IAM) más una clave secreta de 40 sin prefijo. `ASIA…` son temporales de STS y van con un token de sesión |
| Tokens de plataforma y de API | GitHub (`ghp_…`, `github_pat_…`), Slack (`xoxb-…`), pasarelas de pago (`sk_live_…`), formatos propios de cada organización |
| Cadenas de conexión | `postgresql://usuario:contraseña@servidor/bd`, `mongodb+srv://…` |
| URL con credenciales | `https://usuario:contraseña@servidor/…` (*basic auth* en la URL) |
| Claves privadas | `-----BEGIN OPENSSH PRIVATE KEY-----`, `-----BEGIN RSA PRIVATE KEY-----`, ficheros `.pem` y `.key` |
| Ficheros enteros | `.env`, `kubeconfig`, `credentials` de AWS, `terraform.tfstate`, volcados de bases de datos |

Aparecen en código fuente, configuración, infraestructura como código,
definiciones de la CI, *notebooks*, datos de prueba y binarios. Los nombres
de variable (`API_KEY`, `password`, `token`) y los comentarios («TODO:
quitar antes de producción») son tan reveladores como el valor.

### Siete escenarios de filtración

| # | Qué ocurre | Por qué el secreto sigue expuesto | Cómo se encuentra |
|:--|:--|:--|:--|
| 1 | Se confirma un `.env` por error | Está en el commit y en cada clon desde el primer `push` | `git log --all --diff-filter=A -- .env` |
| 2 | Se borra en el commit siguiente (`git rm`) | El commit anterior conserva el blob | `git log --all -p -- <fichero>`, `git show <sha>:<fichero>` |
| 3 | Una rama sin fusionar contiene la credencial | La rama existe en el remoto aunque main esté limpia | `git log --all`, `git branch -a --no-merged main` |
| 4 | Se **modifica** el fichero (el valor se sustituye por una variable) | La versión antigua del fichero sigue en su commit | `git log -G '<patrón>' -p -- <fichero>` |
| 5 | Repositorio público con un token «ya borrado» | Cualquiera pudo clonarlo; hay bots que vigilan los repositorios públicos continuamente | Asumir que **está expuesto**; revisar registros del proveedor |
| 6 | El secreto está en una etiqueta o referencia antigua | La etiqueta sobrevive al borrado de la rama | `git for-each-ref`, `git log --all` |
| 7 | Un fork o un clon conserva la versión comprometida | La limpieza del repositorio original no llega a sus copias | Inventario de forks, clones y CI; solo lo resuelve **revocar** |

### Expuesta no es lo mismo que comprometida

- Una credencial está **expuesta** cuando alguien no autorizado **pudo**
  verla: estuvo en un repositorio público, en un fork o en un clon de un
  equipo perdido.
- Está **comprometida** cuando hay **indicios de uso** indebido: accesos
  desde direcciones desconocidas, recursos creados, datos descargados.

La respuesta trata toda credencial expuesta **como si estuviera
comprometida** a efectos de revocarla, porque no se puede demostrar que
nadie la copió. La diferencia importa para el **alcance** del incidente.
Una credencial expuesta pero no usada se cierra con revocación, rotación y
limpieza. Una comprometida abre una investigación de lo que hizo el
atacante y, según los datos afectados, puede obligar a notificar
([notificación de incidentes](#/asignaturas/cybersecurity-incidents/temas/notificacion-incidentes)).

### Riesgo para la organización

| Secreto filtrado | Impacto típico |
|:--|:--|
| Claves de la nube | Recursos lanzados a cargo de la víctima (minería de criptomonedas), lectura de almacenamiento, persistencia con usuarios nuevos |
| Credenciales de bases de datos | Robo o borrado de datos personales y de negocio |
| Claves de despliegue y tokens de la CI | Ataque a la cadena de suministro: código malicioso publicado con la identidad de la empresa |
| Tokens de pagos o de mensajería | Fraude, envío de mensajes en nombre de la empresa |
| Claves privadas SSH o TLS | Acceso a servidores, suplantación de servicios |

Hay casos públicos que lo ilustran. En la brecha de **Uber** de 2016, los
atacantes encontraron credenciales de AWS en un repositorio privado de
GitHub, según la investigación de la FTC. En **Toyota** (2022), una clave
de acceso al servidor de datos de clientes de T-Connect estuvo cinco años
en un repositorio público, según la propia empresa. La técnica está
catalogada en MITRE ATT&CK: credenciales en ficheros (**T1552.001**) y
búsqueda en repositorios de código (**T1593.003**).

:::precision Repositorio privado no significa seguro
Un repositorio privado reduce quién puede verlo, pero no lo convierte en
un gestor de secretos. Lo tienen todos los miembros con acceso, sus
equipos, las integraciones con permisos de lectura, la CI y las copias de
seguridad. Y un repositorio privado puede pasar a ser público, o
filtrarse, años después.
:::

### Proveedores y plataformas que detectan claves publicadas

Muchas plataformas analizan lo que se publica. GitHub, por ejemplo, tiene
el **escaneo de secretos**, que avisa al propietario y a los proveedores
asociados cuando aparece un formato conocido, y la **protección de envíos**
(*push protection*), que bloquea el `push`. Algunos proveedores reaccionan
restringiendo la clave. Son una ayuda valiosa para la **detección**, pero
no sustituyen a la respuesta: el aviso llega cuando el secreto ya está
publicado.
