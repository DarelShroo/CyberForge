# B. Inventario de la documentación CETI

Fecha: 2026-12-11. Origen: `/home/psych/projects/CETI` (solo lectura, no modificado).
El inventario fichero a fichero (formato, páginas, inicio del texto, duplicados) está en
`docs/curso/INVENTARIO.md` y `docs/curso/inventario.json` (generados por
`scripts/curso/inventario.py`). En esta auditoría se han **recalculado los hashes y no ha
cambiado nada**: siguen siendo 358 ficheros de contenido (386 contando los 28 de `.git`), sin
ficheros nuevos ni modificados. Los apartados de cada unidad, con su página, están en
`docs/curso/MAPA-UNIDADES.md`; las actividades por unidad, en
`datos/ceti-actividades.json` (`scripts/auditoria/ceti_actividades.py`).

## 1. Volumen

- **358 ficheros**: pdf 222, png 91 (portadas y mapas conceptuales), md 37 (README por unidad),
  jpg 6, xlsx 1, zip 1. **4842 páginas de PDF**. Todo el texto de los PDF se pudo extraer
  (ningún PDF escaneado sin texto). Los png de mapas conceptuales no se han transcrito.
- 6 módulos y **36 unidades**: BRS 9, PPS 5, HE 5, AFI 5, IC 7, NDC 5.
- 4 duplicados exactos (Electronic Crime Scene Investigation, Volatility CheatSheet, «Uso de
  Metasploit» y la guía de la AEPD de gestión del riesgo y EIPD, que figura dos veces en NDC04).
- `Materiales/`: documentos transversales (glosario INCIBE 2020, guías, chuletas) y copias de
  documentos de unidades.

## 2. Tipos de documento por unidad

Cada unidad tiene, en general: contenidos (PDF de 10-40 págs.), enunciado de tarea con
rúbrica, modelo de examen (varios intentos), README, portada y mapa conceptual; muchas tienen
complementarios. Las autoevaluaciones y los casos prácticos van **dentro** del PDF de
contenidos.

**Exclusión**: los ficheros `garcia_muelas_*_Tarea.pdf` son tareas resueltas por la persona
que hizo la recopilación. Contienen datos personales y su propia solución, así que no se usan
como contenido. Solo se han consultado para ver el formato de entrega. No se reproducen.

## 3. Actividades evaluables por unidad

Recuento automático aproximado: las preguntas de examen se cuentan por intento; las
autoevaluaciones y los casos, por encabezado en el PDF de contenidos.

| Unidad | Preguntas de examen | Autoeval. | Casos | Tarea |
|:--|--:|--:|--:|:--|
| BRS01 | 10 | 1 | 4 | Introducción al bastionado |
| BRS02 | 24 | 0 | 9 | Buenas prácticas en seguridad |
| BRS03 | 20 | 0 | 3 | Ventajas e inconvenientes de los factores de autenticación |
| BRS04 | 20 | 0 | 7 | Administración de credenciales de acceso |
| BRS05 | 20 | 0 | 5 | Diseño de redes seguras |
| BRS06 | 30 | 6 | 8 | Configuración de dispositivos y sistemas I |
| BRS07 | 30 | 3 | 9 | Configuración de dispositivos y sistemas II |
| BRS08 | 29 | 3 | 4 | Configuración de dispositivos para la instalación |
| BRS09 | 30 | 7 | 9 | Configuración de sistemas informáticos |
| PPS01 | 20 | 2 | 1 | Evaluación de software |
| PPS02 | 25 | 1 | 1 | Pruebas de SQL Injection |
| PPS03 | 30 | 2 | 1 | Pruebas de XSS |
| PPS04 | 32 | 2 | 1 | Defensas anti-ingeniería inversa y CASB |
| PPS05 | 22 | 1 | 1 | Usando Docker |
| HE01 | 20 | 11 | 5 | Pautas de seguridad informática |
| HE02 | 27 | 9 | 5 | Analizando la red Wi-Fi |
| HE03 | 30 | 11 | 7 | La primera intrusión |
| HE04 | 30 | 5 | 5 | Una vez dentro |
| HE05 | 19 | 9 | 5 | Hacking de aplicativos web |
| AFI01 | 20 | 1 | 3 | Análisis de memoria RAM |
| AFI02 | 20 | 1 | 1 | Consideraciones entorno móvil |
| AFI03 | 27 | 1 | 1 | Consideraciones cloud |
| AFI04 | 30 | 1 | 1 | Análisis de IoT |
| AFI05 | 28 | 1 | 1 | Análisis de informe forense |
| IC01 | 20 | 5 | 0 | Auditoría interna de prevención |
| IC02 | 25 | 3 | 0 | Clasificación de riesgos y potenciales incidentes |
| IC03 | 13 | 8 | 0 | Investigación de incidentes |
| IC04 | 25 | 6 | 0 | Plan de respuesta ante incidentes |
| IC05 | 25 | 5 | 1 | Documentación y comunicación de un incidente |
| IC06 | 20 | 0 | 1 | Detección multipunto (Snort) |
| IC07 | 25 | 0 | 1 | Monitorización multipunto en SIEM (ELK) |
| NDC01 | 20 | 0 | 2 | Introducción al cumplimiento normativo |
| NDC02 | 26 | 5 | 2 | Sistemas de gestión de compliance |
| NDC03 | 30 | 1 | 2 | Responsabilidad penal |
| NDC04 | 30 | 2 | 2 | Protección de datos |
| NDC05 | 30 | 6 | 2 | Normativa de ciberseguridad nacional e internacional |
| **Total** | **≈ 882** | | | 36 tareas |

## 4. Dependencias externas de las tareas

Comprobado buscando URL y herramientas en el texto de los 36 enunciados. Los recursos externos
no se han descargado: su disponibilidad actual **no está verificada**.

| Unidad | Recurso externo | Consecuencia para CyberForge |
|:--|:--|:--|
| AFI01 | Volcado de memoria en mega.co.nz; Volatility; FLOSS | Hay que generar un volcado propio y pequeño o un artefacto equivalente; Volatility 3 no está en Debian 12 (instalar con pip en la imagen del laboratorio) |
| AFI02 | Imagen iOS 13.4.1 de digitalcorpora.org; iLEAPP | Imagen muy pesada; usar una copia lógica pequeña (bases SQLite de ejemplo propias) |
| AFI04 | Firmware en Google Drive | Sustituir por un firmware de ejemplo construido en el laboratorio (squashfs propio) |
| AFI05 | Informe pericial público (buscandojusticia.es) | Redactar un informe de ejemplo propio para analizar |
| BRS05 | Snort, Snorby, Kali | Snort/Suricata no están en Debian 12; necesita imagen propia y topología de varias máquinas |
| HE02 | Kali, Wireshark, red Wi-Fi real | No se puede emular radio en un contenedor; trabajar con capturas `.cap` y aircrack-ng (sí está en Debian) |
| HE03, HE04 | Kali, Metasploitable, VirtualBox | Requiere topología de varias máquinas por sesión; Metasploit no está en Debian 12 |
| HE05, PPS02, PPS03 | DVWA en Docker | CyberForge ya sustituye DVWA por aplicaciones propias (PPS02: `inyeccion-sql-directorio`) |
| IC02 | PILAR (herramienta del CCN, escritorio) | No integrable; trabajar la metodología MAGERIT con hojas de cálculo o datos estructurados |
| IC03 | Máquina virtual `.ova`, Autopsy | Autopsy (GUI) está en Debian; en el navegador, mejor sleuthkit en terminal |
| IC05 | letsdefend.io (plataforma externa con cuenta) | Sustituir por alertas simuladas en un laboratorio de triaje |
| IC06, IC07 | Snort, ELK, VirtualBox | ELK necesita bastante más de 256 MB; usar una alternativa ligera (registros + jq/grep o un SIEM mínimo) |
| PPS04 | OWASP MASTG, aplicaciones Android | apktool sí está en Debian; jadx no (instalar desde la versión oficial) |
| PPS05 | Docker, Docker Compose, phpMyAdmin | Requiere Docker dentro del laboratorio (docker-in-docker) o análisis estático de Dockerfile y compose |

## 5. Licencias y uso del material

**No se ha podido verificar la licencia de los PDF de contenidos.** El texto extraído no tiene
una página de licencia general. Solo aparecen créditos de imágenes («Ministerio de Educación y
Formación Profesional (Dominio público)», 36 veces), 9 imágenes con «licencia propietaria» y
algún documento complementario «Creative Commons BY-SA». Los complementarios de terceros
(NIST, AEPD, INCIBE, CCN, ENISA, SANS/Volatility) tienen licencias propias. Por prudencia, CyberForge **no copia** los PDF: redacta los temas a partir de ellos,
y las preguntas de examen adaptadas se marcan con `origin`. No se muestra una sección
«Fuentes» en la interfaz (decisión del propietario); la trazabilidad queda en el campo
`sources` de cada `topic.json`, que no se sirve al navegador.

## 6. Incoherencias detectadas en la documentación CETI

- Los RA de PPS01 («Entender cómo funciona…») y el RA2 de BRS01 (Zero Trust) **no coinciden**
  con el texto del RD 479/2020; para la matriz curricular se usa siempre el texto oficial.
- En BRS, los RA4 y RA5 del RD se reparten entre BRS05-BRS07, y en IC tanto IC06 como IC07
  corresponden al RA2. Las equivalencias están en `D-cobertura-curricular.md`.
- La carpeta de Normativa usa el prefijo `NC0x` en las tareas y `NDC0x` en los contenidos.
- NDC04 incluye la misma guía de la AEPD dos veces, y NDC05 incluye el marco NIST CSF completo
  como contenido; sus recuentos de páginas sobrestiman el contenido propio.
