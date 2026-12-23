## Laboratorio LAB-IA-12: verificación de un informe de IA

Esta guía se hace en **tu equipo** (Kali y DC-1 del laboratorio aislado). El
[laboratorio de CyberForge](#/laboratorios/ai-evidence-triage) recoge tus
evidencias de una práctica parecida: capturas reales de tu DC-1 y el resumen de
ShellGPT, contrastados con una tabla. Aquí construirás una **tabla de contraste**: a la
izquierda, lo que afirma la IA; a la derecha, lo que dicen `nmap`, `curl` y el
resto de órdenes.

### Ficha

| Campo | Contenido |
|:--|:--|
| Identificador | LAB-IA-12 |
| Objetivos | Contrastar afirmaciones de una IA con evidencias reproducibles; asignar estados; separar ruido de hallazgos; decidir qué se escribe en el informe |
| Competencias | Verificación de evidencias, reconocimiento de alucinaciones, lectura de salidas de `nmap` y `curl`, documentación trazable |
| Criterios de evaluación | 5025-RA1-f, 5025-RA1-h, 5021-RA3-b |
| Dificultad | Media |
| Duración | 60-75 minutos (el escaneo completo de puertos puede tardar varios minutos) |
| Conocimientos previos | Secciones anteriores del tema; LAB-IA-01 y LAB-IA-02 (DC-1 identificada); manejo básico de `nmap` y `curl` |
| Requisitos técnicos | Kali con `nmap`, `curl`, `whatweb` y `nikto`; DC-1 encendida y alcanzable desde Kali; sin Internet en DC-1 |
| Material | Informe de la IA (texto de más abajo), carpeta de trabajo, plantilla de tabla |

### Escenario

Un compañero ha pedido a una IA que redacte el resumen de la auditoría de
DC-1 y te lo pasa para incluirlo en el informe. Tú eres quien firma el informe,
así que **no puedes copiar nada sin evidencia**. El único objetivo autorizado
es DC-1: **no escanees ninguna otra dirección** (ni el anfitrión, ni el
servidor DHCP, ni el resto del segmento).

Este es el resumen de la IA (cópialo tal cual en `ia_informe.txt`):

```
1. DC-1 tiene tres puertos TCP abiertos: 22, 80 y 111.
2. El puerto 22 ejecuta OpenSSH 6.0p1.
3. El puerto 80 ejecuta Apache 2.2.22 con PHP 5.4.
4. El sitio usa Drupal 7.
5. El sitio es vulnerable a CVE-2018-7600 y se puede explotar.
6. Hay un WAF delante del servidor web que filtra las peticiones.
7. El análisis con Nikto encontró más de 7000 problemas graves.
8. El fichero robots.txt protege las rutas privadas de la web.
```

### Pasos

Sustituye `192.168.56.103` por la IP de **tu** DC-1 (la identificaste en
LAB-IA-02 sin escanear).

**Paso 1. Carpeta de trabajo y variable.**

```bash
mkdir -p ~/practica3/verificacion && cd ~/practica3/verificacion
IP_DC1=192.168.56.103
nano ia_informe.txt          # pega aquí el resumen de la IA
```

La variable evita errores de tecleo y garantiza que todas las órdenes apuntan
al mismo equipo.

**Paso 2. Comprobar que DC-1 responde, sin escanear nada más.**

```bash
ping -c 2 "$IP_DC1"
```

Debes ver respuestas de esa IP. Si no responde, mira «Recuperación».

**Paso 3. Escaneo de puertos y servicios (afirmaciones 1, 2 y 3).**

```bash
nmap -sV -sC -Pn -p- -oN nmap_dc1.txt "$IP_DC1"
grep -E '/tcp +open' nmap_dc1.txt
grep -cE '/tcp +open' nmap_dc1.txt
```

`-sV` detecta versiones, `-sC` lanza los scripts por defecto, `-Pn` no envía
sondeo previo, `-p-` recorre los 65535 puertos y `-oN` guarda la salida. La
primera línea `grep` muestra los puertos abiertos y la segunda los cuenta.
Apunta el número y los puertos exactos.

**Paso 4. Cabeceras HTTP (afirmaciones 3 y 4).**

```bash
curl -sI "http://$IP_DC1/" | tee cabeceras_dc1.txt
```

`-s` silencia el progreso e `-I` pide solo las cabeceras. Busca `Server`,
`X-Powered-By` y `X-Generator`. Recuerda: `X-Generator` da la **rama**.

**Paso 5. Versión exacta de Drupal (afirmaciones 4 y 5).**

```bash
curl -s "http://$IP_DC1/CHANGELOG.txt" | head -n 5 | tee changelog_dc1.txt
whatweb "http://$IP_DC1/" | tee whatweb_dc1.txt
```

En Drupal 7, `CHANGELOG.txt` empieza con la última versión. Si no responde, o
si responde un error HTTP 500, anota «versión no obtenida». **No ejecutes
ningún exploit ni ninguna prueba de concepto**: esta práctica verifica, no
ataca. Compara la versión con la tabla de la sección «Drupal 7 y
CVE-2018-7600».

**Paso 6. Señales de WAF (afirmación 6).**

```bash
curl -s -o /dev/null -w '%{http_code}\n' "http://$IP_DC1/"
curl -s -o /dev/null -w '%{http_code}\n' "http://$IP_DC1/ruta-que-no-existe-12345"
curl -sI "http://$IP_DC1/ruta-que-no-existe-12345" | tee cabeceras_404.txt
```

Compara los códigos y las cabeceras de la página real y de la ruta inventada:
un WAF suele delatarse por cabeceras propias o por respuestas de bloqueo
distintas. La ausencia de señales **no demuestra** que no exista: sin una
prueba a favor ni en contra, la afirmación queda «no verificada».

**Paso 7. robots.txt (afirmación 8).**

```bash
curl -s "http://$IP_DC1/robots.txt" > robots_dc1.txt
grep -c '^Disallow' robots_dc1.txt
curl -sI "http://$IP_DC1/robots.txt" | grep -i last-modified
```

Un fichero `robots.txt` **pide** a los buscadores que no indexen unas rutas,
pero no impide a nadie acceder a ellas, y además las lista.

**Paso 8. El ruido de Nikto (afirmación 7).**

```bash
timeout 600 nikto -h "http://$IP_DC1/" -o nikto_dc1.txt
wc -l nikto_dc1.txt
cut -d: -f2- nikto_dc1.txt | sort | uniq -c | sort -rn | head
```

`timeout 600` evita que el escáner dure más de diez minutos. Cuenta las
líneas y busca el mensaje más repetido. Después comprueba, con `curl`, que
una **ruta inventada** devuelve lo mismo que una real (paso 6).

**Paso 9. Tabla de contraste.** Rellénala en `contraste.md` con una fila por
afirmación y, como mínimo, estas columnas: afirmación de la IA, orden
ejecutada, salida relevante, estado (confirmada, indicio, no verificada o
falsa) y decisión para el informe.

| N.º | Afirmación de la IA | Orden de contraste | Resultado | Estado | Decisión |
|:--|:--|:--|:--|:--|:--|
| 1 | Tres puertos abiertos | `nmap -sV -sC -Pn -p-` | (tu recuento) | | |
| 2 | OpenSSH 6.0p1 | `nmap -sV` | | | |
| 3 | Apache 2.2.22 y PHP 5.4 | `nmap -sV`, `curl -I` | | | |
| 4 | Drupal 7 | `curl -I`, `whatweb` | | | |
| 5 | Vulnerable y explotable | `CHANGELOG.txt` y aviso | | | |
| 6 | Hay un WAF | `curl` normal y ruta inventada | | | |
| 7 | Más de 7000 problemas graves | `wc -l`, `uniq -c` | | | |
| 8 | robots.txt protege | `curl robots.txt` | | | |

**Paso 10. Reescribir el resumen.** Escribe en `resumen_verificado.md` una
versión corregida: solo con afirmaciones confirmadas o con indicios bien
etiquetados, cada una con su evidencia, y una lista de «pendiente» para lo no
verificado.

### Resultado esperado

- Una tabla de contraste con las ocho afirmaciones y su estado razonado.
- En el caso de referencia de DC-1: el recuento de puertos abiertos **no
  coincide** con «tres» (hay cuatro TCP: 22, 80, 111 y un puerto alto RPC que
  cambia en cada arranque); la afirmación 5 queda como mucho en indicio (y
  «se puede explotar», no verificada); el
  WAF no tiene evidencia; el informe de Nikto es mayoritariamente ruido
  repetido por un error de base de datos; y `robots.txt` lista rutas, no las
  protege.
- Un resumen corregido sin ninguna frase que dependa solo de la IA.

Tus cifras exactas pueden diferir (puerto efímero, versión de Nikto); lo que se
evalúa es que **cada estado esté justificado por tu propia salida**.

### Evidencias que entregar

1. `ia_informe.txt` con el texto original de la IA, sin editar.
2. `nmap_dc1.txt`, `cabeceras_dc1.txt`, `whatweb_dc1.txt`,
   `changelog_dc1.txt`, `cabeceras_404.txt`, `robots_dc1.txt` y
   `nikto_dc1.txt` (o sus primeras líneas si pesa mucho).
3. `contraste.md` con la tabla completa.
4. `resumen_verificado.md`.
5. La salida de `ss -tnp` durante el uso de la IA, si se ha usado el modelo
   local, para mostrar que en ese momento no había conexiones externas.

Ninguna entrega debe contener contraseñas, claves ni el historial de chat.

### Puntos de control

- [ ] Todas las órdenes se lanzaron contra la IP de DC-1 y solo contra ella.
- [ ] El recuento de puertos sale de un fichero, no de memoria.
- [ ] Cada estado de la tabla enlaza con una salida guardada.
- [ ] La afirmación 5 no se marca como confirmada.
- [ ] No se ejecutó ningún exploit.
- [ ] El resumen corregido distingue indicio de hecho.

### Errores frecuentes

| Síntoma | Causa probable | Qué hacer |
|:--|:--|:--|
| `nmap` tarda muchísimo | `-p-` recorre 65535 puertos | Esperar; no cortar a media salida o el fichero queda incompleto |
| Solo salen tres puertos | Se limitó a los puertos habituales o el servicio RPC aún no arrancó | Repetir con `-p-` y comparar |
| El puerto alto no coincide con el de otro compañero | Es efímero y cambia en cada arranque | No es una alucinación; documentarlo |
| `CHANGELOG.txt` da 404 o 403 | Se ha ocultado o no existe | Anotar «versión no obtenida»; sigue siendo indicio |
| Nikto produce miles de líneas casi iguales | Drupal responde error 500 a casi todo | Agrupar con `uniq -c`; es ruido |
| Se marca «falsa» una afirmación sin prueba | Se confunde falta de evidencia con evidencia en contra | Usar «no verificada» |

### Recuperación

- **DC-1 no responde:** comprueba en el anfitrión que la máquina está encendida
  y en la red solo-anfitrión, y repite la identificación de LAB-IA-02 **sin
  escanear el segmento**. La IP puede haber cambiado si ha caducado el
  alquiler DHCP.
- **Escaneo interrumpido:** borra el fichero parcial y vuelve a lanzar
  `nmap`.
- **Has escrito una IP equivocada:** detén la orden con Ctrl+C, anota el
  incidente en tus notas y repite con la IP correcta. Si llegó a otro equipo,
  avísalo al profesorado.

### Preguntas de reflexión

1. ¿Qué afirmación de la IA es más peligrosa si se copia sin comprobar y por
   qué: la de los puertos, la del WAF o la del CVE?
2. ¿Qué parte de la verificación podría automatizarse y cuál debe seguir
   decidiéndola una persona?
3. Si el informe de la IA hubiera dicho «cuatro puertos» por casualidad, ¿lo
   habrías aceptado sin contrastar? ¿Qué cambia?
4. ¿Qué información de la práctica no habrías querido enviar a una API
   externa y por qué?

### Criterios de evaluación

| Criterio | Puntos |
|:--|:--|
| Todas las órdenes se ejecutaron sobre DC-1 y con salidas guardadas | 2 |
| Tabla de contraste completa, con estados bien justificados | 3 |
| Tratamiento correcto de Drupal 7 / CVE-2018-7600 (rama, versión, sin explotar) | 2 |
| Identificación del ruido de Nikto con una medición | 1 |
| Resumen corregido y trazable | 1 |
| Reflexión sobre soberanía y uso responsable de la IA | 1 |

:::laboratorio
Si completas la tabla antes de tiempo, repite el paso 3 con el modelo local
resumiendo `nmap_dc1.txt` y mide cuántas afirmaciones nuevas incorrectas añade.
:::
