## Proteger ramas y etiquetas

### Qué puede salir mal con `git push --force`

Un *push* normal solo **avanza** una rama: el commit nuevo desciende del que
había (*fast-forward*). `git push --force` sustituye la referencia por
cualquier otro commit, aunque no descienda del anterior. Riesgos:

- **Pérdida de trabajo**: los commits de otros que ya estaban en `main`
  dejan de estar en la rama (siguen en sus clones, si alguien se da cuenta).
- **Ocultación**: un atacante con permiso de escritura puede reescribir la
  historia para colar un cambio en un commit antiguo o borrar la prueba de lo
  que hizo.
- **Despliegues incoherentes**: la CI y los entornos que siguen `main` pasan
  a otra historia sin que nadie lo haya revisado.

Borrar la rama (`git push origin :main` o `--delete`) tiene efectos
parecidos: lo que la seguía (CI, despliegues, otros clones) se queda sin
referencia.

:::precision --force-with-lease no es una protección
`git push --force-with-lease` solo sobrescribe si la rama remota sigue donde
el cliente creía: evita pisar **por accidente** el trabajo de otro, pero lo
decide el cliente. No protege de alguien que quiere reescribir la historia.
:::

### Cómo se protege

| Mecanismo | Dónde | Efecto |
|:--|:--|:--|
| `receive.denyNonFastForwards = true` | Configuración del repositorio *bare* | Rechaza cualquier actualización que no sea *fast-forward*, en **todas** las ramas |
| `receive.denyDeletes = true` | Configuración del repositorio *bare* | Rechaza borrar **cualquier** referencia |
| Hook `pre-receive` o `update` | Servidor | Política a medida: por rama, por etiqueta, por usuario |
| *Branch protection rules* / *rulesets* | GitHub, GitLab, Gitea | Lo mismo con interfaz: sin *force push*, sin borrado, revisión obligatoria, CI en verde, commits firmados |
| `core.logAllRefUpdates = true` | Servidor | No protege, pero deja **rastro** de cada movimiento (reflog) |

Las opciones `receive.*` son sencillas y robustas, pero son todo o nada: con
`receive.denyDeletes` tampoco se pueden borrar las ramas de trabajo ya
fusionadas. Una política habitual, que es la del laboratorio:

| Referencia | Crear | Avanzar | Reescribir (*force*) | Borrar |
|:--|:-:|:-:|:-:|:-:|
| `main` | — | Sí | **No** | **No** |
| Ramas de trabajo | Sí | Sí | Sí | Sí |
| Etiquetas `v*` | Sí | **No** | **No** | **No** |

### Detectar un *force push* en el hook

El `pre-receive` recibe por la entrada estándar una línea por referencia:
`<antiguo> <nuevo> <referencia>`. Cuarenta ceros en `<nuevo>` es un borrado;
en `<antiguo>`, una referencia nueva. Una actualización es *fast-forward* si
el antiguo es antecesor del nuevo:

```bash
z=0000000000000000000000000000000000000000
while read -r old new ref; do
  if [ "$ref" = refs/heads/main ]; then
    [ "$new" = "$z" ] && { echo "main no se puede borrar"; exit 1; }
    if [ "$old" != "$z" ] && ! git merge-base --is-ancestor "$old" "$new"; then
      echo "push forzado a main rechazado"; exit 1
    fi
  fi
done
```

Una etiqueta de versión es un caso más estricto: una vez publicada, **no se
mueve nunca**. Si `refs/tags/v*` llega con un `<antiguo>` que no son ceros,
alguien intenta moverla o borrarla, y se rechaza. Si una versión publicada
estaba mal, se publica otra (`v1.0.1`); mover la etiqueta haría que dos
personas con la «misma» versión tuvieran código distinto.

:::ampliacion ¿Y si el force push ya ocurrió?
En el servidor, con el reflog activado:
`git --git-dir=/srv/git/aceleracoin.git reflog show main` muestra los
valores anteriores, y `git update-ref refs/heads/main <hash>` (como
administrador) restaura la rama. Sin reflog, hay que recuperar el hash de
algún clon o de los registros de la CI. Después, investigar quién lo hizo
(registros de SSH) y revocar su acceso si no era legítimo.
:::
