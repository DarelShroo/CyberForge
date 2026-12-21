## Hooks: controles locales y centrales

Un **hook** es un programa que Git ejecuta en un momento concreto. Si
termina con un código distinto de 0, la operación se cancela. Los hay de
dos tipos según **dónde** se ejecutan, y eso decide cuánto se puede confiar
en ellos.

| Hook | Dónde | Cuándo | Lo salta… |
|:--|:--|:--|:--|
| `pre-commit` | Cliente | Antes de crear el commit | `git commit --no-verify` (o `-n`) |
| `commit-msg` | Cliente | Tras escribir el mensaje | `git commit --no-verify` |
| `pre-push` | Cliente | Antes de enviar | `git push --no-verify` |
| `pre-receive` | **Servidor** | Antes de aceptar un *push*; si falla, no se actualiza **ninguna** referencia | Nadie sin acceso al servidor |
| `update` | **Servidor** | Igual, una vez por referencia | Nadie sin acceso al servidor |
| `post-receive` | **Servidor** | Después de aceptar (CI, avisos) | — (no puede rechazar) |

### Por qué un hook de cliente no es un control

- **No viaja con el repositorio.** `git clone` no copia los hooks (están en
  `.git/hooks`, que no se versiona). Es deliberado: si se copiaran, clonar
  un repositorio ajeno ejecutaría su código en tu máquina.
- **Se salta con una opción**: `--no-verify`.
- **El desarrollador lo controla**: puede borrarlo, editarlo o no
  instalarlo nunca.

Herramientas como el *framework* `pre-commit` o `core.hooksPath` apuntando a
un directorio versionado facilitan instalarlos, pero no cambian lo anterior:
siguen dependiendo de la voluntad de quien hace el commit.

Los hooks de cliente siguen siendo muy útiles: avisan **en el momento**, antes
de que el error salga del equipo, y ahorran el viaje de ida y vuelta al
servidor. Son *shift left*. Lo que no pueden ser es la **única** barrera.

### Confianza cero aplicada al repositorio

El principio de [confianza cero](#/asignaturas/foundations/temas/defense-architecture)
dice que no se confía en nada por estar «dentro»: se verifica cada
petición en el punto que se controla. En Git, el punto que controla la
organización es el **servidor**:

```text
Laura                                    Servidor
pre-commit  ──(--no-verify lo salta)──►  pre-receive  ──► rechaza o acepta
 aviso rápido                            control obligatorio, propiedad de root
```

Por eso, en el servidor:

1. El hook y su directorio son de **root** y no escribibles por la cuenta que
   recibe los *pushes*; si `git` pudiera modificarlo, un atacante con acceso
   de escritura lo desactivaría.
2. Revisa **todos los commits nuevos**, no solo el último: un secreto añadido
   y borrado en el commit siguiente sigue en el historial.
   - rama existente: `git rev-list $old..$new`;
   - rama nueva: `git rev-list $new --not --all`.
3. Mensajes claros al rechazar (lo que escribe en la salida llega al
   cliente).

:::avanzado Detalles del pre-receive
Mientras se ejecuta, los objetos recibidos están en una **cuarentena**: el
hook los ve, pero no forman parte del repositorio hasta que sale con 0 (si
rechaza, se descartan). Si el cliente envía opciones con `git push -o`, el
hook las recibe en `GIT_PUSH_OPTION_COUNT` y `GIT_PUSH_OPTION_0…`. Un hook
lento retrasa cada *push*: revisa solo el diff de los commits nuevos
(`git show --format= -U0 <commit>`), no el árbol entero.
:::

### Limitaciones que conviene conocer

- Un hook solo ve lo que **llega por Git**. Quien tenga acceso al sistema de
  ficheros del servidor puede modificar el repositorio directamente.
- Las expresiones de un detector de secretos tienen **falsos positivos** y
  **falsos negativos** (ver [gestión de secretos](#/asignaturas/secure-deployment/temas/git-secure-release)).
- Un control que bloquea lo legítimo se acaba desactivando: prueba también
  que acepta las ramas de trabajo y los avances normales.

:::laboratorio
En la actividad 6 del [laboratorio](#/laboratorios/aceleracoin-secure-release),
la comprobación hace un commit con un token usando `--no-verify`: el
`pre-commit` no se entera, y el `pre-receive` del servidor debe rechazarlo.
:::
