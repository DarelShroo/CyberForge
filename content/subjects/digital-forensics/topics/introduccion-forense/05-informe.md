## El informe forense y la línea temporal

### La línea temporal

La **línea temporal** (*timeline*) es la pieza que **hila todos los hechos y
evidencias**.

- Ordena cronológicamente lo ocurrido: accesos, creación y borrado de
  ficheros, procesos, conexiones.
- Muestra **cómo** ocurrió y, a menudo, **por qué**: el orden de los pasos
  revela la intención.
- Permite medir cuánto **tiempo estuvo dentro** el atacante, que es una de
  las preguntas clave.

Se construye uniendo fuentes:
- las marcas MACB del sistema de ficheros;
- los registros del sistema y de las aplicaciones;
- la hora de creación de los procesos en memoria;
- los registros de red;
- los artefactos del sistema operativo (en Windows: *prefetch*, registro,
  eventos).

Herramientas como **Plaso** generan una «súper línea temporal» con todo.

Ejemplo, el servidor comprometido del laboratorio:

| Hora (UTC) | Hecho | Fuente |
|---|---|---|
| 2026-12-09 02:51:03 | Empiezan los intentos de contraseña fallidos desde 198.51.100.23 | `auth.log` |
| 03:05:41 | Acceso con éxito como `soporte` desde esa IP | `auth.log` |
| 03:07:12 | Se crea `/tmp/.x/instalar.sh` | MACB del inodo |
| 03:08:02 | Se crea `/etc/cron.d/kworkerd` (persistencia) | MACB |
| 03:21:55 | Se borra el instalador | Hora de borrado del inodo |
| 03:22:30 | Fin de la sesión | `auth.log` |

### Estructura del informe

El informe tiene **dos partes diferenciadas**:

1. **Resumen ejecutivo.** Para la dirección, un juez o un cliente, sin
   tecnicismos:
   - qué ha pasado;
   - impacto;
   - conclusiones principales;
   - recomendaciones.

   Una o dos páginas.
2. **Detalle técnico.** Para otro perito:
   - las **evidencias analizadas**, con su identificación y su hash;
   - el procedimiento y las herramientas, con su versión;
   - los hallazgos con su evidencia de soporte;
   - la línea temporal;
   - las conclusiones razonadas.

Además, el informe responde a:
- las **5W**;
- el **origen** del incidente y qué lo disparó;
- los **hechos y evidencias** que sustentan cada conclusión;
- los **actores** posibles y sus motivaciones.

Lo que no puede afirmarse con evidencias se presenta como hipótesis, o no se
presenta. La opinión personal no tiene sitio.

Si se han comprometido **datos personales**, el informe indica cuáles y qué
dimensión se ha visto afectada (confidencialidad, integridad o
disponibilidad). Esa información es necesaria para valorar la notificación de
la brecha a la AEPD en 72 horas y a los afectados.

La redacción detallada del informe pericial, su normativa y su defensa se
estudian en la unidad AFI05.
