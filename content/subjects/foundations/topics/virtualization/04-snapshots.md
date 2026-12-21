## Instantáneas

### Qué es una instantánea

Una **instantánea** (*snapshot*) guarda el estado de una máquina virtual en
un momento dado para poder volver a él. Si se toma con la máquina en
marcha, incluye también la memoria RAM.

Funciona por **copia en escritura** (*Copy-on-Write*, CoW): al tomar la
instantánea, el disco actual se **congela** (pasa a solo lectura) y
VirtualBox crea un **disco diferencial** nuevo. A partir de ese momento,
cada escritura va al diferencial; las lecturas de bloques no modificados
siguen saliendo del disco congelado.

<figure class="diagram"><svg viewBox="0 0 640 170" role="img" aria-labelledby="sn-t sn-d"><title id="sn-t">Instantáneas por copia en escritura</title><desc id="sn-d">El disco base queda congelado al tomar la instantánea Base_Red_Aislada. Los cambios posteriores se escriben en un disco diferencial. Restaurar consiste en descartar el diferencial y volver al disco congelado.</desc><rect class="box-accent" x="10" y="40" width="190" height="70" rx="6"/><text x="105" y="68" text-anchor="middle" class="t-title">Disco base</text><text x="105" y="90" text-anchor="middle" class="t-small">congelado (solo lectura)</text><line class="line" x1="200" y1="75" x2="250" y2="75"/><rect class="box-info" x="250" y="40" width="160" height="70" rx="6"/><text x="330" y="68" text-anchor="middle" class="t-title">Instantánea</text><text x="330" y="90" text-anchor="middle" class="t-small t-mono">Base_Red_Aislada</text><line class="line" x1="410" y1="75" x2="460" y2="75"/><rect class="box-warn" x="460" y="40" width="170" height="70" rx="6"/><text x="545" y="68" text-anchor="middle" class="t-title">Disco diferencial</text><text x="545" y="90" text-anchor="middle" class="t-small">aquí van los cambios</text><text x="320" y="150" text-anchor="middle" class="t-muted">Restaurar = descartar el diferencial y volver al estado congelado</text></svg><figcaption>Tomar una instantánea es inmediato porque no copia el disco: solo empieza a anotar los cambios aparte.</figcaption></figure>

### La Golden Snapshot

Una **Golden Snapshot** es la instantánea de un **estado limpio y
verificado**: el sistema recién instalado y configurado, con la red
comprobada, antes de cualquier prueba. En el laboratorio se toma **antes**
de encender una máquina vulnerable o de lanzar un ataque, y se vuelve a
ella al terminar. En la práctica 5 se llama `Base_Red_Aislada`.

```bash
VBoxManage snapshot "Kali" take "Base_Red_Aislada" --description "Red verificada, antes de pruebas"
VBoxManage snapshot "Kali" list
VBoxManage snapshot "Kali" restore "Base_Red_Aislada"   # con la VM apagada
```

Buenas prácticas:

- Tomarla con la máquina **apagada**: ocupa menos y no arrastra el estado de
  la RAM (procesos, claves en memoria).
- Darle un nombre y una descripción que digan **qué** se ha verificado.
- No encadenar decenas de instantáneas: cada una añade un diferencial y la
  máquina se vuelve más lenta y más frágil.

### Limitaciones

- Un **disco diferencial depende** de todos los anteriores. Si el disco base
  se corrompe o se borra, **todas** las instantáneas se pierden con él.
- Las instantáneas viven en la **misma carpeta y el mismo disco físico** que
  la máquina.
- Con la RAM guardada, restaurar devuelve también procesos y conexiones
  abiertas, que pueden no tener sentido ya.
- Una restauración **no deshace** lo que la máquina hizo **fuera** de sí
  misma: datos enviados por red o ficheros escritos en una carpeta
  compartida.

### Instantánea frente a copia de seguridad

| | Instantánea | Copia de seguridad |
|:--|:--|:--|
| Dónde está | Junto a la máquina, en el mismo disco | En otro soporte y, a ser posible, fuera de línea |
| Independencia | Depende del disco base | Es completa e independiente |
| Velocidad | Inmediata | Lenta (copia todos los datos) |
| Protege frente a | Un cambio o una prueba que sale mal | Pérdida del disco, del equipo, ransomware |
| Uso | Volver atrás en minutos | Recuperar tras un desastre |

Una instantánea **no es** una copia de seguridad: es un punto de retorno.
La regla 3-2-1 de
[resiliencia](#/asignaturas/foundations/temas/risk-resilience) sigue
haciendo falta.
