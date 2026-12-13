# E. Inventario de contenidos (análisis)

Fecha: 2026-12-11. La tabla por unidad (páginas de CETI frente a palabras, secciones,
ejercicios, preguntas y laboratorios de CyberForge) está en `E-contenidos-datos.md`, generada
desde `datos/estado-contenidos.json` (`scripts/auditoria/estado_contenidos.py`). Aquí se
clasifica cada unidad.

## 1. Temas existentes: 19 temas en 14 unidades

| Estado | Unidades / temas | Criterio |
|:--|:--|:--|
| **Completos** (patrón de «unidad terminada», J §1) | BRS07 `monitorizacion-soc`, BRS08 `arranque-ficheros`, BRS09 `configuracion-sistemas`, PPS01 `programacion-pruebas`, PPS02 `nivel-seguridad-aplicaciones` | Todos los apartados del PDF; autoevaluaciones, casos y tarea con `origin`; todas las preguntas del examen; laboratorio validado |
| **Completos en teoría, sin trazabilidad de ejercicios** | BRS01 (`security-fundamentals`, `introduccion-bastionado`, `defense-architecture`), BRS02 (`planes-securizacion`, `risk-resilience`), BRS03 `autenticacion-control-acceso`, BRS04 `credenciales-acceso`, BRS05 `redes-seguras`, BRS06 `seguridad-perimetral`, BRS09 `linux-service-hardening` | Teoría desarrollada y con laboratorio, pero ejercicios y evaluación de redacción propia **sin `origin`** y **sin las preguntas del examen original** (B6) |
| **Primera versión desde la clase del 10-12** (revisar contra CETI) | IC01 `social-engineering-malware`, IC05 `attack-lifecycle-incident-response`, HE01 `roles-legal-framework`, PPS `vulnerability-management` | Cubren solo una parte de su unidad (≈ 1200-1900 palabras frente a 20-26 páginas), sin `origin` ni preguntas de examen; IC01 no trata el plan de concienciación ni la auditoría de cumplimiento; HE01 no trata las fases, herramientas ni vulnerabilidades del RA1 completo |

## 2. Unidades pendientes (22)

| Asignatura | Unidades sin tema | Páginas de contenidos CETI |
|:--|:--|--:|
| PPS | PPS03 XSS y sesiones · PPS04 móviles y CASB · PPS05 despliegue seguro | 40 |
| IC | IC02 auditoría · IC03 investigación · IC04 medidas · IC06 IDS/IPS · IC07 SIEM | 148 |
| HE | HE02 inalámbricas · HE03 intrusión · HE04 post-explotación · HE05 web | 298 (HE01, 62 págs., solo tiene un tema de 1181 palabras) |
| AFI | AFI01-AFI05 | 74 |
| NDC | NDC01-NDC05 | 366 (de ellas ≈ 120 son guías AEPD duplicadas y el NIST CSF) |

## 3. Recursos didácticos necesarios (además del texto)

- **Mapas conceptuales**: 36 PNG de CETI sin transcribir; hay que hacer diagramas propios (B4).
- **Diagramas de red y de arquitectura**: BRS05-06 (DMZ, VLAN), IC06-07 (ubicación de sensores
  IDS y del SIEM), HE03-04 (pivotaje), PPS05 (cadena de CI/CD).
- **Plantillas estructuradas**: EIPD (NDC04), matriz de riesgos de cumplimiento (NDC02-03),
  informe pericial (AFI05), notificación de incidentes con plazos (IC05), plan de concienciación
  (IC01).
- **Artefactos sintéticos para el análisis**: volcado de memoria pequeño (AFI01), copia lógica
  de móvil con SQLite (AFI02), registros de auditoría cloud en JSON (AFI03), firmware squashfs
  (AFI04), capturas `.pcap`/`.cap` (BRS RA5, HE02), APK propio (PPS04). Sustituyen a los
  recursos externos de las tareas (B §4).
- **Normativa actualizada**: los PDF son de 2021-2022. Hay que revisar NIS2 (Directiva
  2022/2555 y su transposición), el ENS (RD 311/2022), DORA, el Reglamento de IA y la versión
  2022 de ISO/IEC 27001/27002. Cada cambio debe indicarse en el tema con fecha.

## 4. Profundidad

Palabras por página de CETI en las unidades completas: BRS07 167, BRS08 156, BRS09 178,
PPS01 117 y PPS02 359 (este último por la tabla de requisitos ASVS). Se recomienda unas 150-200 para las nuevas unidades, salvo en NDC04/NDC05, donde gran parte de las
páginas son guías completas de terceros que se resumen.
