## Identificar Drupal 7 y pasar a investigar

Con las cabeceras, `whatweb` y las rutas ya tienes varias señales convergentes. Es el momento de **formular una conclusión con su grado de certeza**:

| Evidencia | Qué aporta |
|:--|:--|
| Cabecera `X-Generator: Drupal 7` | Anuncio explícito (modificable) |
| Etiqueta `generator` en el HTML | Segunda fuente, misma conclusión |
| Estructura `includes/ misc/ modules/ profiles/ sites/ themes/` | Estructura de ficheros típica, difícil de disimular |
| Ficheros de documentación del CMS accesibles | Pueden indicar la versión exacta |

Con ello el estado de la conclusión «el sitio usa [Drupal](#/biblioteca/conceptos/drupal) 7» es **confirmado** (varias fuentes independientes coinciden). Lo que aún **no sabes** es la **versión menor** (7.x) y, por tanto, qué fallos le afectan.

### Del dato a la investigación

1. **Anota** la tecnología y la versión que puedes demostrar, con la evidencia (salida y fecha).
2. **Averigua la versión menor** con fuentes de la propia aplicación; los CMS suelen dejar ficheros de documentación o de cambios accesibles. Que existan es un hallazgo de configuración: revelan información que un atacante aprovecha.
3. **Busca información pública** sobre esa versión: avisos de seguridad del proyecto, [CVE](#/biblioteca/conceptos/cve) y entradas de [Exploit-DB](#/biblioteca/conceptos/exploit-db) (con `searchsploit` en local).
4. **Contrasta**: ¿el CVE afecta a *esta* versión y a *esta* configuración? Un aviso que menciona «Drupal 7» sin más no basta.
5. **Clasifica** cada candidato: confirmado, probable, no confirmado, descartado o [falso positivo](#/biblioteca/conceptos/falso-positivo). Guarda la justificación.

:::avanzado Asistente de IA en esta fase
Si le pasas a tu modelo local las salidas de nmap y whatweb, puede ayudarte a resumirlas y a proponer líneas de búsqueda. Pero un modelo puede **inventar** un CVE o atribuirlo a la versión equivocada (alucinación). Trátalo como una persona que sugiere: cada identificador, versión o afirmación se comprueba en una fuente fiable antes de entrar en tu informe.
:::

:::precision Dónde termina este tema
Aquí **identificas e investigas**: sabes qué tecnología hay, en qué versión y qué líneas de investigación existen. Obtener acceso aprovechando un fallo es otra fase, con su propio tema, y exige que lo que hayas escrito aquí esté bien fundamentado. Una conclusión mal justificada en esta fase te lleva a probar exploits equivocados.
:::

Cierra la fase con el laboratorio [Enumeración web](#/laboratorios/boot2root-web-enum).
