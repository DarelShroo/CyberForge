## El análisis forense informático

El **análisis forense informático** es el conjunto de técnicas y
procedimientos para **identificar, adquirir, preservar, analizar y
presentar** evidencias de soportes digitales **sin alterar su estado**. Si
alguna alteración es inevitable, se hace mínima, controlada y documentada.

Su necesidad ha crecido con la **transformación digital**. Casi todo delito o
incidente deja huella digital: ordenadores, móviles y sus aplicaciones,
correos, llamadas, servicios en la nube, dispositivos IoT. El objetivo del
analista es **contar la historia de lo ocurrido** y respaldar cada hecho con
una evidencia.

> **Principio de intercambio de Locard.** «Todo contacto deja un rastro.» El
> criminalista Edmond Locard lo formuló para la escena física y vale igual
> para la digital. Un intruso deja registros de acceso, ficheros, procesos,
> conexiones y marcas de tiempo, aunque intente borrarlos.

La informática forense hereda de la forense tradicional:
- la metodología;
- las preguntas que hay que responder;
- la preocupación por la cadena de custodia.

### Dos escenarios

| | Forense para un proceso judicial | Forense en la respuesta a incidentes (DFIR) |
|---|---|---|
| Prioridad | Que la prueba sea **admisible y fiable** | **Entender y contener** rápido: qué pasó, desde cuándo, qué se llevaron |
| Ritmo | Pausado y minucioso | Urgente |
| Documentación | Exhaustiva; a veces un **notario** o un **secretario judicial** da fe de la adquisición | Suficiente para reproducir y, si hace falta, para llegar a juicio |
| Quién lo pide | Juzgado, abogados, la propia empresa como parte | El equipo de respuesta a incidentes (CSIRT/DFIR) de la organización |

No son excluyentes: un ransomware puede acabar en una denuncia y el análisis
tendrá que sostenerse en un juicio. Por eso conviene trabajar **siempre** con
rigor judicial en lo esencial:
- copia verificada;
- cadena de custodia;
- notas de todo lo que se hace.

**DFIR** (*Digital Forensics and Incident Response*) es el nombre de los
equipos y la disciplina que une ambas cosas.

### Las preguntas clave (5W + H)

Todo análisis responde, con evidencias, a:

1. **¿Qué** ha pasado? (*What*)
2. **¿Dónde?** Qué sistemas, redes y datos. (*Where*)
3. **¿Quién** está involucrado? Atacante externo, persona de dentro, cuentas
   usadas. (*Who*)
4. **¿Cuándo?** Fecha y hora exactas, y **duración**: cuánto tiempo estuvo
   dentro el atacante (el *dwell time*). (*When*)
5. **¿Por qué y cómo?** Motivación, vector de entrada y herramientas.
   (*Why / How*)

En el caso práctico, María investiga un ataque a una entidad financiera con
robo de dinero y sistemas caídos. Antes de tocar nada, sabe que tiene que
averiguar:
- si el atacante vino de fuera o de dentro;
- en qué sistemas actuó;
- quién fue;
- a qué hora empezó y cuánto duró;
- por qué lo hizo;
- con qué herramientas.
