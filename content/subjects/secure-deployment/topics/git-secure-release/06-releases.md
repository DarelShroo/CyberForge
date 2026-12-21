## Publicar una versión segura

Una **release** es una versión concreta del software que se entrega a
otros: un nombre, un commit exacto, unos artefactos (paquete, imagen,
binario) y unas notas. La **gestión de releases** es el proceso que decide
qué entra, cómo se identifica, cómo se construye y cómo se demuestra que lo
que recibe el usuario es lo que se aprobó.

### Versionado semántico

[SemVer 2.0.0](https://semver.org/lang/es/) usa `MAYOR.MENOR.PARCHE`:

| Cambio | Se incrementa | Ejemplo |
|:--|:--|:--|
| Corrección compatible (un fallo, una vulnerabilidad) | PARCHE | 1.0.0 → 1.0.1 |
| Funcionalidad nueva compatible | MENOR (PARCHE a 0) | 1.0.1 → 1.1.0 |
| Cambio incompatible de la interfaz pública | MAYOR (el resto a 0) | 1.1.0 → 2.0.0 |

Reglas que se olvidan a menudo:

- `0.y.z` es **desarrollo inicial**: cualquier cosa puede cambiar.
- Un guion añade una **preversión**: `1.0.0-alpha`, `1.0.0-rc.1`. Una
  preversión tiene **menos** precedencia que la versión normal:
  `1.0.0-alpha < 1.0.0-rc.1 < 1.0.0`.
- `v1.2.3` **no** es una versión semántica: la `v` es una convención para el
  nombre de la etiqueta, y la versión es `1.2.3`.

:::precision ¿Qué es v1.0.0-secure?
Según SemVer, `1.0.0-secure` es una **preversión** de `1.0.0` y se ordena
antes que ella. Si el equipo la considera la versión estable, la etiqueta
debería ser `v1.0.0`; si la quiere como candidata, algo como `v1.0.0-rc.1`
comunica mejor la intención. El nombre de la práctica se mantiene en el
laboratorio, pero conviene saber lo que dice.
:::

### Etiquetas: ligeras, anotadas y firmadas

| | Ligera (`git tag v1`) | Anotada (`git tag -a v1 -m …`) | Firmada (`git tag -s v1 -m …`) |
|:--|:--|:--|:--|
| Qué es | Una referencia que apunta al commit | Un objeto *tag* con autor, fecha y mensaje | Un objeto *tag* con firma criptográfica |
| Quién la creó | No consta | Consta (texto, falsificable) | **Demostrable** con la clave pública |
| `git describe` la usa por defecto | No | Sí | Sí |
| Para una release | No | Mínimo aceptable | Recomendada |

Git firma con **OpenPGP** (GnuPG), con certificados **X.509** (gpgsm) o, desde
Git 2.34, con **claves SSH**, que muchos equipos ya tienen:

```bash
git config gpg.format ssh
git config user.signingkey ~/.ssh/id_ed25519.pub
git tag -s v1.0.0-secure -m "aceleraCOIN 1.0.0-secure"     # firmar la etiqueta
git commit -S -m "…"                                        # firmar un commit

# Verificar: el fichero allowed_signers dice qué clave pertenece a quién
echo 'laura@aceleracoin.example ssh-ed25519 AAAA…' > allowed_signers
git -c gpg.ssh.allowedSignersFile=allowed_signers verify-tag v1.0.0-secure
# Good "git" signature for laura@aceleracoin.example with ED25519 key SHA256:…
```

La firma vale lo que valga el control de la clave privada: si la clave está
sin frase de paso en un portátil compartido, la firma demuestra poco. Las
plataformas pueden **exigir** commits firmados en ramas protegidas.

### Trazabilidad e integridad del artefacto

Una release es trazable si se puede recorrer la cadena completa:

```text
artefacto (.tar.gz) ──sha256──► SHA256SUMS
        │
        └─ generado con git archive desde ──► etiqueta firmada ──► commit ──► árbol ──► ficheros
```

```bash
git archive --format=tar.gz --prefix=aceleracoin-1.0.0-secure/ \
    -o aceleracoin-1.0.0-secure.tar.gz v1.0.0-secure
sha256sum aceleracoin-1.0.0-secure.tar.gz > SHA256SUMS
sha256sum -c SHA256SUMS          # lo que hará quien lo descargue
```

`git archive` genera el paquete **desde la etiqueta**, no desde el
directorio de trabajo: no puede colarse un `.env`, un fichero sin confirmar
ni la carpeta `__pycache__`. La suma SHA-256 permite comprobar que nadie lo
ha alterado; para saber además **quién** lo publicó, se firma también el
fichero de sumas (por ejemplo, `ssh-keygen -Y sign` o GnuPG).

:::ampliacion Más allá: procedencia y cadena de suministro
En proyectos grandes, el artefacto lo construye la CI, no un portátil, y se
publica con una **atestación de procedencia** que dice qué commit, qué
receta y qué sistema lo construyeron (marco SLSA de OpenSSF; firmas con
Sigstore). Junto con el [SBOM](#/biblioteca/conceptos/sbom), es lo que
permite al usuario confiar en la
[cadena de suministro del software](#/biblioteca/conceptos/cadena-suministro-software).
:::

### Evidencias de seguridad de una release

Lo que acompaña a una versión auditada (y lo que pide la entrega de la
práctica):

| Evidencia | Cómo se obtiene |
|:--|:--|
| Hallazgos con CWE, reproducción y corrección | Informe de auditoría |
| Pruebas negativas que pasan | Salida de `python3 -m unittest` en el commit etiquetado |
| Análisis estático | Informe de Bandit (JSON), con los falsos positivos justificados |
| Controles del repositorio | Intentos rechazados por el `pre-receive` (force push, secreto) |
| Firma y suma | `git verify-tag`, `sha256sum -c SHA256SUMS` |
| Cambios desde la versión anterior | `git log --oneline v0.9..v1.0.0-secure`, notas de la versión |
