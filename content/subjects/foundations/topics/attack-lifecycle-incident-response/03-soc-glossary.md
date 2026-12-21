## Glosario SOC

Las siglas con las que trabaja a diario un centro de operaciones de seguridad.

| Sigla | Nombre completo | Definición | Utilidad práctica | Ejemplo en contexto |
|:--|:--|:--|:--|:--|
| [**SOC**](#/biblioteca/conceptos/soc) | *Security Operations Center* | Equipo (y su centro) que vigila la seguridad de forma continua y responde a las alertas | Detectar y contener pronto, 24×7 | «El SOC escaló a las 02:14 un inicio de sesión imposible: dos países en diez minutos» |
| [**SIEM**](#/biblioteca/conceptos/siem) | *Security Information and Event Management* | Plataforma que **reúne los registros** de muchas fuentes (cortafuegos, servidores, aplicaciones), los correlaciona y genera alertas | Ver en un solo lugar lo que pasa en toda la red y relacionar sucesos | «El SIEM relacionó cinco fallos de acceso en la VPN con un acceso correcto desde la misma IP» |
| [**EDR**](#/biblioteca/conceptos/edr) | *Endpoint Detection and Response* | Agente instalado en cada equipo (*endpoint*) que vigila procesos, ficheros y conexiones y permite responder | Detectar comportamientos maliciosos en el equipo y **aislarlo** a distancia | «El EDR bloqueó el PowerShell lanzado por Word y aisló el portátil» |
| [**XDR**](#/biblioteca/conceptos/xdr) | *Extended Detection and Response* | Evolución del EDR que **amplía** la detección y respuesta a varias capas: equipos, correo, red, nube, identidades | Correlacionar un ataque que pasa por varias capas | «El XDR unió el correo de *phishing*, el clic en el portátil y el acceso posterior a la nube en un solo incidente» |
| [**IOC**](#/biblioteca/conceptos/ioc) | *Indicator of Compromise* | Evidencia técnica de compromiso: IP, dominio, *hash*, fichero, cuenta | Buscar el mismo ataque en otros equipos y bloquearlo | «Se bloqueó en el cortafuegos el dominio de C2 incluido en los IOC del informe» |
| [**Zero-Day**](#/biblioteca/conceptos/zero-day) | Día cero | Vulnerabilidad **desconocida para el fabricante** o **sin parche** disponible cuando se explota | No hay parche: solo protegen otras capas (defensa en profundidad, detección por comportamiento) | «El atacante usó un *zero-day* del VPN; se mitigó restringiendo el acceso hasta que salió el parche» |
| [**RoE**](#/biblioteca/conceptos/roe) | *Rules of Engagement* | Reglas de compromiso que autorizan y delimitan una prueba de seguridad | Que el SOC sepa qué actividad es del Red Team autorizado y qué no | «Las RoE preveían la prueba de 22:00 a 06:00 desde estas IP: el SOC la identificó y no escaló» |
| [**RTO**](#/biblioteca/conceptos/rto) | *Recovery Time Objective* | Tiempo máximo admisible hasta recuperar el servicio | Decidir prioridades de recuperación | «El RTO de la tienda es de 4 horas: se restaura primero» |
| [**RPO**](#/biblioteca/conceptos/rpo) | *Recovery Point Objective* | Pérdida de datos máxima admisible, medida en tiempo desde la última copia válida | Elegir la copia desde la que restaurar y la frecuencia de las copias | «Con RPO de 1 hora, la copia de las 09:00 es válida para un incidente de las 09:40» |

| [**C2**](#/biblioteca/conceptos/c2) | *Command and Control* | Infraestructura (servidores, dominios) desde la que el atacante da órdenes a los equipos comprometidos | Bloquear el C2 corta el control del atacante; sus conexiones periódicas (*beaconing*) delatan la infección | «El proxy mostró conexiones cada 60 s a 203.0.113.50: se bloqueó como C2 y se buscaron otros equipos que lo contactaran» |
| [**TTP**](#/biblioteca/conceptos/ttp) | *Tactics, Techniques and Procedures* | Descripción del comportamiento del atacante: por qué (táctica), cómo (técnica) y cómo exactamente (procedimiento), según MITRE ATT&CK | Detectar comportamientos, que el atacante cambia con más dificultad que una IP o un *hash* | «La regla del SIEM detecta T1490: borrado de instantáneas con vssadmin, típico antes del cifrado» |
| [**CVE**](#/biblioteca/conceptos/cve) | *Common Vulnerabilities and Exposures* | Identificador único de una vulnerabilidad concreta | Hablar todos de la misma vulnerabilidad; cruzarla con el inventario | «El escáner marcó CVE-2024-3094 en dos servidores de pruebas» |
| [**CWE**](#/biblioteca/conceptos/cwe) | *Common Weakness Enumeration* | Tipo de debilidad de fondo (CWE-89 inyección SQL…) | Atacar la causa en el desarrollo, no solo el síntoma | «Los tres últimos CVE de la aplicación son CWE-89: hay que revisar todas las consultas» |
| [**CVSS**](#/biblioteca/conceptos/cvss) | *Common Vulnerability Scoring System* | Puntuación de 0 a 10 de la gravedad técnica de una vulnerabilidad | Medir el daño potencial | «CVSS 9.8: remota, sin cuenta, impacto total» |
| [**EPSS**](#/biblioteca/conceptos/epss) | *Exploit Prediction Scoring System* | Probabilidad estimada de explotación en los próximos 30 días | Priorizar lo que probablemente se va a atacar | «EPSS 0,94: se adelanta el parche al primer lugar» |
| [**KEV**](#/biblioteca/conceptos/cisa-kev) | *Known Exploited Vulnerabilities* (CISA) | Catálogo de vulnerabilidades con explotación activa confirmada | Tratar como urgente lo que ya se ataca | «Está en KEV desde ayer: parche hoy o desconexión» |
| [**SBOM**](#/biblioteca/conceptos/sbom) | *Software Bill of Materials* | Lista de componentes y versiones de un programa, incluidas las dependencias transitivas | Saber en minutos si un CVE nuevo nos afecta | «Buscamos xz-utils 5.6.1 en los SBOM: ningún sistema de producción afectado» |

RTO y RPO se explican en detalle en
[riesgo y resiliencia](#/asignaturas/foundations/temas/risk-resilience);
las RoE, en [marco legal](#/asignaturas/foundations/temas/roles-legal-framework);
CVE, CWE, CVSS, EPSS, KEV y SBOM, en
[gestión de vulnerabilidades](#/asignaturas/foundations/temas/vulnerability-management).
