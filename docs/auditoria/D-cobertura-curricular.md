# D. Matriz de cobertura curricular (RD 479/2020)

> Generado por `scripts/auditoria/generar_informes.py` a partir de `docs/auditoria/datos/`. No editar a mano.

Fuente oficial: Real Decreto 479/2020, anexo I (texto consolidado del BOE, sin cambios en RA/CE tras el RD 497/2024). Datos completos (contenidos básicos por RA, ejercicios necesarios y método de evaluación de cada CE) en `datos/matriz-curricular.json` y `datos/matriz-curricular.csv`.

Estados: **cubierto** (teoría, ejercicios/evaluación y práctica verificable si el CE la exige) · **parcial** (falta una parte) · **teórico** (el CE exige práctica y solo hay teoría) · **no cubierto**.

## Resumen

| Módulo | RA | CE | Cubiertos | Parciales | Teóricos | No cubiertos | % cubierto |
|:--|--:|--:|--:|--:|--:|--:|--:|
| 5021 Incidentes de ciberseguridad | 5 | 26 | 0 | 10 | 0 | 16 | 0 % |
| 5022 Bastionado de redes y sistemas | 7 | 36 | 13 | 12 | 11 | 0 | 36 % |
| 5023 Puesta en producción segura | 5 | 28 | 9 | 2 | 0 | 17 | 32 % |
| 5024 Análisis forense informático | 5 | 32 | 0 | 0 | 0 | 32 | 0 % |
| 5025 Hacking ético | 5 | 31 | 1 | 7 | 0 | 23 | 3 % |
| 5026 Normativa de ciberseguridad | 5 | 25 | 0 | 0 | 0 | 25 | 0 % |
| **Total** | **32** | **178** | **23** | **31** | **11** | **113** | **13 %** |

## 5021 — Incidentes de ciberseguridad (80 h, 9 ECTS)

### RA1. Desarrolla planes de prevención y concienciación en ciberseguridad, estableciendo normas y medidas de protección.

Unidades de CETI: IC01. Contenidos básicos del RD: Principios generales en materia de ciberseguridad.; Normativa de protección del puesto del trabajo.; Plan de formación y concienciación en materia de ciberseguridad.; Materiales de formación y concienciación.; Auditorías internas de cumplimiento en materia de prevención.

Evaluación verificable propuesta: Caso autocorregido sobre una pyme (principios, normativa del puesto, plan y material) + rúbrica de auditoría de cumplimiento con lista de comprobación.

| CE | Criterio | Práctica | Estado | Temas CyberForge | Laboratorios | Qué falta | Laboratorio propuesto | Ejercicios necesarios |
|:--|:--|:--|:--|:--|:--|:--|:--|:--|
| a | Se han definido los principios generales de la organización en materia de ciberseguridad, que deben ser conocidos y apoyados por la dirección de la misma. | no | 🟡 parcial | social-engineering-malware | — | El tema IC01 de CETI (principios, política) no está integrado. | plan-concienciacion | Caso: principios de ciberseguridad apoyados por la dirección. |
| b | Se ha establecido una normativa de protección del puesto de trabajo. | sí | ❌ no cubierto | — | — | Normativa de protección del puesto de trabajo (BRS07 trata el puesto desde la técnica). | plan-concienciacion | — |
| c | Se ha definido un plan de concienciación de ciberseguridad dirigido a los empleados. | no | ❌ no cubierto | — | — | Plan y material de concienciación. | plan-concienciacion | Diseñar acciones de concienciación (match/order). |
| d | Se ha desarrollado el material necesario para llevar a cabo las acciones de concienciación dirigidas a los empleados. | sí | ❌ no cubierto | — | — | Plan y material de concienciación. | plan-concienciacion | Diseñar acciones de concienciación (match/order). |
| e | Se ha realizado una auditoría para verificar el cumplimiento del plan de prevención y concienciación de la organización. | sí | ❌ no cubierto | — | — | Auditoría de cumplimiento del plan (tarea IC01). | plan-concienciacion | — |

### RA2. Analiza incidentes de ciberseguridad utilizando herramientas, mecanismos de detección y alertas de seguridad.

Unidades de CETI: IC02, IC06, IC07. Contenidos básicos del RD: Taxonomía de incidentes de ciberseguridad.; Controles, herramientas y mecanismos de monitorización, identificación, detección y alerta de incidentes: tipos y fuentes; Controles, herramientas y mecanismos de detección e identificación de incidentes de seguridad física.; Controles, herramientas y mecanismos de monitorización, identificación, detección y alerta de incidentes a través de la investigación en fuentes abiertas (OSINT).; Clasificación, valoración, documentación, seguimiento inicial de incidentes de ciberseguridad.

Evaluación verificable propuesta: Laboratorio de triaje: clasificar alertas reales con taxonomía (INCIBE/ENISA) y comprobar reglas de detección contra tráfico/registros generados.

| CE | Criterio | Práctica | Estado | Temas CyberForge | Laboratorios | Qué falta | Laboratorio propuesto | Ejercicios necesarios |
|:--|:--|:--|:--|:--|:--|:--|:--|:--|
| a | Se ha clasificado y definido la taxonomía de incidentes de ciberseguridad que pueden afectar a la organización. | no | 🟡 parcial | attack-lifecycle-incident-response | — | Taxonomía de incidentes (Guía nacional de notificación y gestión) no desarrollada. | triaje-alertas | Clasificar incidentes por taxonomía y peligrosidad. |
| b | Se han establecido controles, herramientas y mecanismos de monitorización, identificación, detección y alerta de incidentes | sí | 🟡 parcial | monitorizacion-soc | analisis-registros-ddos | IDS/IPS (Snort, IC06) y SIEM (ELK, IC07) sin práctica. | ids-suricata, siem-ligero | — |
| c | Se han establecido controles y mecanismos de detección e identificación de incidentes de seguridad física. | sí | ❌ no cubierto | — | — | Detección de incidentes de seguridad física. | — | Casos de control de acceso físico, CCTV y registros de tornos. |
| d | Se han establecido controles, herramientas y mecanismos de monitorización, identificación, detección y alerta de incidentes a través de la investigación en fuentes abiertas (OSINT: Open Source Intelligence). | sí | ❌ no cubierto | — | — | OSINT para detección (IC02). | osint-offline | — |
| e | Se ha realizado una clasificación, valoración, documentación y seguimiento de los incidentes detectados dentro de la organización. | sí | 🟡 parcial | attack-lifecycle-incident-response | — | Clasificación, valoración y seguimiento con datos reales (PILAR en la tarea IC02). | triaje-alertas | — |

### RA3. Investiga incidentes de ciberseguridad analizando los riesgos implicados y definiendo las posibles medidas a adoptar.

Unidades de CETI: IC03. Contenidos básicos del RD: Recopilación de evidencias.; Análisis de evidencias.; Investigación del incidente; Intercambio de información del incidente con proveedores u organismos competentes.; Medidas de contención de incidentes.

Evaluación verificable propuesta: Laboratorio de investigación: evidencias con hash y cadena de custodia, cronología reconstruida y contención aplicada, verificadas sobre el estado del sistema.

| CE | Criterio | Práctica | Estado | Temas CyberForge | Laboratorios | Qué falta | Laboratorio propuesto | Ejercicios necesarios |
|:--|:--|:--|:--|:--|:--|:--|:--|:--|
| a | Se han recopilado y almacenado de forma segura evidencias de incidentes de ciberseguridad que afectan a la organización. | sí | ❌ no cubierto | — | — | Recopilación segura de evidencias (hash, custodia) en un incidente. | triaje-host-comprometido | — |
| b | Se ha realizado un análisis de evidencias. | sí | 🟡 parcial | monitorizacion-soc | analisis-registros-ddos | Investigación de un host comprometido (tarea IC03: troyano y conexión 6666/TCP). | triaje-host-comprometido | — |
| c | Se ha realizado la investigación de incidentes de ciberseguridad. | sí | 🟡 parcial | monitorizacion-soc | analisis-registros-ddos | Investigación de un host comprometido (tarea IC03: troyano y conexión 6666/TCP). | triaje-host-comprometido | — |
| d | Se ha intercambiado información de incidentes, con proveedores y/o organismos competentes que podrían hacer aportaciones al respecto. | no | ❌ no cubierto | — | — | Intercambio de información con proveedores y organismos (CSIRT, MISP, TLP). | — | Casos TLP y formatos (STIX/MISP). |
| e | Se han iniciado las primeras medidas de contención de los incidentes para limitar los posibles daños causados. | sí | 🟡 parcial | — | analisis-registros-ddos, cortafuegos-dmz | Contención inicial en un incidente de host. | triaje-host-comprometido | — |

### RA4. Implementa medidas de ciberseguridad en redes y sistemas respondiendo a los incidentes detectados y aplicando las técnicas de protección adecuadas.

Unidades de CETI: IC04. Contenidos básicos del RD: Desarrollar procedimientos de actuación detallados para dar respuesta, mitigar, eliminar o contener los tipos de incidentes.; Implantar capacidades de ciberresiliencia.; Establecer flujos de toma de decisiones y escalado interno y/o externo adecuados.; Tareas para reestablecer los servicios afectados por incidentes.; Documentación; Seguimiento de incidentes para evitar una situación similar.

Evaluación verificable propuesta: Laboratorio de respuesta: erradicación y restauración comprobadas + documento de lecciones aprendidas con campos obligatorios.

| CE | Criterio | Práctica | Estado | Temas CyberForge | Laboratorios | Qué falta | Laboratorio propuesto | Ejercicios necesarios |
|:--|:--|:--|:--|:--|:--|:--|:--|:--|
| a | Se han desarrollado procedimientos de actuación detallados para dar respuesta, mitigar, eliminar o contener los tipos de incidentes de ciberseguridad más habituales. | sí | 🟡 parcial | attack-lifecycle-incident-response | — | Procedimientos detallados por tipo de incidente (playbooks). | respuesta-recuperacion | Ordenar fases de un playbook (order). |
| b | Se han preparado respuestas ciberresilientes ante incidentes que permitan seguir prestando los servicios de la organización y fortaleciendo las capacidades de identificación, detección, prevención, contención, recuperación y cooperación con terceros. | sí | 🟡 parcial | risk-resilience | integrity-backup | Ciberresiliencia de servicio (continuidad). | respuesta-recuperacion | — |
| c | Se ha establecido un flujo de toma de decisiones y escalado de incidentes interno y/o externo adecuados. | sí | ❌ no cubierto | — | — | Flujo de decisiones y escalado (tarea IC04 con organigrama). | — | Caso de escalado con matriz RACI. |
| d | Se han llevado a cabo las tareas de restablecimiento de los servicios afectados por un incidente hasta confirmar la vuelta a la normalidad. | sí | 🟡 parcial | risk-resilience | integrity-backup | Restablecimiento hasta la normalidad tras un incidente. | respuesta-recuperacion | — |
| e | Se han documentado las acciones realizadas y las conclusiones que permitan mantener un registro de “lecciones aprendidas”. | sí | ❌ no cubierto | — | — | Lecciones aprendidas y seguimiento. | respuesta-recuperacion | Informe post-incidente con campos obligatorios. |
| f | Se ha realizado un seguimiento adecuado del incidente para evitar que una situación similar se vuelva a repetir. | sí | ❌ no cubierto | — | — | Lecciones aprendidas y seguimiento. | respuesta-recuperacion | Informe post-incidente con campos obligatorios. |

### RA5. Detecta y documenta incidentes de ciberseguridad siguiendo procedimientos de actuación establecidos.

Unidades de CETI: IC05. Contenidos básicos del RD: Desarrollar procedimientos de actuación para la notificación de incidentes.; Notificación interna de incidentes.; Notificación de incidentes a quienes corresponda.

Evaluación verificable propuesta: Caso con plazos y destinatarios (RGPD art. 33-34, NIS2, INCIBE-CERT/CCN-CERT) autocorregido por fechas y canales.

| CE | Criterio | Práctica | Estado | Temas CyberForge | Laboratorios | Qué falta | Laboratorio propuesto | Ejercicios necesarios |
|:--|:--|:--|:--|:--|:--|:--|:--|:--|
| a | Se ha desarrollado un procedimiento de actuación detallado para la notificación de incidentes de ciberseguridad en los tiempos adecuados. | sí | ❌ no cubierto | — | — | Procedimientos y notificación interna, a autoridades, afectados y medios (IC05). | notificacion-incidentes | Casos con plazos (72 h RGPD, NIS2 24 h/72 h/1 mes) y destinatarios. |
| b | Se ha notificado el incidente de manera adecuada al personal interno de la organización responsable de la toma de decisiones. | sí | ❌ no cubierto | — | — | Procedimientos y notificación interna, a autoridades, afectados y medios (IC05). | notificacion-incidentes | Casos con plazos (72 h RGPD, NIS2 24 h/72 h/1 mes) y destinatarios. |
| c | Se ha notificado el incidente de manera adecuada a las autoridades competentes en el ámbito de la gestión de incidentes de ciberseguridad en caso de ser necesario. | sí | ❌ no cubierto | — | — | Procedimientos y notificación interna, a autoridades, afectados y medios (IC05). | notificacion-incidentes | Casos con plazos (72 h RGPD, NIS2 24 h/72 h/1 mes) y destinatarios. |
| d | Se ha notificado formalmente el incidente a los afectados, personal interno, clientes, proveedores, etc., en caso de ser necesario. | sí | ❌ no cubierto | — | — | Procedimientos y notificación interna, a autoridades, afectados y medios (IC05). | notificacion-incidentes | Casos con plazos (72 h RGPD, NIS2 24 h/72 h/1 mes) y destinatarios. |
| e | Se ha notificado el incidente a los medios de comunicación en caso de ser necesario. | sí | ❌ no cubierto | — | — | Procedimientos y notificación interna, a autoridades, afectados y medios (IC05). | notificacion-incidentes | Casos con plazos (72 h RGPD, NIS2 24 h/72 h/1 mes) y destinatarios. |

## 5022 — Bastionado de redes y sistemas (95 h, 10 ECTS)

### RA1. Diseña planes de securización incorporando buenas prácticas para el bastionado de sistemas y redes.

Unidades de CETI: BRS01, BRS02. Contenidos básicos del RD: Análisis de riesgos.; Principios de la Economía Circular en la Industria 4.0.; Plan de medidas técnicas de seguridad.; Políticas de securización más habituales.; Guías de buenas prácticas para la securización de sistemas y redes.; Estándares de securización de sistemas y redes.; Caracterización de procedimientos, instrucciones y recomendaciones.; Niveles, escalados y protocolos de atención a incidencias.

Evaluación verificable propuesta: Caso con inventario de activos y matriz de riesgo calculada (valores comprobables) + plan priorizado.

| CE | Criterio | Práctica | Estado | Temas CyberForge | Laboratorios | Qué falta | Laboratorio propuesto | Ejercicios necesarios |
|:--|:--|:--|:--|:--|:--|:--|:--|:--|
| a | Se han identificado los activos, las amenazas y vulnerabilidades de la organización. | no | 🟡 parcial | planes-securizacion, risk-resilience, introduccion-bastionado | — | Inventario de activos, amenazas y vulnerabilidades sobre un caso con datos; hoy solo teoría y preguntas. | riesgos-plan-medidas | Caso con inventario de activos (tabla) y clasificación amenaza/vulnerabilidad. |
| b | Se ha evaluado las medidas de seguridad actuales. | no | 🟡 parcial | planes-securizacion | — | Evaluar medidas existentes con un caso (auditoría de configuración). | riesgos-plan-medidas | Lista de comprobación CIS/CCN sobre una configuración dada. |
| c | Se ha elaborado un análisis de riesgo de la situación actual en ciberseguridad de la organización | sí | 🟡 parcial | planes-securizacion, risk-resilience | — | Análisis de riesgo cuantitativo/cualitativo calculado (matriz probabilidad × impacto). | riesgos-plan-medidas | Ejercicios de cálculo de riesgo inherente/residual con valores. |
| d | Se ha priorizado las medidas técnicas de seguridad a implantar en la organización teniendo también en cuenta los principios de la Economía Circular. | no | 🟡 parcial | planes-securizacion | — | Priorización razonada (incluida economía circular) sobre un caso. | riesgos-plan-medidas | Ordenar medidas por riesgo/coste con justificación. |
| e | Se ha diseñado y elaborado un plan de medidas técnicas de seguridad a implantar en la organización, apropiadas para garantizar un nivel de seguridad adecuado en función de los riesgos de la organización. | sí | 🟡 parcial | planes-securizacion, introduccion-bastionado | — | Plan de medidas técnicas como entregable estructurado. | riesgos-plan-medidas | Caso integrador «plan director» autocorregido por secciones. |
| f | Se han identificado las mejores prácticas en base a estándares, guías y políticas de securización adecuadas para el bastionado de los sistemas y redes de la organización. | no | ✅ cubierto | planes-securizacion, seguridad-perimetral | — | Faltan las preguntas originales del examen BRS02. | — | — |

### RA2. Configura sistemas de control de acceso y autenticación de personas preservando la confidencialidad y privacidad de los datos.

Unidades de CETI: BRS03. Contenidos básicos del RD: Mecanismos de autenticación. Tipos de factores.; Autenticación basada en distintas técnicas:

Evaluación verificable propuesta: Laboratorios de autenticación (clave, TOTP, política de contraseñas) verificados por conexiones reales.

| CE | Criterio | Práctica | Estado | Temas CyberForge | Laboratorios | Qué falta | Laboratorio propuesto | Ejercicios necesarios |
|:--|:--|:--|:--|:--|:--|:--|:--|:--|
| a | Se han definido los mecanismos de autenticación en base a distintos / múltiples factores (físicos, inherentes y basados en el conocimiento), existentes. | no | ✅ cubierto | autenticacion-control-acceso, defense-architecture | ssh-autenticacion-fuerte | Faltan las preguntas originales del examen BRS03. | — | — |
| b | Se han definido protocolos y políticas de autenticación basados en contraseñas y frases de paso, en base a las principales vulnerabilidades y tipos de ataques. | no | 🟡 parcial | autenticacion-control-acceso | linux-service-hardening | Política de contraseñas aplicada (pam_pwquality, caducidad, bloqueo) y ataques a contraseñas; no hay práctica. | politica-contrasenas-pam | Interpretar /etc/security/pwquality.conf y chage. |
| c | Se han definido protocolos y políticas de autenticación basados en certificados digitales y tarjetas inteligentes, en base a las principales vulnerabilidades y tipos de ataques. | no | 🟡 parcial | autenticacion-control-acceso, credenciales-acceso | credenciales-pki-radius | Tarjetas inteligentes (PKCS#11, DNIe) solo teoría. | — | Casos sobre DNIe/tarjeta y sus ataques. |
| d | Se han definido protocolos y políticas de autenticación basados en tokens, OTPs, etc., en base a las principales vulnerabilidades y tipos de ataques. | no | ✅ cubierto | autenticacion-control-acceso | ssh-autenticacion-fuerte | — | — | — |
| e | Se han definido protocolos y políticas de autenticación basados en características biométricas, según las principales vulnerabilidades y tipos de ataques. | no | 🟡 parcial | autenticacion-control-acceso | — | Biometría: políticas y ataques (FAR/FRR, suplantación) poco desarrollados. | — | Ejercicios FAR/FRR/EER y ataques de presentación. |

### RA3. Administra credenciales de acceso a sistemas informáticos aplicando los requisitos de funcionamiento y seguridad establecidos.

Unidades de CETI: BRS04. Contenidos básicos del RD: Gestión de credenciales.; Infraestucturas de Clave Pública (PKI).; Acceso por medio de Firma electrónica.; Gestión de accesos. Sistemas NAC (Network Access Control, Sistemas de Gestión de Acceso a la Red).; Gestión de cuentas privilegiadas.; Protocolos RADIUS y TACACS, servicio KERBEROS, entre otros.

Evaluación verificable propuesta: Laboratorio PKI/RADIUS verificado con openssl/radtest.

| CE | Criterio | Práctica | Estado | Temas CyberForge | Laboratorios | Qué falta | Laboratorio propuesto | Ejercicios necesarios |
|:--|:--|:--|:--|:--|:--|:--|:--|:--|
| a | Se han identificado los tipos de credenciales más utilizados. | sí | ✅ cubierto | credenciales-acceso | — | — | — | — |
| b | Se han generado y utilizado diferentes certificados digitales como medio de acceso a un servidor remoto. | sí | 🟡 parcial | credenciales-acceso | credenciales-pki-radius | El CE pide certificados como medio de acceso a un servidor remoto (p. ej. certificados SSH o TLS mutuo); el lab genera la CA y el certificado web. | certificados-acceso-remoto | — |
| c | Se ha comprobado la validez y la autenticidad de un certificado digital de un servicio web. | sí | ✅ cubierto | credenciales-acceso | credenciales-pki-radius | — | — | — |
| d | Se han comparado certificados digitales válidos e inválidos por diferentes motivos. | no | ✅ cubierto | credenciales-acceso | credenciales-pki-radius | — | — | — |
| e | Se ha instalado y configurado un servidor seguro para la administración de credenciales (tipo RADIUS - Remote Access Dial In User Service) | sí | ✅ cubierto | credenciales-acceso | credenciales-pki-radius | — | — | — |

### RA4. Diseña redes de computadores contemplando los requisitos de seguridad.

Unidades de CETI: BRS05, BRS06, BRS07. Contenidos básicos del RD: Segmentación de redes.; Subnetting.; Redes virtuales (VLANs).; Zona desmilitarizada (DMZ).; Seguridad en redes inalámbricas (WPA2, WPA3, etc.).; Protocolos de red seguros (IPSec, etc.).

Evaluación verificable propuesta: Laboratorio de topología multicontenedor: rutas, VLAN 802.1Q, subredes y túnel verificados con tráfico real; ejercicios de subnetting con cálculo.

| CE | Criterio | Práctica | Estado | Temas CyberForge | Laboratorios | Qué falta | Laboratorio propuesto | Ejercicios necesarios |
|:--|:--|:--|:--|:--|:--|:--|:--|:--|
| a | Se ha incrementado el nivel de seguridad de una red local plana segmentándola físicamente y utilizando técnicas y dispositivos de enrutamiento. | sí | 🟠 teórico | redes-seguras, seguridad-perimetral | — | Segmentación física/lógica, VLAN 802.1Q y subnetting sin práctica; el contenedor único no permite topologías. | segmentacion-enrutamiento | Ejercicios de subnetting con cálculo autocorregido (input). |
| b | Se ha optimizado una red local plana utilizando técnicas de segmentación lógica (VLANs). | sí | 🟠 teórico | redes-seguras, seguridad-perimetral | — | Segmentación física/lógica, VLAN 802.1Q y subnetting sin práctica; el contenedor único no permite topologías. | segmentacion-enrutamiento | Ejercicios de subnetting con cálculo autocorregido (input). |
| c | Se ha adaptado un segmento de una red local ya operativa utilizando técnicas de subnetting para incrementar su segmentación respetando los direccionamientos existentes. | sí | 🟠 teórico | redes-seguras, seguridad-perimetral | — | Segmentación física/lógica, VLAN 802.1Q y subnetting sin práctica; el contenedor único no permite topologías. | segmentacion-enrutamiento | Ejercicios de subnetting con cálculo autocorregido (input). |
| d | Se han configurado las medidas de seguridad adecuadas en los dispositivos que dan acceso a una red inalámbrica (routers, puntos de acceso, etc.). | sí | 🟠 teórico | redes-seguras | — | Requiere hardware inalámbrico: se sustituye por análisis de configuraciones y capturas. | wifi-capturas | Analizar configuraciones de AP (hostapd.conf) y elegir medidas. |
| e | Se ha establecido un túnel seguro de comunicaciones entre dos sedes geográficamente separadas. | sí | 🟠 teórico | redes-seguras | — | Túnel entre sedes sin práctica (necesita /dev/net/tun o xfrm y dos contenedores). | tunel-vpn-sedes | — |

### RA5. Configura dispositivos y sistemas informáticos cumpliendo los requisitos de seguridad.

Unidades de CETI: BRS06, BRS07. Contenidos básicos del RD: Seguridad perimetral. Firewalls de Próxima Generación.; Seguridad de portales y aplicativos web. Soluciones WAF (Web Aplication Firewall).; Seguridad del puesto de trabajo y endpoint fijo y móvil. AntiAPT, antimalware.; Seguridad de entornos cloud. Soluciones CASB.; Seguridad del correo electrónico; Soluciones DLP (Data Loss Prevention); Herramientas de almacenamiento de logs.; Protección ante ataques de denegación de servicio distribuido (DDoS).; Configuración segura de cortafuegos, enrutadores y proxies.; Redes privadas virtuales (VPNs), y túneles (protocolo IPSec).; Monitorización de sistemas y dispositivos.; Herramientas de monitorización (IDS, IPS).; SIEMs (Gestores de Eventos e Información de Seguridad).; Soluciones de Centros de Operación de Red, y Centros de Seguridad de Red: NOCs y SOCs.

Evaluación verificable propuesta: Laboratorios de cortafuegos, análisis de tráfico (pcap) y registros verificados por el estado de nftables y respuestas exactas.

| CE | Criterio | Práctica | Estado | Temas CyberForge | Laboratorios | Qué falta | Laboratorio propuesto | Ejercicios necesarios |
|:--|:--|:--|:--|:--|:--|:--|:--|:--|
| a | Se han configurado dispositivos de seguridad perimetral acorde a una serie de requisitos de seguridad. | sí | ✅ cubierto | seguridad-perimetral | cortafuegos-dmz | Faltan las preguntas originales del examen BRS06. | — | — |
| b | Se han detectado errores de configuración de dispositivos de red mediante el análisis de tráfico. | sí | 🟠 teórico | monitorizacion-soc, seguridad-perimetral | — | Detección de errores de configuración mediante análisis de tráfico (pcap) sin práctica. | analisis-trafico-tshark | — |
| c | Se han identificado comportamientos no deseados en una red a través del análisis de los registros (Logs), de un cortafuego. | no | 🟡 parcial | monitorizacion-soc | analisis-registros-ddos | El lab analiza registros web/DDoS; faltan registros de un cortafuegos (nftables log, iptables LOG). | registros-cortafuegos | — |
| d | Se han implementado contramedidas frente a comportamientos no deseados en una red. | sí | ✅ cubierto | monitorizacion-soc, seguridad-perimetral | analisis-registros-ddos, cortafuegos-dmz | — | — | — |
| e | Se han caracterizado, instalado y configurado diferentes herramientas de monitorización. | sí | 🟡 parcial | monitorizacion-soc | — | Instalar y configurar herramientas de monitorización (IDS/SIEM ligero): solo teoría. | monitorizacion-servicios, ids-suricata | — |

### RA6. Configura dispositivos para la instalación de sistemas informáticos minimizando las probabilidades de exposición a ataques.

Unidades de CETI: BRS08. Contenidos básicos del RD: Precauciones previas a la instalación de un sistema informático: aislamiento, configuración del control de acceso a la BIOS, bloqueo del orden de arranque de los dispositivos, entre otros.; Seguridad en el arranque del sistema informático, configuración del arranque seguro.; Seguridad de los sistemas de ficheros, cifrado, particionado, entre otros.

Evaluación verificable propuesta: Ejercicios de configuración (UEFI/Secure Boot, LUKS, particiones) con interpretación de salidas reales; práctica de opciones de montaje.

| CE | Criterio | Práctica | Estado | Temas CyberForge | Laboratorios | Qué falta | Laboratorio propuesto | Ejercicios necesarios |
|:--|:--|:--|:--|:--|:--|:--|:--|:--|
| a | Se ha configurado la BIOS para incrementar la seguridad del dispositivo y su contenido minimizando las probabilidades de exposición a ataques. | sí | 🟠 teórico | arranque-ficheros | — | BIOS/UEFI no reproducible en contenedor: ejercicios sobre capturas/salidas reales. | — | Interpretar salidas de mokutil/efibootmgr y menús de firmware. |
| b | Se ha preparado un sistema informático para su primera instalación teniendo en cuenta las medidas de seguridad necesarias. | sí | 🟠 teórico | arranque-ficheros | — | Preparación previa a la instalación: solo teoría y casos. | — | Lista de comprobación ordenada (order). |
| c | Se ha configurado un sistema informático para que un actor malicioso no pueda alterar la secuencia de arranque con fines de acceso ilegítimo. | sí | 🟠 teórico | arranque-ficheros | — | Arranque seguro y contraseña de GRUB: posible práctica de configuración de GRUB (grub-mkpasswd-pbkdf2) sin arrancar. | grub-cifrado-config | — |
| d | Se ha instalado un sistema informático utilizando sus capacidades de cifrado del sistema de ficheros para evitar la extracción física de datos. | sí | 🟠 teórico | arranque-ficheros | — | Cifrado del sistema de ficheros: dm-crypt/LUKS no disponible en contenedor sin privilegios. | grub-cifrado-config | Interpretar luksDump y crypttab. |
| e | Se ha particionado el sistema de ficheros del sistema informático para minimizar riesgos de seguridad. | sí | 🟡 parcial | arranque-ficheros | auditoria-permisos-suid | Particionado: el lab trabaja opciones de montaje, no el diseño de particiones. | — | Diseñar un esquema de particiones (fstab) autocorregido. |

### RA7. Configura sistemas informáticos minimizando las probabilidades de exposición a ataques.

Unidades de CETI: BRS09. Contenidos básicos del RD: Reducción del número de servicios, Telnet, RSSH, TFTP, entre otros.; Hardening de procesos (eliminación de información de depuración en caso de errores, aleatorización de la memoria virtual para evitar exploits, etc.).; Eliminación de protocolos de red innecesarios (ICMP, entre otros).; Securización de los sistemas de administración remota.; Sistemas de prevención y protección frente a virus e intrusiones (antivirus, HIDS, etc.).; Configuración de actualizaciones y parches automáticos.; Sistemas de copias de seguridad.; Shadow IT y políticas de seguridad en entornos SaaS.

Evaluación verificable propuesta: Laboratorios de servicios, SSH, HIDS y copias verificados en el sistema.

| CE | Criterio | Práctica | Estado | Temas CyberForge | Laboratorios | Qué falta | Laboratorio propuesto | Ejercicios necesarios |
|:--|:--|:--|:--|:--|:--|:--|:--|:--|
| a | Se han enumerado y eliminado los programas, servicios y protocolos innecesarios que hayan sido instalados por defecto en el sistema. | sí | ✅ cubierto | configuracion-sistemas, linux-service-hardening | linux-service-hardening, superficie-hids-copias | — | — | — |
| b | Se han configurado las características propias del sistema informático para imposibilitar el acceso ilegítimo mediante técnicas de explotación de procesos. | sí | 🟠 teórico | configuracion-sistemas | — | Hardening de procesos (ASLR, core dumps, ptrace) sin práctica: sysctl del núcleo no es modificable en el contenedor. | endurecimiento-procesos | — |
| c | Se ha incrementado la seguridad del sistema de administración remoto SSH y otros. | sí | ✅ cubierto | configuracion-sistemas, autenticacion-control-acceso | bastionado-ssh-acme, ssh-autenticacion-fuerte | — | — | — |
| d | Se ha instalado y configurado un Sistema de detección de intrusos en un Host (HIDS) en el sistema informático. | sí | ✅ cubierto | configuracion-sistemas | superficie-hids-copias | — | — | — |
| e | Se han instalado y configurado sistemas de copias de seguridad. | sí | ✅ cubierto | configuracion-sistemas, risk-resilience | superficie-hids-copias, integrity-backup | — | — | — |

## 5023 — Puesta en producción segura (65 h, 7 ECTS)

### RA1. Prueba aplicaciones web y aplicaciones para dispositivos móviles analizando la estructura del código y su modelo de ejecución.

Unidades de CETI: PPS01. Contenidos básicos del RD: Fundamentos de la programación.; Lenguajes de programación interpretados y compilados.; Código fuente y entornos de desarrollo.; Ejecución de software.; Elementos principales de los programas.; Pruebas. Tipos.; Seguridad en los lenguajes de programación y sus entornos de ejecución (“sandboxes”).

Evaluación verificable propuesta: Laboratorio de pruebas unitarias con mutantes.

| CE | Criterio | Práctica | Estado | Temas CyberForge | Laboratorios | Qué falta | Laboratorio propuesto | Ejercicios necesarios |
|:--|:--|:--|:--|:--|:--|:--|:--|:--|
| a | Se han comparado diferentes lenguajes de programación de acuerdo a sus características principales. | no | ✅ cubierto | programacion-pruebas | pruebas-unitarias-fibonacci | — | — | — |
| b | Se han descrito los diferentes modelos de ejecución de software. | no | ✅ cubierto | programacion-pruebas | pruebas-unitarias-fibonacci | — | — | — |
| c | Se han reconocido los elementos básicos del código fuente, dándoles significado. | no | ✅ cubierto | programacion-pruebas | pruebas-unitarias-fibonacci | — | — | — |
| d | Se han ejecutado diferentes tipos de prueba de software. | sí | ✅ cubierto | programacion-pruebas | pruebas-unitarias-fibonacci | — | — | — |
| e | Se han evaluado los lenguajes de programación de acuerdo a la infraestructura de seguridad que proporcionan. | no | ✅ cubierto | programacion-pruebas | pruebas-unitarias-fibonacci | — | — | — |

### RA2. Determina el nivel de seguridad requerido por aplicaciones identificando los vectores de ataque habituales y sus riesgos asociados.

Unidades de CETI: PPS02. Contenidos básicos del RD: Fuentes abiertas para el desarrollo seguro.; Listas de riesgos de seguridad habituales: OWASP Top Ten (web y móvil).; Requisitos de verificación necesarios asociados al nivel de seguridad establecido; Comprobaciones de seguridad a nivel de aplicación: ASVS (Application Security Verification Standard).

Evaluación verificable propuesta: Ejercicios ASVS (nivel, requisito, CWE) + laboratorio de inyección.

| CE | Criterio | Práctica | Estado | Temas CyberForge | Laboratorios | Qué falta | Laboratorio propuesto | Ejercicios necesarios |
|:--|:--|:--|:--|:--|:--|:--|:--|:--|
| a | Se han caracterizado los niveles de verificación de seguridad en aplicaciones establecidos por los estándares internacionales (ASVS, “Application Security Verification Standard”). | sí | ✅ cubierto | nivel-seguridad-aplicaciones | — | — | — | — |
| b | Se ha identificado el nivel de verificación de seguridad requerido por las aplicaciones en función de sus riesgos de acuerdo a estándares reconocidos. | no | ✅ cubierto | nivel-seguridad-aplicaciones | — | — | — | — |
| c | Se han enumerado los requisitos de verificación necesarios asociados al nivel de seguridad establecido. | sí | ✅ cubierto | nivel-seguridad-aplicaciones | — | — | — | — |
| d | Se han reconocido los principales riesgos de las aplicaciones desarrolladas, en función de sus características. | sí | ✅ cubierto | nivel-seguridad-aplicaciones, vulnerability-management | inyeccion-sql-directorio, vulnerability-prioritization | — | — | — |

### RA3. Detecta y corrige vulnerabilidades de aplicaciones web analizando su código fuente y configurando servidores web.

Unidades de CETI: PPS03. Contenidos básicos del RD: Desarrollo seguro de aplicaciones web.; Listas públicas de vulnerabilidades de aplicaciones web. OWASP Top Ten.; Entrada basada en formularios. Inyección. Validación de la entrada.; Estándares de autenticación y autorización.; Robo de sesión.; Vulnerabilidades web.; Almacenamiento seguro de contraseñas.; Contramedidas. HSTS, CSP, CAPTCHAs, entre otros.; Seguridad de portales y aplicativos web. Soluciones WAF(Web Application Firewall).

Evaluación verificable propuesta: Laboratorios de corrección de una aplicación propia (XSS, sesión, roles, contraseñas, cabeceras, anti-bots) con pruebas automáticas de ataque y de uso legítimo.

| CE | Criterio | Práctica | Estado | Temas CyberForge | Laboratorios | Qué falta | Laboratorio propuesto | Ejercicios necesarios |
|:--|:--|:--|:--|:--|:--|:--|:--|:--|
| a | Se han validado las entradas de los usuarios. | no | 🟡 parcial | nivel-seguridad-aplicaciones | inyeccion-sql-directorio | Validación de entradas solo en el caso SQL; falta el tema PPS03. | xss-sesiones-cabeceras | — |
| b | Se han detectado riesgos de inyección tanto en el servidor como en el cliente. | sí | 🟡 parcial | nivel-seguridad-aplicaciones | inyeccion-sql-directorio | Inyección en cliente (XSS) sin contenido ni práctica. | xss-sesiones-cabeceras | — |
| c | Se ha gestionado correctamente la sesión del usuario durante el uso de la aplicación. | no | ❌ no cubierto | — | — | Gestión de sesión (cookies, robo de sesión). | xss-sesiones-cabeceras | — |
| d | Se ha hecho uso de roles para el control de acceso. | no | ❌ no cubierto | — | — | Roles y almacenamiento seguro de contraseñas. | contrasenas-roles-antibots | — |
| e | Se han utilizado algoritmos criptográficos seguros para almacenar las contraseñas de usuario. | sí | ❌ no cubierto | — | — | Roles y almacenamiento seguro de contraseñas. | contrasenas-roles-antibots | — |
| f | Se han configurado servidores web para reducir el riesgo de sufrir ataques conocidos. | sí | ❌ no cubierto | — | — | Configuración de servidores web (HSTS, CSP, cabeceras, TLS). | xss-sesiones-cabeceras | — |
| g | Se han incorporado medidas para evitar los ataques a contraseñas, envío masivo de mensajes o registros de usuarios a través de programas automáticos (bots). | no | ❌ no cubierto | — | — | Medidas anti-bots (limitación de intentos, CAPTCHA). | contrasenas-roles-antibots | — |

### RA4. Detecta problemas de seguridad en las aplicaciones para dispositivos móviles, monitorizando su ejecución y analizando ficheros y datos.

Unidades de CETI: PPS04. Contenidos básicos del RD: Modelos de permisos en plataformas móviles. Llamadas al sistema protegidas.; Firma y verificación de aplicaciones.; Almacenamiento seguro de datos.; Validación de compras integradas en la aplicación.; Fuga de información en los ejecutables.; Soluciones CASB.

Evaluación verificable propuesta: Análisis estático de un APK propio y de una captura de tráfico de app; validación de compras en servidor con pruebas automáticas.

| CE | Criterio | Práctica | Estado | Temas CyberForge | Laboratorios | Qué falta | Laboratorio propuesto | Ejercicios necesarios |
|:--|:--|:--|:--|:--|:--|:--|:--|:--|
| a | Se han comparado los diferentes modelos de permisos de las plataformas móviles. | no | ❌ no cubierto | — | — | Modelos de permisos y almacenamiento seguro en móviles. | — | Casos Android/iOS y OWASP MASVS. |
| b | Se han descrito técnicas de almacenamiento seguro de datos en los dispositivos, para evitar la fuga de información. | no | ❌ no cubierto | — | — | Modelos de permisos y almacenamiento seguro en móviles. | — | Casos Android/iOS y OWASP MASVS. |
| c | Se ha implantado un sistema de validación de compras integradas en la aplicación haciendo uso de validación en el servidor. | sí | ❌ no cubierto | — | — | Validación de compras integradas en servidor. | compras-integradas-servidor | — |
| d | Se han utilizado herramientas de monitorización de tráfico de red para detectar el uso de protocolos inseguros de comunicación de las aplicaciones móviles. | sí | ❌ no cubierto | — | — | Tráfico de apps móviles con protocolos inseguros. | trafico-app-movil | — |
| e | Se han inspeccionado binarios de aplicaciones móviles para buscar fugas de información sensible. | sí | ❌ no cubierto | — | — | Inspección de binarios móviles (apktool disponible en Debian 12). | apk-fugas-informacion | — |

### RA5. Implanta sistemas seguros de desplegado de software, utilizando herramientas para la automatización de la construcción de sus elementos.

Unidades de CETI: PPS05. Contenidos básicos del RD: Puesta segura en producción.; Prácticas unificadas para el desarrollo y operación del software (DevOps).; Sistemas de control de versiones.; Sistemas de automatización de construcción (build).; Integración continua y automatización de pruebas.; Escalado de servidores. Virtualización. Contenedores.; Gestión automatizada de configuración de sistemas; Herramientas de simulación de fallos.; Orquestación de contenedores.

Evaluación verificable propuesta: Laboratorio git + CI local + despliegue automatizado con prueba de fallo y recuperación.

| CE | Criterio | Práctica | Estado | Temas CyberForge | Laboratorios | Qué falta | Laboratorio propuesto | Ejercicios necesarios |
|:--|:--|:--|:--|:--|:--|:--|:--|:--|
| a | Se han identificado las características, principios y objetivos de la integración del desarrollo y operación del software. | no | ❌ no cubierto | — | — | DevOps: principios y objetivos. | — | Casos y relacionar conceptos DevOps/DevSecOps. |
| b | Se han implantado sistemas de control de versiones, administrando los roles y permisos solicitados. | sí | ❌ no cubierto | — | — | Control de versiones con roles, integración continua y despliegue automatizado. | git-ci-despliegue, dockerfile-revision | — |
| c | Se han instalado, configurado y verificado sistemas de integración continua, conectándolos con sistemas de control de versiones. | sí | ❌ no cubierto | — | — | Control de versiones con roles, integración continua y despliegue automatizado. | git-ci-despliegue, dockerfile-revision | — |
| d | Se han planificado, implementado y automatizado planes de desplegado de software. | sí | ❌ no cubierto | — | — | Control de versiones con roles, integración continua y despliegue automatizado. | git-ci-despliegue, dockerfile-revision | — |
| e | Se ha evaluado la capacidad del sistema desplegado para reaccionar de forma automática a fallos. | no | ❌ no cubierto | — | — | Reacción automática a fallos y recuperación ante desastres. | git-ci-despliegue | — |
| f | Se han documentado las tareas realizadas y los procedimientos a seguir para la recuperación ante desastres. | sí | ❌ no cubierto | — | — | Reacción automática a fallos y recuperación ante desastres. | git-ci-despliegue | — |
| g | Se han creado bucles de retroalimentación ágiles entre los miembros del equipo. | sí | ❌ no cubierto | — | — | Bucles de retroalimentación ágiles. | — | Caso sobre retrospectivas y métricas DORA. |

## 5024 — Análisis forense informático (65 h, 7 ECTS)

### RA1. Aplica metodologías de análisis forense caracterizando las fases de preservación, adquisición, análisis y documentación.

Unidades de CETI: AFI01. Contenidos básicos del RD: Identificación de los dispositivos a analizar.; Recolección de evidencias (trabajar un escenario).; Análisis de la línea de tiempo (TimeStamp).; Análisis de volatilidad – Extracción de información (Volatility).; Análisis de Logs, herramientas más usadas.

Evaluación verificable propuesta: Laboratorio de adquisición (imagen, hash, cadena de custodia) y análisis con sleuthkit; cronología con respuestas exactas.

| CE | Criterio | Práctica | Estado | Temas CyberForge | Laboratorios | Qué falta | Laboratorio propuesto | Ejercicios necesarios |
|:--|:--|:--|:--|:--|:--|:--|:--|:--|
| a | Se han identificado los dispositivos a analizar para garantizar la preservación de evidencias. | no | ❌ no cubierto | — | — | Unidad AFI01 sin integrar (metodología, adquisición, custodia, línea temporal; la tarea es análisis de RAM con Volatility). | adquisicion-imagen-custodia, memoria-volatil | — |
| b | Se han utilizado los mecanismos y las herramientas adecuadas para la adquisición y extracción de las evidencias. | sí | ❌ no cubierto | — | — | Unidad AFI01 sin integrar (metodología, adquisición, custodia, línea temporal; la tarea es análisis de RAM con Volatility). | adquisicion-imagen-custodia, memoria-volatil | — |
| c | Se ha asegurado la escena y conservado la cadena de custodia. | no | ❌ no cubierto | — | — | Unidad AFI01 sin integrar (metodología, adquisición, custodia, línea temporal; la tarea es análisis de RAM con Volatility). | adquisicion-imagen-custodia, memoria-volatil | — |
| d | Se ha documentado el proceso realizado de manera metódica. | sí | ❌ no cubierto | — | — | Unidad AFI01 sin integrar (metodología, adquisición, custodia, línea temporal; la tarea es análisis de RAM con Volatility). | adquisicion-imagen-custodia, memoria-volatil | — |
| e | Se ha considerado la línea temporal de las evidencias. | no | ❌ no cubierto | — | — | Unidad AFI01 sin integrar (metodología, adquisición, custodia, línea temporal; la tarea es análisis de RAM con Volatility). | adquisicion-imagen-custodia, memoria-volatil | — |
| f | Se ha elaborado un informe de conclusiones a nivel técnico y ejecutivo. | sí | ❌ no cubierto | — | — | Informe técnico y ejecutivo. | informe-pericial | — |
| g | Se han presentado y expuesto las conclusiones del análisis forense realizado. | sí | ❌ no cubierto | — | — | Unidad AFI01 sin integrar (metodología, adquisición, custodia, línea temporal; la tarea es análisis de RAM con Volatility). | adquisicion-imagen-custodia, memoria-volatil | — |

### RA2. Realiza análisis forenses en dispositivos móviles, aplicando metodologías establecidas, actualizadas y reconocidas.

Unidades de CETI: AFI02. Contenidos básicos del RD: Métodos para la extracción de evidencias.; Herramientas de mercado más comunes.

Evaluación verificable propuesta: Análisis de una copia de dispositivo móvil sintética (SQLite) con respuestas exactas y cadena de custodia.

| CE | Criterio | Práctica | Estado | Temas CyberForge | Laboratorios | Qué falta | Laboratorio propuesto | Ejercicios necesarios |
|:--|:--|:--|:--|:--|:--|:--|:--|:--|
| a | Se ha realizado el proceso de toma de evidencias en un dispositivo móvil. | sí | ❌ no cubierto | — | — | AFI02 sin integrar; requiere copia de móvil sintética. | movil-copia-sqlite | — |
| b | Se han extraído, decodificado y analizado las pruebas conservando la cadena de custodia. | sí | ❌ no cubierto | — | — | AFI02 sin integrar; requiere copia de móvil sintética. | movil-copia-sqlite | — |
| c | Se han generado informes de datos móviles, cumpliendo con los requisitos de la industria forense de telefonía móvil. | sí | ❌ no cubierto | — | — | AFI02 sin integrar; requiere copia de móvil sintética. | movil-copia-sqlite | — |
| d | Se han presentado y expuesto las conclusiones del análisis forense realizado a quienes proceda. | sí | ❌ no cubierto | — | — | AFI02 sin integrar; requiere copia de móvil sintética. | movil-copia-sqlite | — |

### RA3. Realiza análisis forenses en Cloud, aplicando metodologías establecidas, actualizadas y reconocidas.

Unidades de CETI: AFI03. Contenidos básicos del RD: Nube privada y nube pública o híbrida.; Retos legales, organizativos y técnicos particulares de un análisis en Cloud.; Estrategias de análisis forense en Cloud.; Realizar las fases relevantes del análisis forense en Cloud.; Utilizar herramientas de análisis en Cloud (Cellebrite UFED Cloud Analizer, Cloud Trail, Frost, OWADE, …).

Evaluación verificable propuesta: Análisis de registros de auditoría cloud sintéticos (JSON) con jq; caso sobre retos legales.

| CE | Criterio | Práctica | Estado | Temas CyberForge | Laboratorios | Qué falta | Laboratorio propuesto | Ejercicios necesarios |
|:--|:--|:--|:--|:--|:--|:--|:--|:--|
| a | Se ha desarrollado una estrategia de análisis forense en Cloud, asegurando la disponibilidad de los recursos y capacidades necesarios una vez ocurrido el incidente. | sí | ❌ no cubierto | — | — | AFI03 sin integrar. | cloud-registros-auditoria | — |
| b | Se ha conseguido identificar las causas, el alcance y el impacto real causado por el incidente. | no | ❌ no cubierto | — | — | AFI03 sin integrar. | cloud-registros-auditoria | — |
| c | Se han realizado las fases del análisis forense en Cloud. | sí | ❌ no cubierto | — | — | AFI03 sin integrar. | cloud-registros-auditoria | — |
| d | Se han identificado las características intrínsecas de la nube (elasticidad, ubicuidad, abstracción, volatilidad y compartición de recursos). | no | ❌ no cubierto | — | — | AFI03 sin integrar. | cloud-registros-auditoria | — |
| e | Se han cumplido los requerimientos legales en vigor, RGPD (Reglamento general de protección de datos) y directiva NIS (Directiva de la UE sobre seguridad de redes y sistemas de información) o las que eventualmente pudieran sustituirlas. | no | ❌ no cubierto | — | — | Requisitos legales (RGPD, NIS2). | — | Casos sobre responsabilidades en la nube. |
| f | Se han presentado y expuesto las conclusiones del análisis forense realizado. | sí | ❌ no cubierto | — | — | AFI03 sin integrar. | cloud-registros-auditoria | — |

### RA4. Realiza análisis forense en dispositivos del IoT, aplicando metodologías establecidas, actualizadas y reconocidas.

Unidades de CETI: AFI04. Contenidos básicos del RD: Identificar los dispositivos a analizar.; Adquirir y extraer las evidencias.; Analizar las evidencias de manera manual y automática.; Documentar el proceso realizado.; Establecer la línea temporal.; Mantener la cadena de custodia.; Elaborar las conclusiones.; Presentar y exponer las conclusiones.

Evaluación verificable propuesta: Análisis de firmware sintético (sistema de ficheros, usuarios, servicios) con respuestas exactas.

| CE | Criterio | Práctica | Estado | Temas CyberForge | Laboratorios | Qué falta | Laboratorio propuesto | Ejercicios necesarios |
|:--|:--|:--|:--|:--|:--|:--|:--|:--|
| a | Se han identificado los dispositivos a analizar garantizando la preservación de las evidencias. | no | ❌ no cubierto | — | — | AFI04 sin integrar. | firmware-iot | — |
| b | Se han utilizado mecanismos y herramientas adecuadas para la adquisición y extracción de evidencias | sí | ❌ no cubierto | — | — | AFI04 sin integrar. | firmware-iot | — |
| c | Se ha garantizado la autenticidad, completitud, fiabilidad y legalidad de las evidencias extraídas. | sí | ❌ no cubierto | — | — | AFI04 sin integrar. | firmware-iot | — |
| d | Se han realizado análisis de evidencias de manera manual y mediante herramientas. | sí | ❌ no cubierto | — | — | AFI04 sin integrar. | firmware-iot | — |
| e | Se ha documentado el proceso de manera metódica y detallada. | sí | ❌ no cubierto | — | — | AFI04 sin integrar. | firmware-iot | — |
| f | Se ha considerado la línea temporal de las evidencias. | no | ❌ no cubierto | — | — | AFI04 sin integrar. | firmware-iot | — |
| g | Se ha mantenido la cadena de custodia | no | ❌ no cubierto | — | — | AFI04 sin integrar. | firmware-iot | — |
| h | Se ha elaborado un informe de conclusiones a nivel técnico y ejecutivo. | sí | ❌ no cubierto | — | — | AFI04 sin integrar. | firmware-iot | — |
| i | Se han presentado y expuesto las conclusiones del análisis forense realizado. | sí | ❌ no cubierto | — | — | AFI04 sin integrar. | firmware-iot | — |

### RA5. Documenta análisis forenses elaborando informes que incluyan la normativa aplicable.

Unidades de CETI: AFI05. Contenidos básicos del RD: Hoja de identificación (título, razón social, nombre y apellidos, firma).; Índice de la memoria.; Objeto (objetivo del informe pericial y su justificación).; Alcance (ámbito de aplicación del informe pericial - resumen ejecutivo para una supervisión rápida del contenido y resultados).; Antecedentes (aspectos necesarios para la comprensión de las alternativas estudiadas y las conclusiones finales).; Normas y referencias (documentos y normas legales y reglamentos citados en los distintos apartados).; Definiciones y abreviaturas (definiciones, abreviaturas y expresiones técnicas que se han utilizado a lo largo del informe).; Requisitos (bases y datos de partida establecidos por el cliente, la legislación, reglamentación y normativa aplicables).; Análisis de soluciones – resumen de conclusiones del informe pericial (alternativas estudiadas, qué caminos se han seguido para llegar a ellas, ventajas e inconvenientes de cada una y cuál es la solución finalmente elegida y su justificación).; Anexos.

Evaluación verificable propuesta: Informe pericial con plantilla y campos obligatorios verificados + caso de análisis de un informe.

| CE | Criterio | Práctica | Estado | Temas CyberForge | Laboratorios | Qué falta | Laboratorio propuesto | Ejercicios necesarios |
|:--|:--|:--|:--|:--|:--|:--|:--|:--|
| a | Se ha definido el objetivo del informe pericial y su justificación. | no | ❌ no cubierto | — | — | AFI05 sin integrar (estructura del informe pericial). | informe-pericial | — |
| b | Se ha definido el ámbito de aplicación del informe pericial. | no | ❌ no cubierto | — | — | AFI05 sin integrar (estructura del informe pericial). | informe-pericial | — |
| c | Se han documentado los antecedentes. | sí | ❌ no cubierto | — | — | AFI05 sin integrar (estructura del informe pericial). | informe-pericial | — |
| d | Se han recopilado las normas legales y reglamentos cumplidos en el análisis forense realizado. | sí | ❌ no cubierto | — | — | AFI05 sin integrar (estructura del informe pericial). | informe-pericial | — |
| e | Se han recogido los requisitos establecidos por el cliente. | sí | ❌ no cubierto | — | — | AFI05 sin integrar (estructura del informe pericial). | informe-pericial | — |
| f | Se han incluido las conclusiones y su justificación. | no | ❌ no cubierto | — | — | AFI05 sin integrar (estructura del informe pericial). | informe-pericial | — |

## 5025 — Hacking ético (65 h, 7 ECTS)

### RA1. Determina herramientas de monitorización para detectar vulnerabilidades aplicando técnicas de hacking ético.

Unidades de CETI: HE01. Contenidos básicos del RD: Elementos esenciales del hacking ético.; Diferencias entre hacking, hacking ético, tests de penetración y hacktivismo.; Recolección de permisos y autorizaciones previos a un test de intrusión.; Fases del hacking.; Auditorías de caja negra y de caja blanca.; Documentación de vulnerabilidades.; Clasificación de herramientas de seguridad y hacking.; ClearNet, Deep Web, Dark Web, Darknets. Conocimiento, diferencias y herramientas de acceso: Tor. ZeroNet, FreeNet.

Evaluación verificable propuesta: Casos (alcance, permisos, fases) y ejercicios de clasificación de vulnerabilidades.

| CE | Criterio | Práctica | Estado | Temas CyberForge | Laboratorios | Qué falta | Laboratorio propuesto | Ejercicios necesarios |
|:--|:--|:--|:--|:--|:--|:--|:--|:--|
| a | Se ha definido la terminología esencial del hacking ético. | no | 🟡 parcial | roles-legal-framework | — | Terminología esencial (tema HE01 de CETI sin integrar). | — | Relacionar términos. |
| b | Se han identificado los conceptos éticos y legales frente al ciberdelito. | no | 🟡 parcial | roles-legal-framework | — | Alcance, permisos y condiciones de un test (tarea HE01). | — | Caso de reglas de compromiso. |
| c | Se ha definido el alcance y condiciones de un test de intrusión. | no | 🟡 parcial | roles-legal-framework | — | Alcance, permisos y condiciones de un test (tarea HE01). | — | Caso de reglas de compromiso. |
| d | Se han identificado los elementos esenciales de seguridad: confidencialidad, autenticidad, integridad y disponibilidad. | no | ✅ cubierto | security-fundamentals | — | — | — | — |
| e | Se han identificado las fases de un ataque seguidas por un atacante. | no | 🟡 parcial | attack-lifecycle-incident-response | — | Fases del hacking desde el punto de vista del auditor. | — | — |
| f | Se han analizado y definido los tipos vulnerabilidades. | no | 🟡 parcial | vulnerability-management | vulnerability-prioritization | Tipos de vulnerabilidades y ataques del HE01. | — | — |
| g | Se han analizado y definido los tipos de ataque. | no | 🟡 parcial | vulnerability-management | vulnerability-prioritization | Tipos de vulnerabilidades y ataques del HE01. | — | — |
| h | Se han determinado y caracterizado las diferentes vulnerabilidades existentes. | no | 🟡 parcial | vulnerability-management | vulnerability-prioritization | Tipos de vulnerabilidades y ataques del HE01. | — | — |
| i | Se han determinado las herramientas de monitorización disponibles en el mercado adecuadas en función del tipo de organización. | no | ❌ no cubierto | — | — | Herramientas de monitorización del mercado según la organización. | — | — |

### RA2. Ataca y defiende en entornos de prueba, comunicaciones inalámbricas consiguiendo acceso a redes para demostrar sus vulnerabilidades.

Unidades de CETI: HE02. Contenidos básicos del RD: Comunicación inalámbrica.; Modo infraestructura, ad-hoc y monitor.; Análisis y recolección de datos en redes inalámbricas.; Técnicas de ataques y exploración de redes inalámbricas.; Ataques a otros sistemas inalámbricos.; Realización de informes de auditoría y presentación de resultados.

Evaluación verificable propuesta: Análisis de capturas inalámbricas (aircrack-ng sobre ficheros) + caso de diseño seguro.

| CE | Criterio | Práctica | Estado | Temas CyberForge | Laboratorios | Qué falta | Laboratorio propuesto | Ejercicios necesarios |
|:--|:--|:--|:--|:--|:--|:--|:--|:--|
| a | Se han configurado los distintos modos de funcionamiento de las tarjetas de red inalámbricas. | sí | ❌ no cubierto | — | — | Sin hardware inalámbrico: análisis de capturas y configuraciones. | wifi-capturas | — |
| b | Se han descrito las técnicas de encriptación de las redes inalámbricas y sus puntos vulnerables. | no | ❌ no cubierto | — | — | Sin hardware inalámbrico: análisis de capturas y configuraciones. | wifi-capturas | — |
| c | Se han detectado redes inalámbricas y se ha capturado tráfico de red como paso previo a su ataque. | sí | ❌ no cubierto | — | — | Sin hardware inalámbrico: análisis de capturas y configuraciones. | wifi-capturas | — |
| d | Se ha accedido a redes inalámbricas vulnerables. | sí | ❌ no cubierto | — | — | Sin hardware inalámbrico: análisis de capturas y configuraciones. | wifi-capturas | — |
| e | Se han caracterizado otros sistemas de comunicación inalámbricos y sus vulnerabilidades. | no | ❌ no cubierto | — | — | Sin hardware inalámbrico: análisis de capturas y configuraciones. | wifi-capturas | — |
| f | Se han utilizado técnicas de “Equipo Rojo y Azul”. | sí | ❌ no cubierto | — | — | Técnicas de equipo rojo y azul. | reconocimiento-enumeracion | — |
| g | Se han realizado informes sobre las vulnerabilidades detectadas. | sí | ❌ no cubierto | — | — | Sin hardware inalámbrico: análisis de capturas y configuraciones. | wifi-capturas | — |

### RA3. Ataca y defiende en entornos de prueba, redes y sistemas consiguiendo acceso a información y sistemas de terceros.

Unidades de CETI: HE03. Contenidos básicos del RD: Fase de reconocimiento (footprinting).; Fase de escaneo (fingerprinting).; Monitorizacion de tráfico.; Interceptación de comunicaciones utilizando distintas técnicas.; Manipulación e inyección de tráfico.; Herramientas de búsqueda y explotación de vulnerabilidades.; Ingeniería social. Phising.; Escalada de privilegios.

Evaluación verificable propuesta: Laboratorio con objetivo propio: inventario nmap, interceptación en red aislada y explotación controlada verificadas por evidencias (banderas, ficheros).

| CE | Criterio | Práctica | Estado | Temas CyberForge | Laboratorios | Qué falta | Laboratorio propuesto | Ejercicios necesarios |
|:--|:--|:--|:--|:--|:--|:--|:--|:--|
| a | Se ha recopilado información sobre la red y sistemas objetivo mediante técnicas pasivas. | sí | ❌ no cubierto | — | — | Reconocimiento pasivo y activo. | reconocimiento-enumeracion, osint-offline | — |
| b | Se ha creado un inventario de equipos, cuentas de usuario y potenciales vulnerabilidades de la red y sistemas objetivo mediante técnicas activas. | sí | ❌ no cubierto | — | — | Reconocimiento pasivo y activo. | reconocimiento-enumeracion, osint-offline | — |
| c | Se ha interceptado tráfico de red de terceros para buscar información sensible. | sí | ❌ no cubierto | — | — | Interceptación y ataque de intermediario en red aislada. | intercepcion-mitm | — |
| d | Se ha realizado un ataque de intermediario, leyendo, insertando y modificando, a voluntad, el tráfico intercambiado por dos extremos remotos. | sí | ❌ no cubierto | — | — | Interceptación y ataque de intermediario en red aislada. | intercepcion-mitm | — |
| e | Se han comprometido sistemas remotos explotando sus vulnerabilidades. | sí | ❌ no cubierto | — | — | Explotación de un servicio vulnerable propio. | explotacion-servicio | — |

### RA4. Consolida y utiliza sistemas comprometidos garantizando accesos futuros.

Unidades de CETI: HE04. Contenidos básicos del RD: Administración de sistemas de manera remota.; Ataques y auditorías de contraseñas.; Pivotaje en la red.; Instalación de puertas traseras con troyanos (RAT, Remote Access Trojan).

Evaluación verificable propuesta: Laboratorio de post-explotación: cracking de hashes propios, pivotaje a una segunda red aislada, persistencia detectada y retirada.

| CE | Criterio | Práctica | Estado | Temas CyberForge | Laboratorios | Qué falta | Laboratorio propuesto | Ejercicios necesarios |
|:--|:--|:--|:--|:--|:--|:--|:--|:--|
| a | Se han administrado sistemas remotos a través de herramientas de línea de comandos. | no | ❌ no cubierto | — | — | Administración remota, pivotaje y persistencia. | post-explotacion-pivotaje | — |
| b | Se han comprometido contraseñas a través de ataques de diccionario, tablas rainbow y fuerza bruta contra sus versiones encriptadas. | sí | ❌ no cubierto | — | — | Ataques a contraseñas (diccionario, rainbow, fuerza bruta). | auditoria-contrasenas | — |
| c | Se ha accedido a sistemas adicionales a través de sistemas comprometidos. | sí | ❌ no cubierto | — | — | Administración remota, pivotaje y persistencia. | post-explotacion-pivotaje | — |
| d | Se han instalado puertas traseras para garantizar accesos futuros a los sistemas comprometidos. | sí | ❌ no cubierto | — | — | Administración remota, pivotaje y persistencia. | post-explotacion-pivotaje | — |

### RA5. Ataca y defiende en entornos de prueba, aplicaciones web consiguiendo acceso a datos o funcionalidades no autorizadas.

Unidades de CETI: HE05. Contenidos básicos del RD: Negación de credenciales en aplicaciones web.; Recolección de información.; Automatización de conexiones a servidores web (ejemplo: Selenium).; Análisis de tráfico a través de proxies de intercepción.; Búsqueda de vulnerabilidades habituales en aplicaciones web.; Herramientas para la explotación de vulnerabilidades web.

Evaluación verificable propuesta: Laboratorio contra aplicación web propia: inventario, flujo HTTP, vulnerabilidades encontradas manualmente y con herramientas (sqlmap).

| CE | Criterio | Práctica | Estado | Temas CyberForge | Laboratorios | Qué falta | Laboratorio propuesto | Ejercicios necesarios |
|:--|:--|:--|:--|:--|:--|:--|:--|:--|
| a | Se han identificado los distintos sistemas de autenticación web, destacando sus debilidades y fortalezas. | no | ❌ no cubierto | — | — | Hacking de aplicaciones web (HE05). | web-pentest | — |
| b | Se ha realizado un inventario de equipos, protocolos, servicios y sistemas operativos que proporcionan el servicio de una aplicación web. | sí | ❌ no cubierto | — | — | Hacking de aplicaciones web (HE05). | web-pentest | — |
| c | Se ha analizado el flujo de las interacciones realizadas entre el navegador y la aplicación web durante su uso normal. | sí | ❌ no cubierto | — | — | Hacking de aplicaciones web (HE05). | web-pentest | — |
| d | Se han examinado manualmente aplicaciones web en busca de las vulnerabilidades más habituales. | sí | ❌ no cubierto | — | — | Hacking de aplicaciones web (HE05). | web-pentest | — |
| e | Se han usado herramientas de búsquedas y explotación de vulnerabilidades web. | sí | ❌ no cubierto | — | — | Hacking de aplicaciones web (HE05). | web-pentest | — |
| f | Se ha realizado la búsqueda y explotación de vulnerabilidades web mediante herramientas software. | sí | ❌ no cubierto | — | — | Hacking de aplicaciones web (HE05). | web-pentest | — |

## 5026 — Normativa de ciberseguridad (30 h, 3 ECTS)

### RA1. Identifica los puntos principales de aplicación para asegurar el cumplimiento normativo reconociendo funciones y responsabilidades.

Unidades de CETI: NDC01. Contenidos básicos del RD: Introducción al cumplimiento normativo (Compliance: objetivo, definición y conceptos principales).; Principios del buen gobierno y ética empresarial.; Compliance Officer: funciones y responsabilidades.; Relaciones con terceras partes dentro del Compliance.

Evaluación verificable propuesta: Casos sobre ACME (compromisos, código ético, diligencia debida) con criterios cerrados.

| CE | Criterio | Práctica | Estado | Temas CyberForge | Laboratorios | Qué falta | Laboratorio propuesto | Ejercicios necesarios |
|:--|:--|:--|:--|:--|:--|:--|:--|:--|
| a | Se han identificado las bases del cumplimiento normativo a tener en cuenta en las organizaciones. | no | ❌ no cubierto | — | — | NDC01 sin integrar. | — | Casos sobre ACME. |
| b | Se han descrito y aplicado los principios de un buen gobierno y su relación con la ética profesional. | no | ❌ no cubierto | — | — | NDC01 sin integrar. | — | Casos sobre ACME. |
| c | Se han definido las políticas y procedimientos, así como la estructura organizativa que establezca la cultura del cumplimiento normativo dentro de las organizaciones. | no | ❌ no cubierto | — | — | NDC01 sin integrar. | — | Casos sobre ACME. |
| d | Se han descrito las funciones o competencias del responsable del cumplimiento normativo dentro de las organizaciones. | no | ❌ no cubierto | — | — | NDC01 sin integrar. | — | Casos sobre ACME. |
| e | Se han establecido las relaciones con terceros para un correcto cumplimiento normativo. | sí | ❌ no cubierto | — | — | NDC01 sin integrar. | — | Casos sobre ACME. |

### RA2. Diseña sistemas de cumplimiento normativo seleccionando la legislación y jurisprudencia de aplicación.

Unidades de CETI: NDC02. Contenidos básicos del RD: Sistemas de Gestión de Compliance.; Entorno regulatorio de aplicación.; Análisis y gestión de riesgos, mapas de riesgos.; Documentación del sistema de cumplimiento normativo diseñado.

Evaluación verificable propuesta: Taller documental: matriz de riesgos de cumplimiento con probabilidad/impacto calculables y controles.

| CE | Criterio | Práctica | Estado | Temas CyberForge | Laboratorios | Qué falta | Laboratorio propuesto | Ejercicios necesarios |
|:--|:--|:--|:--|:--|:--|:--|:--|:--|
| a | Se han recogido las principales normativas que afectan a los diferentes tipos de organizaciones. | no | ❌ no cubierto | — | — | NDC02 sin integrar. | matriz-riesgos-cumplimiento | — |
| b | Se han establecido las recomendaciones válidas para diferentes tipos de organizaciones de acuerdo con la normativa vigente (ISO 19.600 entre otras). | sí | ❌ no cubierto | — | — | NDC02 sin integrar. | matriz-riesgos-cumplimiento | — |
| c | Se han realizado análisis y evaluaciones de los riesgos de diferentes tipos de organizaciones de acuerdo con la normativa vigente (ISO 31.000 entre otras). | sí | ❌ no cubierto | — | — | NDC02 sin integrar. | matriz-riesgos-cumplimiento | — |
| d | Se ha documentado el sistema de cumplimiento normativo diseñado. | sí | ❌ no cubierto | — | — | NDC02 sin integrar. | matriz-riesgos-cumplimiento | — |

### RA3. Relaciona la normativa relevante para el cumplimiento de la responsabilidad penal de las organizaciones y personas jurídicas con los procedimientos establecidos, recopilando y aplicando las normas vigentes.

Unidades de CETI: NDC03. Contenidos básicos del RD: Riesgos penales que afectan a la organización.; Sistemas de gestión de Compliance penal.; Sistemas de gestión anticorrupción.

Evaluación verificable propuesta: Matriz de riesgo penal (delitos del CP aplicables a personas jurídicas) y controles; ejercicios sobre UNE 19601/ISO 37001.

| CE | Criterio | Práctica | Estado | Temas CyberForge | Laboratorios | Qué falta | Laboratorio propuesto | Ejercicios necesarios |
|:--|:--|:--|:--|:--|:--|:--|:--|:--|
| a | Se han identificado los riesgos penales aplicables a diferentes organizaciones. | no | ❌ no cubierto | — | — | NDC03 sin integrar. | matriz-riesgos-cumplimiento | — |
| b | Se han implantado las medidas necesarias para eliminar o minimizar los riesgos identificados. | sí | ❌ no cubierto | — | — | NDC03 sin integrar. | matriz-riesgos-cumplimiento | — |
| c | Se ha establecido un sistema de gestión de cumplimiento normativo penal de acuerdo con la legislación y normativa vigente (Código Penal y UNE 19.601, entre otros). | sí | ❌ no cubierto | — | — | NDC03 sin integrar. | matriz-riesgos-cumplimiento | — |
| d | Se han determinado los principios básicos dentro de las organizaciones para combatir el soborno y promover una cultura empresarial ética de acuerdo con la legislación y normativa vigente (ISO 37.001 entre otros). | no | ❌ no cubierto | — | — | NDC03 sin integrar. | matriz-riesgos-cumplimiento | — |

### RA4. Aplica la legislación nacional de protección de datos de carácter personal, relacionando los procedimientos establecidos con las leyes vigentes y con la jurisprudencia existente sobre la materia.

Unidades de CETI: NDC04. Contenidos básicos del RD: Principios de protección de datos.; Novedades del RGPD de la Unión Europea.; Privacidad por Diseño y por Defecto.; Análisis de Impacto en Privacidad (PIA), y medidas de seguridad.; Delegado de Protección de Datos (DPO).

Evaluación verificable propuesta: EIPD de tratamientos con la metodología AEPD (riesgo inherente/residual calculable) + casos de bases de legitimación.

| CE | Criterio | Práctica | Estado | Temas CyberForge | Laboratorios | Qué falta | Laboratorio propuesto | Ejercicios necesarios |
|:--|:--|:--|:--|:--|:--|:--|:--|:--|
| a | Se han reconocido las fuentes del Derecho de acuerdo con el ordenamiento jurídico en materia de protección de datos de carácter personal. | no | ❌ no cubierto | — | — | NDC04 sin integrar (en la biblioteca solo hay fichas RGPD/AEPD). | eipd-tratamientos | — |
| b | Se han aplicado los principios relacionados con la protección de datos de carácter personal tanto a nivel nacional como internacional. | no | ❌ no cubierto | — | — | NDC04 sin integrar (en la biblioteca solo hay fichas RGPD/AEPD). | eipd-tratamientos | — |
| c | Se han establecido los requisitos necesarios para afrontar la privacidad desde las bases del diseño. | sí | ❌ no cubierto | — | — | NDC04 sin integrar (en la biblioteca solo hay fichas RGPD/AEPD). | eipd-tratamientos | — |
| d | Se han configurado las herramientas corporativas contemplando el cumplimiento normativo por defecto. | sí | ❌ no cubierto | — | — | NDC04 sin integrar (en la biblioteca solo hay fichas RGPD/AEPD). | eipd-tratamientos | — |
| e | Se ha realizado un análisis de riesgos para el tratamiento de los derechos a la protección de datos. | sí | ❌ no cubierto | — | — | NDC04 sin integrar (en la biblioteca solo hay fichas RGPD/AEPD). | eipd-tratamientos | — |
| f | Se han implantado las medidas necesarias para eliminar o minimizar los riesgos identificados en la protección de datos. | sí | ❌ no cubierto | — | — | NDC04 sin integrar (en la biblioteca solo hay fichas RGPD/AEPD). | eipd-tratamientos | — |
| g | Se han descrito las funciones o competencias del delegado de protección de datos dentro de las organizaciones. | no | ❌ no cubierto | — | — | NDC04 sin integrar (en la biblioteca solo hay fichas RGPD/AEPD). | eipd-tratamientos | — |

### RA5. Recopila y aplica la normativa vigente de ciberseguridad de ámbito nacional e internacional, actualizando los procedimientos establecidos de acuerdo con las leyes y con la jurisprudencia existente sobre la materia.

Unidades de CETI: NDC05. Contenidos básicos del RD: Normas nacionales e internacionales.; Sistema de Gestión de Seguridad de la Información (estándares internacionales) (ISO 27.001).; Acceso electrónico de los ciudadanos a los Servicios Públicos.; Esquema Nacional de Seguridad (ENS).; Planes de Continuidad de Negocio (estándares internacionales) (ISO 22.301).; Directiva NIS.; Legislación sobre la protección de infraestructuras críticas.; Ley PIC (Protección de infraestructuras críticas).

Evaluación verificable propuesta: Plan de revisión normativa + categorización ENS con la herramienta del material + controles NIST CSF/ISO 27001.

| CE | Criterio | Práctica | Estado | Temas CyberForge | Laboratorios | Qué falta | Laboratorio propuesto | Ejercicios necesarios |
|:--|:--|:--|:--|:--|:--|:--|:--|:--|
| a | Se ha establecido el plan de revisiones de la normativa, jurisprudencia, notificaciones, etc. jurídicas que puedan afectar a la organización. | sí | ❌ no cubierto | — | — | NDC05 sin integrar (ENS solo como ficha). | plan-revision-normativa | — |
| b | Se ha detectado nueva normativa consultando las bases de datos jurídicas siguiendo el plan de revisiones establecido. | sí | ❌ no cubierto | — | — | NDC05 sin integrar (ENS solo como ficha). | plan-revision-normativa | — |
| c | Se ha analizado la nueva normativa para determinar si aplica a la actividad de la organización. | no | ❌ no cubierto | — | — | NDC05 sin integrar (ENS solo como ficha). | plan-revision-normativa | — |
| d | Se ha incluido en el plan de revisiones las modificaciones necesarias, sobre la nueva normativa aplicable a la organización, para un correcto cumplimiento normativo. | no | ❌ no cubierto | — | — | NDC05 sin integrar (ENS solo como ficha). | plan-revision-normativa | — |
| e | Se han determinado e implementado los controles necesarios para garantizar el correcto cumplimiento normativo de las nuevas normativas. incluidas en el plan de revisiones. | sí | ❌ no cubierto | — | — | NDC05 sin integrar (ENS solo como ficha). | plan-revision-normativa | — |

