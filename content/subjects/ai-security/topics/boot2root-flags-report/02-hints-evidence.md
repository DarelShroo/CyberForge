## Pistas progresivas y evidencias

Pedir ayuda forma parte del aprendizaje, pero una pista que da la solución lo destruye. Las pistas del reto se ordenan en **cuatro niveles** de menos a más ayuda, y cada nivel te cuesta la oportunidad de haberlo intentado sin él.

### Los cuatro niveles

1. **Orientación conceptual.** Qué área investigar: por ejemplo, «piensa en qué información guarda una aplicación para funcionar».
2. **Orientación técnica.** Qué información es relevante: qué tipo de dato o de permiso te acercaría al objetivo.
3. **Orientación operativa.** Qué herramienta, categoría o línea de investigación usar, sin dar el comando completo.
4. **Explicación.** Cuando ya lo has intentado, se explica el problema para que lo comprendas.

Los niveles 1 a 3 no contienen rutas, valores ni credenciales: solo el nivel 4 explica la causa, y aun así sin sustituir lo que debes obtener del objetivo. En la plataforma se apoyan en los mecanismos que ya existen: la pista de cada pregunta, las pistas de cada actividad de laboratorio y la explicación o solución que se muestra al acertar o al pedirla.

### Qué cuenta como evidencia

Una evidencia es un artefacto **reproducible** que respalda una afirmación. Para este reto, la evidencia de una bandera suele ser una combinación de:

- La **orden ejecutada**, tal como se lanzó.
- La **salida real** del objetivo, sin editar (puede recortarse, indicando el recorte).
- La **identidad y el contexto** en que se ejecutó (por ejemplo, la salida de `id` y la hora).
- Una **interpretación breve**: qué prueba la salida y qué no.

Una captura de pantalla recortada para que solo se vea la cadena final no es evidencia: no demuestra cómo llegaste. Y una salida que te resumió la IA tampoco: la evidencia es lo que **devolvió el objetivo**, no lo que alguien contó de ello.

### Cómo se valida en CyberForge

No hay un sistema nuevo de comprobación de banderas. Se usan los mecanismos de siempre:

- **Preguntas de entrada de texto**, cuyos patrones de validación están en el servidor.
- **Actividades de laboratorio**, que inspeccionan el estado real del entorno aislado.
- **Soluciones** que solo se muestran cuando aciertas o las pides.

Esto tiene una consecuencia práctica: lo que ves nunca contiene la respuesta, y tampoco hace falta enviar valores a ningún servicio externo para comprobarlos.

:::avanzado Ligar cada evidencia a una bandera
En el informe, numera las evidencias (E1, E2, …) y referencia cada una desde la bandera o el hallazgo que respalda. Si una afirmación del informe no apunta a una evidencia, un revisor puede tratarla como no confirmada. Ese hábito hace el informe auditable y te obliga a guardar lo que de verdad ocurrió.
:::
