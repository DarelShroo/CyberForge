Ya has probado la inyección SQL en una aplicación propia de la empresa. Ahora
la ves en **DVWA** (*Damn Vulnerable Web Application*), la aplicación vulnerable
a propósito que usa todo el mundo para aprender. Se ejecuta **en tu equipo, con
la herramienta original**; CyberForge te guía por fases y evalúa lo que
entregas.

### Objetivo

Desplegar DVWA sin exponerla a la red, demostrar que su entrada llega sin
parametrizar a la consulta, comparar los niveles de seguridad y entender la
corrección. No se extraen datos: solo se demuestra el fallo y se estudia el
arreglo.

### Antes de empezar

- Teoría: [inyección SQL, nivel bajo frente a nivel imposible](#/asignaturas/secure-deployment/temas/nivel-seguridad-aplicaciones?seccion=inyeccion-sql).
- Laboratorio previo: [Inyección SQL: probar, entender y corregir](#/laboratorios/inyeccion-sql-directorio).
- Herramientas: [Docker](https://docs.docker.com/get-docker/) y la imagen
  [vulnerables/web-dvwa](https://hub.docker.com/r/vulnerables/web-dvwa) (o la
  [máquina virtual de DVWA](https://github.com/digininja/DVWA)).

```
docker run --rm -d --name dvwa -p 127.0.0.1:4280:80 vulnerables/web-dvwa
```

| Dónde | Qué se ejecuta |
|:--|:--|
| Tu equipo | Docker con DVWA en `127.0.0.1:4280`, el navegador y `curl` |
| CyberForge | Nada en tus equipos: guía y evaluación |

### Cómo se evalúa

Al pulsar **Empezar la práctica** recibes un **código personal**. Las órdenes
propuestas empiezan con `echo <tu código>`: así la captura demuestra que es tuya
y de esta sesión. Pega la **salida completa**. Se comprueba que es la salida de
la herramienta, que cumple el objetivo y que entiendes lo que muestra. En las
fases de comparación y corrección entregas el código que muestra el botón
*View Source*, que se copia a mano.

:::precision Lo que la evaluación no puede ver
Las reglas leen texto: alguien que fabrique una salida coherente, o copie el
código de otro sitio, podría engañarlas. Lo que entregas forma parte de tu
evaluación y el profesorado puede pedirte que lo repitas en clase.
:::

### Seguridad

- DVWA es **vulnerable a propósito**: publícala solo en `127.0.0.1`, nunca con
  `-p 4280:80` ni en `0.0.0.0`. Comprueba con `docker ps` y `ss -tln`.
- No la dejes arrancada al terminar: `docker stop dvwa` (con `--rm` se borra).
- No pegues cookies de sesión ni contraseñas. La orden usa una variable (`SID`)
  que no se muestra.
- Esta práctica solo usa una comilla simple como prueba. No extraigas datos de
  la aplicación.

### Recuperación

**Reiniciar práctica** te da un código nuevo y vuelve a la primera fase. Para
dejar DVWA como nueva, vuelve a crear el contenedor o pulsa *Create / Reset
Database*.
