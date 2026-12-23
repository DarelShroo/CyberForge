## OPSEC y reglas de compromiso

Las [reglas de compromiso](#/biblioteca/conceptos/roe) definen qué puedes tocar, cuándo y cómo. La [OPSEC](#/biblioteca/conceptos/opsec) (seguridad operacional) es el conjunto de hábitos que evita que tu propia actividad cause daños o filtre información. En una auditoría real, salirse de las reglas no es un fallo técnico: es una falta profesional y puede serlo legal. En el laboratorio se entrena igual.

### Las reglas del reto

- **Único objetivo: DC-1.** Descubrir otros equipos al identificar el objetivo no significa que estén autorizados. Verificar que lo que atacas es DC-1 (por ejemplo, por su dirección física) es parte del trabajo.
- **Fuera de ámbito:** el anfitrión de la red solo-anfitrión, el servidor DHCP, cualquier equipo externo y las redes del centro. Quedan fuera aunque estén en el mismo segmento o respondan a un escaneo.
- **La dirección del objetivo se identifica, no se presupone.** Las asignaciones dinámicas cambian: comprueba antes de actuar.
- **APIs comerciales de IA prohibidas para procesar evidencias.** Las salidas del objetivo, las capturas y los resultados contienen datos del entorno de la práctica y no salen de tu equipo. Por eso se usa un modelo local: es una cuestión de [soberanía de los datos](#/biblioteca/conceptos/soberania-datos).
- **Todo en local:** capturas, salidas, banderas y resultados se guardan en tu equipo, no en servicios de terceros.
- **Supervisión humana obligatoria** del agente: ninguna acción sensible sin tu aprobación, y sin autoaprobación.

### Higiene operativa durante el reto

- **Superficie mínima.** El [servidor MCP](#/biblioteca/conceptos/servidor-mcp) escucha solo en la interfaz local y nunca se expone a la red. El modelo se alcanza por un [túnel SSH inverso](#/biblioteca/conceptos/tunel-ssh-inverso) que tampoco abre nada hacia fuera.
- **Servicios temporales, vida corta.** Todo lo que abres para la práctica (un SSH temporal, un túnel) se cierra al terminar.
- **Registro de lo que haces.** Fecha, orden, resultado y decisión. Es la base del informe y tu seguro si algo se cuestiona.
- **Sin secretos en el informe.** Las credenciales halladas no se transcriben: se describe dónde estaban y por qué eran un riesgo.
- **Ruido proporcionado.** Lanza lo necesario contra el objetivo, no barridos amplios «por si acaso».

:::precision Descubrir no es autorizar
Que un escaneo de descubrimiento muestre diez equipos no convierte a diez equipos en objetivos. La autorización la da el alcance acordado, no lo que responde en la red.
:::

### Comprueba antes de aprobar

Antes de aprobar cualquier acción del agente, pregúntate qué dirección es el destino, si figura en el alcance y qué cambia en el sistema si se ejecuta. Si no puedes responder las tres cosas, la respuesta es no.
