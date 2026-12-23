## Del objetivo a la superficie de ataque

En un reto **Boot2Root** como DC-1 partes en [caja negra](#/biblioteca/conceptos/caja-negra): no tienes el código, ni la configuración, ni siquiera la dirección IP de la máquina. Antes de pensar en vulnerabilidades hay que responder, con evidencias, a tres preguntas:

1. ¿Cuál de los equipos de la red es mi objetivo?
2. ¿Qué servicios expone, y con qué versiones?
3. ¿Qué hay detrás de cada servicio, en especial detrás del web?

El conjunto de puertas que un sistema deja abiertas es su [superficie de ataque](#/biblioteca/conceptos/superficie-ataque). Esta fase la **mide**: no la explota. Se hace con [reconocimiento activo](#/biblioteca/conceptos/reconocimiento-activo) (se envía tráfico al objetivo y por eso deja rastro) y se completa con [enumeración](#/biblioteca/conceptos/enumeracion): extraer de cada servicio el detalle útil (versión, rutas, usuarios, tecnologías).

### El orden importa

| Paso | Pregunta | Herramientas habituales |
|:--|:--|:--|
| 1. Descubrimiento | ¿Qué equipos hay y cuál es el mío? | `nmap -sn`, `arp-scan`, `netdiscover` |
| 2. Puertos y versiones | ¿Qué servicios escuchan? | `nmap -sV` |
| 3. Huella web | ¿Qué tecnología sirve el HTTP? | `curl -I`, `whatweb`, `nikto` |
| 4. Descubrimiento de contenido | ¿Qué rutas existen aunque nadie las enlace? | `gobuster`, `dirb`, `ffuf` |
| 5. Investigación | ¿Qué sé de esa versión concreta? | documentación, bases de CVE |

Cada paso se apoya en el anterior y produce **evidencias** (salidas guardadas, con fecha) que irán a tu informe. Un buen hábito: anota siempre qué es un **dato observado** y qué es una **hipótesis** a validar.

:::ampliacion Autorización y alcance
Descubrir qué hay en el segmento no te autoriza a atacarlo. En esta práctica el **único objetivo autorizado es la máquina DC-1** de tu laboratorio; cualquier otro equipo que aparezca (tu Kali, el anfitrión, el servidor DHCP) queda **fuera de alcance**. Es la misma idea que las [reglas de enfrentamiento](#/biblioteca/conceptos/roe) de una auditoría real: si no está en el alcance, no se toca, aunque responda.
:::

En esta unidad practicarás con dos laboratorios: [Reconocimiento del segmento y del objetivo](#/laboratorios/boot2root-recon) y [Enumeración web](#/laboratorios/boot2root-web-enum). Aquí aprenderás a **leer** las salidas; los laboratorios te piden producirlas y razonarlas.
