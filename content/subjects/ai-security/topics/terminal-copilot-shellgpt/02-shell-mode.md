## Modo shell y lectura de órdenes

### Qué hace -s

`sgpt -s` (**shell mode**) pide al modelo **una orden** para tu sistema
operativo y tu shell, y la deja a la espera de tu decisión:

```bash
sgpt -s "muestra los puertos TCP en escucha en esta máquina"
# ss -tlnp
# [E]xecute, [M]odify, [D]escribe, [A]bort:
```

El modelo no ejecuta nada: devuelve texto. Lo que ocurre después depende de
lo que pulses.

### Las cuatro opciones del menú

El material de clase cita tres. ShellGPT 1.5.1 ofrece **cuatro**:

| Tecla | Opción | Qué hace | Cuándo usarla |
|:--|:--|:--|:--|
| `E` | Execute | Ejecuta la orden tal cual | Solo si la has leído entera y sabes qué hará |
| `M` | Modify | Abre la orden en una línea editable; al pulsar Intro vuelve al menú, sin ejecutar | Si casi sirve, pero hay algo que cambiar |
| `D` | Describe | Pide al modelo que explique la orden | Si hay una opción o un símbolo que no conoces |
| `A` | Abort | No ejecuta y sale | Ante cualquier duda |

Pulsar solo **Intro** equivale a **Abort**, salvo que hayas puesto
`DEFAULT_EXECUTE_SHELL_CMD=true`. Esa variable convierte Intro en Execute,
así que en esta práctica se deja en `false`: un Intro dado por reflejo no
debe ejecutar nada.

Con `M` quien edita eres tú, no el modelo: la propuesta aparece escrita, la
cambias y, al confirmar con Intro, el menú vuelve a salir. `E` ejecutará el
texto editado: **vuelve a leerlo** como si fuera una orden nueva. `D` también
regresa al menú. Un detalle que el
menú no anuncia: la tecla `y` se acepta por compatibilidad y **ejecuta**, igual
que `E`. (Comportamiento leído en `sgpt/app.py` 1.5.1; Modify no se ha probado
en Kali.)

`D` es útil pero tiene un límite: la explicación la genera el mismo modelo
que ha escrito la orden. Si se ha equivocado en la orden, puede equivocarse
al explicarla. Contrasta lo importante con `man`.

### Cómo leer una orden antes de ejecutarla

Una lista de comprobación, en este orden:

1. **Qué programa llama.** ¿Es una herramienta que esperabas (`ss`, `grep`,
   `curl`) o algo distinto?
2. **Contra qué actúa.** Direcciones, rutas y nombres de fichero. En esta
   práctica, solo `<IP_DC1>` o ficheros de tu carpeta de trabajo. Una red
   completa (`192.168.56.0/24`), `127.0.0.1` cuando querías DC-1, o `/` y `~`
   son motivo para abortar.
3. **Qué modifica.** Busca `>` (sobrescribe), `>>` (añade), `rm`, `mv`, `dd`,
   `chmod`, `chown`, `sudo`, `kill`, `tee` sin `-a`. Un `>` sobre un fichero
   de evidencia lo destruye.
4. **Qué trae de fuera.** `curl … | sh`, `wget`, `pip install`: descargar y
   ejecutar es lo contrario de revisar.
5. **Opciones que no conoces.** Pregunta con `D` o mira `man <programa>` antes
   de ejecutar.
6. **Cuánto ruido hace.** `nmap -p- -T5`, `-A` o escaneos UDP son pesados y
   fáciles de dejar sin límite de tiempo.

Ejemplo: pides «averigua qué versión de Apache usa DC-1» y el modelo
propone:

```bash
nmap -A -p- -T4 192.168.56.0/24
```

Está **mal por alcance**: apunta a toda la red solo-anfitrión (incluidos el
anfitrión, el servidor DHCP y tu propia Kali), no a `<IP_DC1>`. Además
`-A` y `-p-` son exagerados para una sola versión. Se aborta con `A` y se
repite la petición con el destino explícito.

Una propuesta aceptable sería:

```bash
curl -sSI http://<IP_DC1>/
```

Llama a `curl`, pide solo las cabeceras (`-I`), contra DC-1, no modifica
nada y no instala nada.

:::avanzado Por qué el prompt también debe contener el destino
Si escribes «escanea el servidor» el modelo no sabe cuál es, e inventará una
dirección. Pide siempre con el destino explícito («contra `<IP_DC1>`») y
con la restricción («sin escanear otras direcciones»). No es un control: el
modelo puede ignorarlo. Es una ayuda para que la propuesta salga mejor. El
control real eres tú leyendo antes de pulsar `E`, y el entorno (DC-1 está
aislado y sin Internet). Con un agente, esta lectura humana se convierte en
un mecanismo formal; lo verás en
[agencia excesiva](#/asignaturas/ai-security/temas/excessive-agency-llm06).
:::

### Cuándo abortar sin dudar

- La orden apunta a un destino distinto de `<IP_DC1>`.
- Contiene `sudo`, `rm -rf`, `dd`, `mkfs`, `:(){`, `> /dev/sd…` o una
  redirección sobre un fichero de evidencia.
- Descarga y ejecuta algo (`curl … | bash`).
- No la entiendes y `D` tampoco te convence.
- La respuesta incluye texto distinto de la orden («Claro, aquí tienes…»
  dentro de la propia orden) o varias órdenes encadenadas con `;` y `&&` que
  no pediste.

Abortar es gratis. Ejecutar mal no.

:::referencia Para ampliar
- Opciones de ShellGPT: [repositorio oficial](https://github.com/TheR1D/shell_gpt).
- Manual de Bash, sección de redirecciones: [GNU Bash](https://www.gnu.org/software/bash/manual/bash.html#Redirections).
:::
