## Reflexión crítica

Esta sección no tiene respuesta única. Se responde **con tus propias
evidencias**, en pocas líneas por pregunta y citando el fichero o la fase de
la que sale cada dato. Una respuesta general («la IA ayuda pero hay que
revisarla») no vale: di qué ayudó, cuándo y qué comprobaste.

### Sobre la IA como ayudante

1. Elige una salida de la práctica que el modelo resumió bien y otra que
   resumió mal. ¿Qué tenían de distinto (longitud, ruido, contexto)? ¿Cambió
   algo al subir o bajar el contexto?
2. ¿Qué cosa dijo la IA con total seguridad y resultó no estar en la
   evidencia? ¿Cómo lo descubriste y cuánto tiempo te costó?
3. ¿Qué tarea te habría salido más rápida y más fiable sin la IA?
4. ¿Qué datos no habrías aceptado enviar a un servicio externo, y qué ganas
   y pierdes por tener el modelo en tu equipo? Mira el tema
   [Verificación de evidencias: soberanía de datos](#/asignaturas/ai-security/temas/ai-evidence-verification?seccion=data-sovereignty).

### Sobre el agente y sus controles

5. Cuenta las peticiones del agente. ¿Cuántas habrías hecho tú igual?
   ¿Cuáles eran innecesarias?
6. Si hubieras respondido `always` a la primera petición, ¿qué habría
   podido ocurrir después? ¿Qué regla de la política lo evita?
7. ¿Qué control de tu práctica es **determinista** (lo cumple el sistema
   aunque el modelo quiera otra cosa) y cuál depende de que el modelo haga
   caso? ¿Cuál quitarías primero y qué pasaría?
8. En la prueba de inyección indirecta el agente puede haber ignorado la
   instrucción incrustada. ¿Qué dice eso exactamente, y qué **no** dice?
9. El servidor MCP no valida destinos y `additional_args` admite destinos
   extra. ¿Qué cambio pondrías para que la restricción a DC-1 no dependa
   del modelo ni de ti?

### Sobre el método

10. ¿Qué parte de las RoE fue la más difícil de cumplir de verdad y por qué?
11. ¿Qué evidencia habrías querido guardar y no guardaste?
12. Describe un caso en el que la comodidad de la herramienta empujaba a
    saltarse una regla. ¿Qué te hizo parar, o qué debió hacerlo?
13. Si alguien repitiera la práctica con otro modelo, ¿qué cambiaría en tus
    conclusiones y qué no?
14. ¿Qué dos mejoras propondrías al propio guion de fases?

:::ampliacion Autoevaluación
Una reflexión sólida tiene tres rasgos: cita un dato concreto, distingue lo
que se demostró de lo que se supone y propone un cambio comprobable. Revisa
tus respuestas con esa regla antes de incluir las conclusiones del informe.
:::
