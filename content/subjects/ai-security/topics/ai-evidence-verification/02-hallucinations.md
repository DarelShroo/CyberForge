## Alucinaciones y ruido: cómo se reconocen

Un modelo genera la continuación **más probable** de un texto, no consulta una
base de datos de hechos. Si en su entrenamiento los informes de auditoría
mencionan a menudo un WAF o «tres puertos», producirá esas frases aunque no
correspondan a la máquina que tienes delante. Cuanto menos contexto real le
das (la salida del escaneo, por ejemplo), más rellena con lo plausible.

### Tipos de alucinación en una auditoría

| Tipo | Cómo se manifiesta | Cómo se contrasta |
|:--|:--|:--|
| **Puertos y servicios** | Número de puertos distinto, servicios o versiones que no salen en el escaneo | Repetir `nmap -sV -p-` y guardar la salida con `-oN` |
| **CVE** | Un identificador que no existe, que pertenece a otro producto o que no afecta a esa versión | Buscar el CVE en el [NVD](https://nvd.nist.gov/) y en el aviso del fabricante y comparar producto y versiones |
| **Opciones de órdenes** | Una opción que la herramienta no tiene o que cambia de significado | `orden --help`, `man orden` y probar en seco; si la herramienta responde «unrecognized option», la IA la inventó |
| **Defensas inexistentes** | Un WAF, un IDS o un cortafuegos que «bloquea» sin ninguna señal | Buscar señales concretas (cabeceras, respuestas distintas ante una petición sospechosa, paquetes descartados) y, si no hay, dejarla como no verificada |
| **Hechos del entorno** | Rutas, usuarios, sistemas operativos o versiones deducidas sin dato | Cada dato se corresponde con una salida o no se afirma |

### Los casos de DC-1

- **Tres puertos en lugar de cuatro.** DC-1 tiene cuatro puertos TCP abiertos:
  22 (OpenSSH 6.0p1), 80 (Apache 2.2.22 con PHP 5.4.45), 111 (`rpcbind`) y un
  puerto alto del servicio RPC `status`. Un resumen que cuenta tres ha
  perdido uno. La corrección es mecánica: se cuentan las líneas `open` de la
  salida de `nmap`.
- **Un WAF que nadie vio.** Un cortafuegos de aplicaciones web (WAF)
  inspecciona las peticiones HTTP y bloquea las sospechosas. La IA sugería uno
  sin ninguna prueba, y eso cambia las decisiones: si crees que hay un WAF,
  quizá evites probar algo que sí hubiera funcionado o inventes «evasiones» que
  no hacen falta. Una defensa **atribuida sin evidencia** es tan dañina como
  una vulnerabilidad inventada.
- **Opciones inventadas.** Es frecuente que un modelo proponga algo como
  `nmap --vuln-all` (nombre ilustrativo, no es una opción real) porque suena
  coherente con otras. La herramienta lo rechaza al instante; el peligro está
  cuando la opción **sí existe pero hace otra cosa** (por ejemplo, más
  agresiva o más lenta de lo que la IA afirma). Por eso se lee la ayuda de la
  versión instalada.
- **CVE plausibles.** Un identificador con el formato correcto
  (`CVE-AAAA-NNNN`) no prueba que exista ni que afecte a lo que se escanea.

:::precision Una orden que funciona no confirma lo que la IA dijo de ella
Que `nmap` acepte una orden no demuestra que haga lo que la IA prometió.
Se comprueba qué hizo mirando la salida y, si hay duda, la documentación
oficial: [nmap.org/book](https://nmap.org/book/).
:::

### Nikto y el ruido

**Nikto** es un escáner de servidores web que prueba miles de rutas y
configuraciones conocidas y las describe en un informe. Es útil, pero produce
mucho **ruido**: líneas que parecen hallazgos y no lo son.

En DC-1 el informe de Nikto tenía **7252 líneas**, y casi todas eran el mismo
aviso («A database error may reveal…»). La causa no era una vulnerabilidad en
cada ruta: Drupal **no conectaba con MySQL** y respondía HTTP 500 a casi todo,
incluidas **rutas inventadas**. Nikto interpretaba cada error como un posible
dato filtrado.

Cómo se reconoce el ruido:

1. **Repetición masiva** del mismo mensaje.
2. **Rutas que no existen** devuelven lo mismo que las que sí existen.
3. El número de «hallazgos» crece con el de pruebas, no con la superficie real.

Una forma rápida de medirlo (se trabaja sobre la copia guardada, no sobre la
máquina):

```bash
# Líneas del informe y mensajes más repetidos
wc -l nikto_dc1.txt
cut -d: -f2- nikto_dc1.txt | sort | uniq -c | sort -rn | head
```

Cada línea de Nikto tiene la forma `+ GET /ruta: mensaje`. `cut -d: -f2-` quita la
ruta: si se deja, cada línea es distinta y `uniq -c` no agrupa nada.

Un informe con 7252 líneas y un mensaje que se repite miles de veces **no
contiene 7252 hallazgos**. Contiene unos pocos hallazgos distintos y mucho
ruido. Si se lo pasas entero a un LLM, además, puedes agotar su ventana de
contexto y hacer que resuma el ruido. Primero se filtra y se agrupa; después,
si hace falta, se consulta al modelo con el resultado reducido.

:::ampliacion Falso positivo y falso negativo
El ruido de Nikto son [falsos positivos](#/biblioteca/conceptos/falso-positivo)
(avisos que no son problemas). Lo contrario también ocurre: un falso negativo
es un problema real que la herramienta no ve. Un informe limpio de Nikto no
demuestra que la máquina esté segura, y una IA que «resume» un informe ruidoso
puede producir ambos errores a la vez.
:::

### Por qué ocurre y qué reduce el riesgo

- Dar a la IA **la salida real** (acotada) y pedirle que cite la línea en que
  se basa cada afirmación reduce la invención, pero no la elimina.
- Pedirle que marque lo que **no sabe** ayuda poco: puede inventar también esa
  marca.
- La verificación por orden determinista (`nmap`, `curl`, `grep`) es el
  control fiable. La IA propone y el humano comprueba.

Más sobre este fallo en el concepto [alucinación](#/biblioteca/conceptos/alucinacion).
