Has llevado un prototipo hasta una versión publicable siguiendo el ciclo de
**desarrollo seguro**, y cada paso deja una evidencia que otra persona puede
comprobar:

- **Evidencia antes que opinión.** Un hallazgo existe cuando se reproduce: una
  orden, una entrada y un resultado observado. Las pruebas negativas
  convierten cada hallazgo en una prueba automática que fallaba con el
  prototipo y pasa con la corrección. Si una herramienta (o una IA) señala un
  problema que no puedes reproducir, es una hipótesis, no un hallazgo.
- **CWE de la causa raíz.** H2 no es «validación incorrecta» en general
  (CWE-20, desaconsejado por MITRE): es una cantidad que no se valida
  (CWE-1284). H4 no es «consumo de recursos» (CWE-400, que describe el
  impacto): es una asignación sin límites (CWE-770).
- **SAST y pruebas dinámicas se complementan.** Bandit encontró el
  `shell=True` (H7) y nada de H1–H5; las pruebas hostiles encontraron H1–H5 y
  nada de H7. Además, la herramienta se equivoca en ambos sentidos: B322 es un
  falso positivo y B105 no vio el token.
- **Una fuga se cierra revocando.** El token sigue en el historial del
  servidor, pero ya no sirve. Reescribir el historial publicado (con
  `git filter-repo`) es opcional, coordinado y posterior; nunca sustituye a la
  revocación.
- **El control que cuenta está en el servidor.** El `pre-commit` ahorra
  errores, pero `--no-verify` lo salta; el `pre-receive` de root, no. Es el
  mismo principio de confianza cero que en una red: no te fíes del cliente.
- **Una release es inmutable y verificable.** Etiqueta anotada y firmada en
  la punta de `main`, etiquetas `v*` que no se pueden mover, artefacto
  reproducible con `git archive` y su SHA-256. Cualquiera puede comprobar qué
  código exacto contiene y quién lo firmó.

Fíjate también en el nombre: en versionado semántico, `1.0.0-secure` es una
**preversión**, anterior a `1.0.0`. Si el equipo la considera estable, la
siguiente etiqueta debería ser `v1.0.0`.

Este es el ciclo **Red → Blue → Yellow → Purple** aplicado al código: atacar
el prototipo, corregirlo, que el desarrollo incorpore las defensas (pruebas y
hooks) y cerrar el bucle convirtiendo cada ataque en una prueba permanente.
