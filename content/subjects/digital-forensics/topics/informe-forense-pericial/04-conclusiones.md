## Conclusiones y resumen ejecutivo

Las **conclusiones** son el punto más importante del informe. En ellas se
pone en valor todo el trabajo, y a partir de ellas se construye el resumen
ejecutivo.

### Hechos probados frente a hipótesis

Lo más importante es **separar con claridad los hechos probados de las
conclusiones**:
- un **hecho probado** es fehaciente: cualquier otro perito llegaría a él
  tras procesar las mismas evidencias;
- a veces la experiencia lleva a estar muy seguro de algo sin tener la
  prueba que lo soporte. Eso no es un hecho: es una **hipótesis**.

| Afirmación | Tipo | Por qué |
|---|---|---|
| «La cuenta lmartin accedió a la VPN a las 22:14:05 UTC desde 81.44.12.9» | Hecho | Consta en el registro (EV-01) |
| «Laura Martín estaba conectada» | Hipótesis | Una **cuenta** no es una **persona**: hacen falta otras evidencias (doble factor, cámaras, testigos) |
| «La IP es de su domicilio» | Hipótesis | Hacen falta los datos de la operadora, con autorización judicial |
| «Quería vender las tarifas» | Hipótesis | La **intención** no está en ninguna evidencia |
| «La copia coincide con el acta» | **Falso** si los hashes difieren | Una evidencia lo contradice |

### Consejos prácticos

- Sé **claro y directo** en las conclusiones.
- Habla de **hechos** solo si tienes todas las garantías y puedes dar fe de
  ellos. Si no, o si faltan evidencias, habla de **hipótesis**.
- Hablar de hipótesis **no es malo**. Dales relevancia con datos
  adicionales:
  - casos similares;
  - otros informes periciales;
  - evidencias que la sugieren o le dan cuerpo.
- Responde a cada **pregunta del alcance**, y di cuáles no se pueden
  responder y por qué.
- Un **dictamen** con afirmaciones que no se apoyan en una metodología,
  unas herramientas y unas evidencias descritas es fácil de rebatir en un
  **contraperitaje**.

### El resumen ejecutivo

- Se escribe **al final**, partiendo de las conclusiones, y va **al
  principio**.
- Resume en el menor número de palabras los hechos más relevantes, de forma
  clara y coherente. Sin tecnicismos: ni hashes, ni IP, ni herramientas.
- Debe trasladar **conclusiones**, no el contexto ni el motivo del encargo:
  eso va en Alcance y Antecedentes.

### Ejemplo de errores en un informe real

La tarea de la unidad analiza un informe pericial publicado sobre la
autenticidad de un vídeo. Una revisión crítica encuentra problemas
frecuentes:
- **No hay resumen ejecutivo con conclusiones**: cuenta la motivación y el
  contexto, no las respuestas.
- **Faltan apartados**: antecedentes concretos, motivo de la contratación,
  preguntas a responder y metodología.
- **Sin marcado TLP**, a pesar de la información sensible y de los pocos
  destinatarios.
- **Evidencias mal identificadas**: no se enumeran ni consta cómo se
  recibieron, ni sus hashes antes y después del análisis.
- **Primera persona** en todo el texto.
- **Figuras sin pie** y horas **sin zona horaria**.
- **Sin herramientas ni metodología**: no es reproducible, y queda expuesto
  a un contraperitaje.
