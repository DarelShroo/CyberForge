## Sesiones de chat

### Una pregunta, una sesión

Sin opciones, cada `sgpt "…"` es independiente: el modelo no recuerda la
pregunta anterior. Para conversar se usan **sesiones**.

| Orden | Qué hace |
|:--|:--|
| `sgpt --chat dc1 "…"` | Envía en la sesión `dc1`; la crea si no existe |
| `sgpt --repl dc1` | Abre un bucle interactivo (REPL) en la sesión `dc1` |
| `sgpt --list-chats` | Lista las sesiones guardadas |
| `sgpt --show-chat dc1` | Muestra el historial de `dc1` |
| `sgpt --repl temp` | Sesión de usar y tirar: se vacía cada vez que empiezas otra `temp` |

Un **REPL** (*read–eval–print loop*) es un programa que lee una línea, la
procesa, imprime el resultado y vuelve a esperar: lo contrario de lanzar una
orden suelta. Se sale con Ctrl+C o escribiendo `exit()`.

```bash
sgpt --chat dc1 "Servidor Apache 2.2.22 con PHP 5.4.45. ¿Qué debería comprobar?"
sgpt --chat dc1 "Y si además el puerto 111 está abierto"
sgpt --show-chat dc1
```

La segunda pregunta solo se entiende porque la sesión conserva la primera.

:::precision Dos detalles de la versión 1.5.1
- `temp` **sí deja rastro**: la última conversación queda en
  `/tmp/chat_cache/temp` hasta que abres otra `temp` o la borras.
- `--show-chat` muestra el historial y, después, lanza una consulta vacía al
  modelo: el último texto que ves no pertenece a la sesión. Para guardar una
  sesión como evidencia, copia su fichero con `cp`.

Leído en el código y comprobado con un servidor simulado, no con un modelo real.
:::

### Qué se guarda y dónde

Cada sesión es un fichero JSON **en claro** (sin cifrar) en `/tmp/chat_cache`,
con una entrada por mensaje:

```bash
ls -l /tmp/chat_cache
cat /tmp/chat_cache/dc1 | head -c 600
```

Consecuencias:

- **Todo lo que pegas queda escrito**: salidas de herramientas, direcciones,
  nombres de usuario, posibles credenciales encontradas en una evidencia.
- `/tmp` se vacía al reiniciar, pero mientras tanto el fichero está en el
  disco. ShellGPT no restringe sus permisos: dependen de tu `umask` y lo
  habitual es que otros usuarios de Kali puedan leerlo. Míralo con `ls -l`.
- Si no quieres perderlo al reiniciar, o quieres que esté en tu carpeta de
  trabajo (con permisos propios), cambia la ruta con `CHAT_CACHE_PATH` en
  `.sgptrc`. Esa carpeta pasa a ser dato sensible de la auditoría.

### Se reenvía todo el historial

Esto es lo que más sorprende. El modelo **no tiene memoria**: en cada
pregunta de una sesión, ShellGPT reenvía **todos los mensajes anteriores**
(hasta 100) más el nuevo. Por eso:

1. **El contexto se llena.** Cada pregunta cuesta más que la anterior y, al
   superar la ventana de contexto, el modelo deja de ver lo más antiguo. Una
   sesión larga con salidas pegadas se rompe antes de lo que parece.
2. **Los errores y las alucinaciones se heredan.** Si el modelo afirmó algo
   falso en el mensaje 3, ese mensaje va con cada pregunta posterior y le
   sirve de «hecho» (ver [alucinación](#/biblioteca/conceptos/alucinacion)).
3. **Una inyección persiste.** Un texto hostil que entró una vez en la
   conversación se reenvía todas las veces.

Higiene práctica: una sesión por tema o por evidencia; para empezar de cero,
otro nombre de sesión; para una consulta suelta, sin `--chat`.

### Borrar las sesiones

Al terminar el laboratorio, borra lo que no debe quedar:

```bash
sgpt --list-chats
rm -- /tmp/chat_cache/dc1       # borra una sesión concreta
ls -l /tmp/chat_cache           # comprueba que ya no está
```

Antes de borrar, mira el nombre exacto del fichero: `rm` sin confirmar no se
puede deshacer, y `/tmp/chat_cache` puede contener sesiones de otras
prácticas que quieras conservar. Si hay evidencia que entregar, **copia la
sesión a tu carpeta de trabajo antes** (`cp /tmp/chat_cache/dc1
sesion_dc1.json`) y bórrala después de la copia.

La caché de respuestas es otra carpeta, `/tmp/cache`: guarda en claro el texto
de las últimas respuestas, con un hash como nombre de fichero. Borrar la sesión
no la toca; revísala si has tratado datos sensibles.

:::avanzado Borrar no es destruir
`rm` quita el nombre del fichero, no sobrescribe el contenido; en un disco
convencional los datos pueden seguir recuperables hasta que se reutilicen
los bloques. En la práctica, con una sesión de laboratorio sin datos reales
de terceros, basta con `rm`. Si una sesión contuviera datos sensibles de un
cliente, la política de la organización decide el procedimiento (cifrado de
disco, borrado seguro). Es otra razón para no pegar datos reales de un
cliente en un copiloto.
:::

:::referencia Para ampliar
- Chats y modo REPL: [repositorio oficial de ShellGPT](https://github.com/TheR1D/shell_gpt).
:::
