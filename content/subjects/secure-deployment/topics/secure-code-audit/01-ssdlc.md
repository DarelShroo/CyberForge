## Ciclo de vida de desarrollo seguro (SSDLC)

El **ciclo de vida de desarrollo de software** (SDLC) son las fases por las
que pasa cualquier programa: requisitos, diseño, implementación, pruebas,
despliegue y mantenimiento. Un **SSDLC** (*Secure SDLC*) añade a cada fase
una actividad de seguridad con un resultado concreto, en lugar de dejar una
única revisión para el final.

| Fase | Actividad de seguridad | Resultado |
|:--|:--|:--|
| Requisitos | Requisitos de seguridad y nivel de verificación ([ASVS](#/asignaturas/secure-deployment/temas/nivel-seguridad-aplicaciones)) | Qué debe cumplir la aplicación |
| Diseño | Modelado de amenazas, superficie de ataque | Qué puede salir mal y dónde |
| Implementación | Guías de codificación segura, revisión entre pares, análisis estático | Código revisado |
| Pruebas | Pruebas negativas, análisis dinámico, pruebas de intrusión | Evidencias de lo que resiste |
| Publicación | Secretos fuera del código, release firmada, SBOM | Artefacto verificable |
| Mantenimiento | Gestión de vulnerabilidades y respuesta | Corrección en plazo |

Hay varios marcos que lo concretan. El **NIST SSDF** (SP 800-218, *Secure
Software Development Framework*) agrupa las prácticas en cuatro familias:
preparar la organización (PO), proteger el software (PS), producir software
bien protegido (PW) y responder a las vulnerabilidades (RV). **OWASP SAMM**
sirve para medir la madurez de un equipo en esas prácticas, y el **Microsoft
SDL** fue uno de los primeros procesos publicados.

:::precision Recomendación, requisito y buena práctica
El SSDF es una **recomendación** de NIST: no obliga por sí mismo. Se
convierte en **requisito** cuando un contrato o una norma lo exige (por
ejemplo, el gobierno de EE. UU. pide a sus proveedores de software una
declaración de conformidad basada en él). Las guías de OWASP son **buenas
prácticas** de la comunidad. En España, el ENS exige medidas de desarrollo
seguro a los sistemas que entran en su ámbito
([normativa](#/asignaturas/cybersecurity-regulations/temas/normativa-ciberseguridad)).
:::

### Desplazar la seguridad a la izquierda (*shift left*)

Si se dibujan las fases de izquierda a derecha, *shift left* significa
mover los controles hacia el principio. El motivo es económico y técnico: un
fallo de validación detectado al escribir la función se corrige en minutos;
el mismo fallo en producción exige un parche, un despliegue y quizá una
respuesta a incidentes. En la práctica, *shift left* son controles que el
desarrollador recibe **mientras trabaja**: el linter y el análisis estático
en el editor, un `pre-commit`, la CI que falla en el *pull request*.

*Shift left* no significa quitar los controles de la derecha. La
monitorización en producción, las pruebas de intrusión y la respuesta siguen
haciendo falta: es **defensa en profundidad** aplicada al ciclo de vida.

### DevSecOps

[DevSecOps](#/asignaturas/secure-deployment/temas/despliegue-seguro-devops) es
la forma de llevar el SSDLC a equipos que entregan cada día: los controles
de cada fase se **automatizan** dentro del *pipeline* y la seguridad es
responsabilidad de todo el equipo, no de un departamento al final. Lo que no
está automatizado se salta cuando hay prisa.

### El ciclo Red → Blue → Yellow → Purple aplicado al código

Los [colores de los equipos](#/asignaturas/foundations/temas/roles-legal-framework)
describen también el recorrido de un hallazgo en el código:

| Paso | Quién | En la auditoría del minero |
|:--|:--|:--|
| **Red** | Ataca | Pruebas hostiles: delimitadores, prefijos imposibles, Ctrl+C |
| **Blue** | Defiende y corrige | Validación, límites y gestión de errores |
| **Yellow** | Construye | El equipo de desarrollo incorpora la corrección al diseño y a sus herramientas (hooks, CI) |
| **Purple** | Une ataque y defensa | Cada ataque se convierte en una **prueba negativa** permanente y se comprueba que la defensa la detecta |

El paso *purple* es el que evita que el fallo vuelva: si mañana alguien
reescribe la validación, la prueba negativa falla en la CI.

:::laboratorio
En el [laboratorio](#/laboratorios/aceleracoin-secure-release) recorres el
ciclo completo: atacas el prototipo (actividad 2), lo corriges (3), conviertes
los ataques en pruebas (4) y los controles pasan a la cadena de entrega
(6 y 7).
:::
