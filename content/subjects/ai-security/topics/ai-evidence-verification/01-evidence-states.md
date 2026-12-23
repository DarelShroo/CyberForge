## Estados de la evidencia y flujo de verificación

Una **evidencia** es un dato que otra persona puede obtener de nuevo con la
misma orden y que no depende de quién lo cuenta: la salida de `nmap`, una
cabecera HTTP, el contenido de un fichero. Una frase de un informe, venga de
una persona o de una IA, **no es una evidencia**: es una afirmación que hay
que contrastar.

### Cuatro estados para cada afirmación

| Estado | Qué significa | Ejemplo con DC-1 |
|:--|:--|:--|
| **Confirmada** | Una evidencia reproducible la demuestra directamente | «El puerto 80/tcp está abierto»: `nmap` lo muestra |
| **Indicio** | Hay un dato compatible, pero no basta para afirmarlo | «Es Drupal 7»: lo dice la cabecera `X-Generator`, que da la rama pero no la versión exacta |
| **No verificada** | Nadie ha comprobado todavía, o no se puede | «Tiene un WAF delante»: no hay ninguna prueba ni a favor ni en contra |
| **Falsa** | Una evidencia la contradice | «Tiene tres puertos abiertos»: `nmap` encuentra cuatro |

Los estados no son una escala de gravedad, sino de **certeza**. Una
vulnerabilidad crítica puede estar «no verificada», y un detalle trivial,
«confirmado».

:::precision Sin evidencia no es lo mismo que falso
«No verificada» y «falsa» no se pueden mezclar. Si la IA dice que hay un WAF y
no has encontrado señales, la afirmación queda **no verificada**; solo sería
falsa si una prueba la contradijera. Lo que nunca puede hacerse es copiarla al
informe como si fuera un hecho.
:::

### El flujo: afirmación → evidencia → contraste → decisión

```
1. Afirmación   Se separa el informe en frases comprobables, una a una.
2. Evidencia    Se decide qué orden la demostraría y se ejecuta.
3. Contraste    Se compara lo que dijo la IA con lo que salió.
4. Decisión     Se asigna un estado y se actúa en consecuencia.
```

1. **Afirmación.** Se descompone el informe en frases que se puedan
   comprobar: «hay tres puertos abiertos», «el servidor es Apache 2.2»,
   «existe un WAF». Las frases vagas («parece poco seguro») no se pueden
   contrastar y se descartan o se piden de nuevo con más detalle.
2. **Evidencia.** Para cada frase se elige la orden que la demostraría y se
   ejecuta **uno mismo**, guardando la salida en un fichero con fecha. Es
   mejor una orden concreta que otra consulta a la IA: preguntar al mismo
   modelo si se ha equivocado no es una comprobación.
3. **Contraste.** Se compara afirmación y salida. Se anota la coincidencia, la
   diferencia y la razón probable (por ejemplo, un puerto efímero que cambia en
   cada arranque).
4. **Decisión.** Se asigna el estado. Una afirmación confirmada pasa al
   informe con su evidencia. Un indicio se redacta como indicio. Una
   no verificada se marca como pendiente o se elimina. Una falsa se corrige y
   se anota como error de la IA, porque ese registro enseña cuánto fiarse de
   ella.

### Caso: el informe de DC-1

En la práctica, el informe generado por la IA decía que DC-1 tenía **tres
puertos abiertos** y sugería la presencia de un **WAF**. Aplicado el flujo:

| Afirmación de la IA | Evidencia | Estado |
|:--|:--|:--|
| Tres puertos abiertos | `nmap -p-` mostró cuatro TCP: 22, 80, 111 y uno alto de RPC (36483 en esa ejecución) | Falsa |
| Hay un WAF | Ninguna cabecera ni respuesta observada lo indica; tampoco se ha probado que no exista | No verificada (sin evidencia a favor) |
| Es Drupal 7 | Cabecera `X-Generator: Drupal 7` | Indicio (rama, no versión) |
| Apache 2.2.22 en el puerto 80 | `nmap -sV` y cabecera `Server` coinciden | Confirmada |

El puerto alto del servicio RPC `status` es **efímero**: el sistema lo elige al
arrancar y cambia entre reinicios. En tu laboratorio no tiene por qué ser
36483, y esa diferencia no es una alucinación: es una razón conocida.

:::ampliacion Quién ayuda a quién
Con una IA no se pretende «creerla menos», sino **gastar su velocidad donde
sirve**: resumir salidas, proponer qué comprobar, redactar. Y gastar la
verificación humana donde cuesta equivocarse: números, versiones, nombres de
CVE, alcance. Una tabla de contraste como la del laboratorio hace visible cuántas
afirmaciones se sostienen.
:::

### Qué guardar siempre

- La orden exacta, la fecha y la salida completa en un fichero.
- La afirmación original de la IA, copiada literalmente.
- El estado asignado y quién lo asignó.

Eso es lo que hace al informe [trazable](#/biblioteca/conceptos/trazabilidad)
y permite que otra persona repita la comprobación. Las salidas originales no
se editan: se conservan como [evidencia](#/biblioteca/conceptos/preservacion-evidencias).
