# C. Matriz de trazabilidad CETI → CyberForge

> Generado por `scripts/auditoria/generar_informes.py` a partir de `docs/auditoria/datos/`. No editar a mano.

Por unidad: documentos de CETI, temas y laboratorios de CyberForge que los usan, preguntas del modelo de examen localizadas en los temas (coincidencia ≥ 60 % de palabras significativas; subestima las preguntas reformuladas) y tarea. El detalle página a página de cada tema está en el campo `sources` de su `topic.json` (no se muestra en la web por decisión del usuario).

| Unidad | Documentos CETI (PDF) | Temas CyberForge | Labs | Examen: localizadas / detectadas | Autoevaluaciones en el material | Tarea | Estado |
|:--|--:|:--|:--|:--|--:|:--|:--|
| IC01 Desarrollo de Planes de Prevención y Concienciación en Ciberseguridad | 15 | social-engineering-malware | — | 0 / 20 | 5 | Auditoría Interna de Prevención. | integrada sin preguntas originales del examen ni etiquetas de origen |
| IC02 Auditoría de Incidentes de Ciberseguridad | 10 | — | — | 0 / 25 | 3 | Clasificación de riesgos y potenciales incidentes. | sin integrar |
| IC03 Investigación de los Incidentes de Ciberseguridad | 7 | — | — | 0 / 23 | 8 | Investigación de incidentes de ciberseguridad. | sin integrar |
| IC04 Implantación de Medidas de Ciberseguridad | 6 | — | — | 0 / 25 | 6 | Plan de respuesta ante Incidentes. | sin integrar |
| IC05 Detección y Documentación de Incidentes de Ciberseguridad | 4 | attack-lifecycle-incident-response | — | 0 / 25 | 5 | Documentación y comunicación de un incidente. | integrada sin preguntas originales del examen ni etiquetas de origen |
| IC06 IDS/IPS Snort | 8 | — | — | 0 / 25 | 0 | Detección Multipunto de Incidentes. | sin integrar |
| IC07 SIEM ELK | 5 | — | — | 0 / 25 | 0 | Monitorización Multipunto en SIEM. | sin integrar |
| NDC01 Puntos principales sobre el cumplimiento normativo | 4 | — | — | 0 / 20 | 0 | Introducción al cumplimiento normativo. | sin integrar |
| NDC02 Diseño de sistemas de gestión de cumplimiento normativo | 8 | — | — | 0 / 26 | 5 | Sistemas de Gestión de compliance. | sin integrar |
| NDC03 Legislación para el cumplimiento de la responsabilidad penal | 7 | — | — | 0 / 30 | 1 | Legislación para el cumplimiento de la responsabilidad | sin integrar |
| NDC04 Legislación y jurisprudencia en materia de protección de datos | 7 | — | — | 0 / 30 | 2 | Legislación y jurisprudencia en materia de protección de | sin integrar |
| NDC05 Normativa vigente de ciberseguridad de ámbito nacional e internacional | 5 | — | — | 0 / 30 | 6 | Normativa vigente de ciberseguridad de ámbito nacional e | sin integrar |
| AFI01 Introducción al Análisis Forense Informático | 6 | — | — | 0 / 20 | 1 | Análisis de Memoria RAM | sin integrar |
| AFI02 Análisis Forense en Dispositivos Móviles | 4 | — | — | 0 / 20 | 1 | Consideraciones entorno móvil. | sin integrar |
| AFI03 Realización de análisis forenses en Cloud | 4 | — | — | 0 / 27 | 1 | Consideraciones Cloud | sin integrar |
| AFI04 Realización de análisis forense en IoT | 4 | — | — | 0 / 30 | 1 | Análisis de IoT | sin integrar |
| AFI05 Documentación y elaboración de informes de análisis forenses | 6 | — | — | 0 / 28 | 1 | Análisis de Informe Forense. | sin integrar |
| HE01 Hacking ético conceptos y herramientas para la detección de vulnerabilidades | 5 | roles-legal-framework | — | 0 / 20 | 11 | Pautas de seguridad informática | integrada sin preguntas originales del examen ni etiquetas de origen |
| HE02 Hacking ético en entornos inalámbricos | 4 | — | — | 0 / 27 | 9 | Analizando la red Wi-FI | sin integrar |
| HE03 Ataque y defensa en entorno de pruebas de redes y sistemas para acceder a sistemas de terceros | 4 | — | — | 0 / 30 | 11 | La primera intrusión. | sin integrar |
| HE04 Consolidación y utilización de sistemas comprometidos | 4 | — | — | 0 / 30 | 5 | Una vez dentro. | sin integrar |
| HE05 Ataque y defensa en entorno de pruebas de aplicaciones web | 4 | — | — | 0 / 29 | 9 | Hacking de aplicativos web. | sin integrar |
| BRS01 Introducción al Bastionado | 4 | defense-architecture, introduccion-bastionado, security-fundamentals | — | 1 / 10 | 1 | Introducción al bastionado | integrada sin preguntas originales del examen ni etiquetas de origen |
| BRS02 Diseño de planes de securización | 5 | planes-securizacion, risk-resilience | integrity-backup | 5 / 24 | 0 | Buenas prácticas en seguridad | integrada sin preguntas originales del examen ni etiquetas de origen |
| BRS03 Configuración de sistemas de control de acceso y autenticación de personas | 5 | autenticacion-control-acceso | ssh-autenticacion-fuerte | 2 / 20 | 0 | Ventajas e inconvenientes de los factores de autenticación | integrada sin preguntas originales del examen ni etiquetas de origen |
| BRS04 Administración de credenciales de acceso a sistemas informáticos | 4 | credenciales-acceso | credenciales-pki-radius | 1 / 20 | 0 | Administración de credenciales de acceso a sistemas | integrada sin preguntas originales del examen ni etiquetas de origen |
| BRS05 Diseño de redes seguras | 5 | redes-seguras | — | 0 / 20 | 0 | Diseño de redes de computadores seguras | integrada sin preguntas originales del examen ni etiquetas de origen |
| BRS06 Configuración de dispositivos y sistemas informáticos I | 4 | seguridad-perimetral | cortafuegos-dmz | 11 / 30 | 6 | Configuración de dispositivos y sistemas informáticos I. | integrada sin preguntas originales del examen ni etiquetas de origen |
| BRS07 Configuración de dispositivos y sistemas informáticos II | 4 | monitorizacion-soc | analisis-registros-ddos | 20 / 30 | 3 | Configuración de dispositivos y sistemas informáticos II | integrada (examen, autoevaluaciones y tarea con origen) |
| BRS08 Configuración de dispositivos para la instalación de sistemas informáticos | 4 | arranque-ficheros | auditoria-permisos-suid | 20 / 29 | 3 | Configuración de dispositivos para la instalación de | integrada (examen, autoevaluaciones y tarea con origen) |
| BRS09 Configuración de los sistemas informáticos | 4 | configuracion-sistemas, linux-service-hardening | bastionado-ssh-acme, linux-service-hardening, superficie-hids-copias | 22 / 30 | 7 | Configuración de Sistemas Informáticos | integrada (examen, autoevaluaciones y tarea con origen) |
| PPS01 Introducción | 3 | programacion-pruebas | pruebas-unitarias-fibonacci | 18 / 20 | 2 | Evaluación de software | integrada (examen, autoevaluaciones y tarea con origen) |
| PPS02 Determinación del nivel de seguridad requerido por aplicaciones | 6 | nivel-seguridad-aplicaciones, vulnerability-management | inyeccion-sql-directorio, vulnerability-prioritization | 22 / 25 | 1 | Pruebas de SQL Injection | integrada (examen, autoevaluaciones y tarea con origen) |
| PPS03 Detección y corrección de vulnerabilidades de aplicaciones web | 6 | — | — | 0 / 30 | 2 | Pruebas de XSS | sin integrar |
| PPS04 Detección de problemas de seguridad en aplicaciones para dispositivos móviles | 4 | — | — | 0 / 32 | 2 | Defensas anti-ingeniería inversa y soluciones CASB. | sin integrar |
| PPS05 Implantación de sistemas seguros de desplegado de software | 4 | — | — | 0 / 32 | 1 | Usando Docker | sin integrar |
