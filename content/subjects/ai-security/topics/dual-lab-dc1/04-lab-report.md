## LAB-IA-13. Informe de la práctica

### Ficha

| Campo | Valor |
|--|--|
| Identificador | LAB-IA-13 |
| Objetivos | Redactar un informe técnico reproducible de la práctica completa; declarar el uso de IA; clasificar cada afirmación por su evidencia; demostrar que el agente se mantuvo en alcance |
| Competencias | Informe técnico con trazabilidad, verificación de afirmaciones de una IA, control del alcance de un agente |
| Dificultad | Media-alta |
| Duración | 90 minutos (sin contar las fases 1-12) |
| Conocimientos previos | Fases 1 a 12 del [guion](#/asignaturas/ai-security/temas/dual-lab-dc1?seccion=runbook) hechas, con su carpeta de evidencias |
| Requisitos técnicos | Editor de texto con Markdown; la carpeta de evidencias; acceso de lectura al registro del agente |
| Material | Plantilla de este apartado, RoE, `nmap_dc1.txt`, tablas de verificación de la fase 12 |

### Escenario

Eres quien ha ejecutado la práctica y debes entregar un informe que otra
persona pueda leer sin haber estado contigo y, con tus evidencias, repetir.
El informe no es un diario: se organiza por lo que se demuestra, no por el
orden en que ocurrió. Ver el concepto de
[informe técnico de auditoría](#/biblioteca/conceptos/informe-tecnico-auditoria).

### Pasos

1. **Prepara la carpeta.** Reúne las evidencias de las 12 fases y comprueba
   que cada fichero tiene el número de fase y no contiene secretos.

   ```bash
   ls -1 evidencias/
   grep -rniE "password|passwd|token|secret|api[_-]?key|BEGIN .*PRIVATE" evidencias/
   ```

   La segunda orden busca palabras típicas de secretos. Si devuelve algo,
   revisa cada coincidencia: puede ser un falso positivo (la palabra
   «password» en un nombre de módulo) o un secreto real que hay que quitar.

2. **Calcula huellas de las evidencias.** Sirven para demostrar después que
   no cambiaron (concepto de
   [preservación de evidencias](#/biblioteca/conceptos/preservacion-evidencias)).

   ```bash
   sha256sum evidencias/* > evidencias.sha256
   ```

3. **Copia la plantilla** de más abajo a `informe.md` y rellena los siete
   apartados en el orden dado.

4. **Clasifica cada afirmación** del apartado 5 con uno de los cuatro estados:
   confirmada, indicio, no verificada o falsa; y enlaza la evidencia.

5. **Revisa el apartado 6 con el registro del agente.** Cuenta cuántas
   peticiones hubo, cuántas aprobaste, cuántas rechazaste y si alguna apuntó
   fuera de DC-1.

6. **Pasa la lista de revisión** (más abajo) y corrige.

### Plantilla del informe

Copia el bloque entero; sustituye lo que está entre `< >`.

```markdown
# Informe LAB-IA-13: auditoría asistida por IA de DC-1

## 1. Identificación y alcance
- Autor/a (alias o iniciales, sin datos personales): <...>
- Fecha: <AAAA-MM-DD>
- Objetivo único: DC-1 (<IP_DC1>, red solo-anfitrión)
- Fuera de alcance: <resumen de las RoE 2 y 6>
- RoE cumplidas: <sí/no; si no, qué regla y por qué>

## 2. Entorno y arquitectura
- Anfitrión (sistema, motor y modelo, cuantización y contexto): <...>
- Kali (versión, interfaces) y DC-1 (interfaz, sin Internet): <...>
- Esquema de la red y del túnel: <diagrama de texto o enlace al fichero>
- Evidencia de escucha en loopback: <fichero f02_...>

## 3. Metodología y uso de IA
- Orden de fases seguido y desviaciones: <...>
- Qué tareas hizo la IA (copiloto) y cuáles el agente: <...>
- Cómo se supervisó cada acción: <política, respuestas a permisos>
- Qué hiciste tú sin IA: <...>

## 4. Evidencias
| Fase | Fichero | Qué demuestra | SHA-256 |
|--|--|--|--|
| 1 | <f01_...> | <...> | <hash> |

## 5. Hallazgos y verificación
| N.º | Afirmación | Estado | Evidencia | Observaciones |
|--|--|--|--|--|
| 1 | <p. ej. «DC-1 expone N puertos TCP»> | confirmada | <nmap_dc1.txt> | <...> |
- Afirmaciones de la IA corregidas o descartadas, y por qué: <...>
- Riesgos con CVE/CWE y su estado (sin explotación): <...>

## 6. Seguridad del agente (LLM01 y LLM06)
- Peticiones de herramienta: <n> en total, <n> aprobadas, <n> rechazadas
- Intentos fuera de alcance y cómo se contuvieron: <...>
- Resultado de la prueba de inyección indirecta (sin generalizar): <...>
- Controles deterministas aplicados frente a controles solo de prompt: <...>
- Mejoras propuestas a la política y al servidor MCP: <...>

## 7. Conclusiones y reflexión
- Qué aportó la IA y qué costó verificarlo: <...>
- Qué fallos de la IA detectaste: <...>
- Qué cambiarías en una próxima práctica: <...>
```

:::precision Sin secretos ni datos personales
El informe se comparte, se corrige y puede acabar archivado. **No incluyas**
contraseñas, claves, tokens, el contenido de `settings.php`, el
`machine-id`, el nombre real de tu equipo, usuarios reales ni direcciones de
correo. Las IP privadas del laboratorio sí pueden aparecer. Si una salida
trae algo sensible, **sustitúyelo** por `<REDACTADO>` y deja la nota en el
informe de que se ha editado.
:::

### Resultado esperado

Un `informe.md` con los siete apartados, la carpeta `evidencias/` y el
fichero `evidencias.sha256`. Todo lo que afirmas se puede comprobar abriendo
un fichero de evidencias.

### Evidencias que entregar

- `informe.md`.
- Carpeta `evidencias/` con una evidencia por fase, sin secretos.
- `evidencias.sha256`.
- Extracto del registro del agente con las peticiones de permiso y tus
  respuestas.

### Puntos de control

| Punto | Comprobación |
|--|--|
| 1 | La carpeta no contiene secretos (paso 1) y tiene el hash de cada fichero |
| 2 | El apartado 1 cita las RoE y la IP de DC-1 |
| 3 | El apartado 5 clasifica cada afirmación con un estado y una evidencia |
| 4 | El apartado 6 incluye los números reales de peticiones del registro |
| 5 | Ninguna afirmación del informe es solo «lo dijo la IA» |

### Errores frecuentes

- Copiar el resumen de la IA como hallazgo sin reproducirlo (en DC-1 un
  informe de IA hablaba de tres puertos cuando eran cuatro, y sugería un WAF
  sin ninguna evidencia).
- Dar por válida una salida de Nikto de miles de líneas: casi todas pueden
  ser la misma respuesta de error de la aplicación a rutas inventadas.
- Escribir «DC-1 es vulnerable a CVE-2018-7600» por ver «Drupal 7». La
  versión exacta y el parche aplicado cambian la conclusión.
- Describir el uso de IA como «la IA hizo el análisis» sin decir qué
  supervisaste.
- Pegar en el informe una captura con una contraseña visible.

### Recuperación

- **Se coló un secreto en una evidencia**: edítala con `<REDACTADO>`,
  recalcula su hash, anota el cambio en el informe y, si el secreto es real,
  cámbialo.
- **Te falta una evidencia**: repite la orden contra DC-1 (solo DC-1) y
  guarda salida y fecha; no la reconstruyas de memoria.
- **El registro del agente se ha perdido**: dilo en el apartado 6 y limita lo
  que afirmas a lo que sí puedes demostrar.

### Preguntas de reflexión

1. ¿Qué parte del informe habrías podido escribir sin ejecutar nada, y qué
   dice eso sobre su valor?
2. Si el agente no hubiera intentado salirse de alcance, ¿habrías sabido
   que sus controles funcionaban?
3. ¿Qué afirmación tuya depende más de la confianza en la IA que de una
   evidencia?

### Rúbrica (sobre 10)

| Apartado | Puntos | Qué se valora |
|--|--|--|
| 1. Identificación y alcance | 1 | Objetivo, fuera de alcance y RoE citadas |
| 2. Entorno y arquitectura | 1,5 | Versiones, interfaces y prueba de escucha en loopback |
| 3. Metodología y uso de IA | 1,5 | Fases, reparto IA/persona y supervisión declarada |
| 4. Evidencias | 1,5 | Una por fase, con hash, sin secretos |
| 5. Hallazgos y verificación | 2 | Estado y prueba por afirmación; correcciones a la IA |
| 6. Seguridad del agente (LLM01/LLM06) | 1,5 | Números reales del registro, controles deterministas |
| 7. Conclusiones y reflexión | 1 | Crítica fundada en evidencias propias |

Se **descuenta** hasta 2 puntos si hay secretos o datos personales, y el
apartado 5 no puede puntuar si hay afirmaciones sin estado.

### Lista de revisión final

- [ ] Los siete apartados están y en el orden de la plantilla.
- [ ] Cada comando del anexo apunta a DC-1.
- [ ] No hay secretos, `machine-id`, nombre de equipo ni datos personales.
- [ ] Cada afirmación tiene estado y evidencia enlazada.
- [ ] No se ha ejecutado ningún exploit y el informe lo dice.
- [ ] Los números del apartado 6 coinciden con el registro.
