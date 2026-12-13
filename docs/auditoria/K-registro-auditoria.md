# K. Registro de auditoría (fase 1)

Documento vivo. Si la auditoría se interrumpe, se retoma desde «Punto de reanudación».

## Estado

**Fase 1 terminada el 2026-12-11.** No se ha implementado contenido masivo ni se ha cambiado la
aplicación durante la auditoría. PPS01 y PPS02 se terminaron justo antes de empezarla; ver
`docs/curso/REGISTRO.md`.

## 1. Qué se ha examinado

| Ámbito | Alcance | Cómo |
|:--|:--|:--|
| Repositorio | `server/` (rutas, servicios, `labmgr.js`), `web/src` (vistas y componentes de tema), `lab-env/`, `docker-compose.yml`, scripts de pruebas y despliegue, `content/` completo | Lectura de código; datos extraídos con `scripts/auditoria/estado_contenidos.py` |
| CETI | 358 ficheros, 36 unidades de 6 módulos; los 222 PDF tienen texto extraído y cacheado (`.cache/curso/text`). Inventario fichero a fichero en `docs/curso/INVENTARIO.md`, con hashes recalculados en esta auditoría (sin cambios) | `scripts/curso/*.py` (fases anteriores) y `scripts/auditoria/ceti_actividades.py` (exámenes, autoevaluaciones, casos y tareas de las 36 unidades) |
| Currículo oficial | RD 479/2020, anexo I, texto consolidado del BOE (6 módulos, 32 RA, 178 CE, contenidos básicos y orientaciones); RD 497/2024 (no cambia el anexo I); Canarias: BOC 171/2021 y Resolución de 30-10-2024 (BOC 226/2024, anexo VII, horas por módulo); página del Gobierno de Canarias y de TodoFP | Descarga y lectura de los textos oficiales; `docs/auditoria/curriculo-rd479.json` |
| Cobertura | Los 178 CE, uno a uno | Juicio por CE en `scripts/auditoria/matriz_curricular.py`, que valida que los temas y laboratorios citados existen |
| Exámenes CETI frente a temas | ≈ 917 preguntas detectadas (≈ 882 en los intentos) | `scripts/auditoria/cobertura_examenes.py` (coincidencia aproximada) y recuento por `origin` |
| Conceptos | 205 fichas existentes; 887 candidatos brutos; lista depurada de 144; glosario INCIBE (290) | `conceptos_candidatos.py`, `conceptos_propuestos.py` |
| Laboratorios | Los 12 existentes (especificación, actividades, CE) y 41 propuestos | `scripts/auditoria/laboratorios.py`; disponibilidad de paquetes con `apt-cache policy` en un contenedor Debian 12 desechable |
| Progreso | `progress.js`, `summary.js`, rutas y componentes | Lectura de código y pruebas |

## 2. Qué se ha verificado (con ejecución)

| Verificación | Resultado | Evidencia |
|:--|:--|:--|
| `npm test` | 44/44 | ejecutado al inicio de la auditoría y tras PPS02 |
| `scripts/test-e2e.sh` completo (pila aislada `cyberforge-e2e`, puerto 18080) | **109/109, código de salida 0**, 16 min: progreso, laboratorio base, persistencia, cortafuegos, conceptos, terminal, los 11 laboratorios con especificación (estado inicial, errores típicos, solución por API y tecleada, reinicio) y aislamiento por navegador | `datos/e2e-auditoria.txt` |
| Laboratorios PPS01/PPS02 (especificación completa) | 5/5 cada uno | `CYBERFORGE_LABS=<id> scripts/test-e2e.sh tests/e2e/10-labs.test.js` |
| Playwright (`scripts/test-ui.sh`, pila aislada) | **75/75**, código de salida 0, con PPS01/PPS02 incluidos | ejecución del 2026-12-11 |
| Hashes de CETI | sin cambios | `scripts/curso/inventario.py` |
| Paquetes de Debian 12 | ver `H-laboratorios.md` y `A §4 R8` | `apt-cache policy` |

**No verificado**: el estado actual del homelab (no se ha tocado), los recursos externos de las
tareas (B §4), la licencia de los PDF de CETI (B §5), la exactitud de las respuestas de examen
deducidas y el comportamiento con carga real.

## 3. Decisiones

1. El texto oficial del RD 479/2020 manda sobre los RA de CETI cuando no coinciden (PPS01,
   BRS01 RA2).
2. Estados por CE: cubierto, parcial, teórico (exige práctica y solo hay teoría) y no cubierto.
   «Cubierto» exige práctica verificable si el CE la pide.
3. Un laboratorio solo es `validated` si su especificación e2e pasa; los propuestos son
   `proposed`. No hay estados intermedios inventados.
4. Los ficheros `garcia_muelas_*` quedan excluidos como contenido (datos personales y
   soluciones de un tercero).
5. Los laboratorios de aplicaciones web (PPS03) se diseñan de forma defensiva: el alumno
   corrige y la verificación ataca, sin cargas para robar sesiones.
6. No se usa ELK, Metasploit ni Snort en los laboratorios mientras no haya una imagen viable;
   las alternativas se documentan en `laboratorios.json`.
7. Los documentos generados (`C`, `D`, `E-datos`, `F-datos`, `H`) no se editan a mano: se
   regeneran con `python3 -B scripts/auditoria/generar_informes.py`.

## 4. Dudas y bloqueos

- **Topologías de varias máquinas**: `lab-manager` solo crea un contenedor por sesión. Bloquea
  7 laboratorios propuestos (HE, IC06-07, BRS RA4). Es la mayor pieza técnica pendiente (J,
  B9a).
- **Herramientas ausentes en Debian 12** (Suricata, Snort, Zeek, ELK, Metasploit, Volatility 3,
  jadx, Trivy, Semgrep): hay que construir imágenes propias o instalarlas con pip o desde la
  versión oficial. Su viabilidad con 256 MB está por comprobar.
- **Recursos externos** de AFI01, AFI02, AFI04, IC05 y HE02-05: se sustituirán por artefactos
  sintéticos propios.
- **Autenticación**: decisión de diseño pendiente para el propietario (cuentas locales o
  identidad del proxy del homelab). El plan propone ambas opciones; no se ha implementado nada.
- **Biblioteca de conceptos**: la prueba de procedencia impide añadir conceptos que no procedan
  de la clase del 10-12; hay que cambiarla (J, B5a).
- **Solucionarios**: no hay respuestas oficiales en el texto de los modelos de examen.

## 5. Tareas siguientes

Ver `J-plan-director.md` §2. Resumen:

1. Confirmar en git el trabajo actual. Desplegar PPS01-02 tras pasar e2e y Playwright.
2. B1 y B11: perfiles y progreso honesto.
3. B5a, B6 en lo publicado y B10.
4. Unidades: PPS03-05 → NDC → AFI → IC → HE, con B9a en paralelo.
5. BRS01-06: preguntas originales.
6. B12 y B13.

## 6. Ficheros de la auditoría

| Fichero | Contenido |
|:--|:--|
| `README.md` | Índice e informe ejecutivo (respuestas a las 15 preguntas) |
| `A-informe-auditoria.md` | Arquitectura, funcionalidades, verificación, riesgos |
| `B-inventario-ceti.md` | Inventario CETI, actividades por unidad, dependencias externas, licencias |
| `C-trazabilidad-ceti.md` | Unidad CETI → temas, laboratorios, examen localizado (generado) |
| `D-cobertura-curricular.md` | 178 CE con estado, temas, laboratorios y qué falta (generado) |
| `E-contenidos.md` + `E-contenidos-datos.md` | Temas existentes, incompletos, pendientes y recursos |
| `F-ejercicios.md` + `F-ejercicios-datos.md` | Ejercicios originales, incorporados, pendientes y tipos |
| `G-conceptos.md` | Biblioteca de conceptos y fichas que faltan |
| `H-laboratorios.md` | 12 laboratorios existentes y 41 propuestos (generado) |
| `I-progreso.md` | Sistema de progreso: problemas y correcciones |
| `J-plan-director.md` | Plan de ejecución en 13 bloques |
| `K-registro-auditoria.md` | Este registro |
| `curriculo-rd479.json` | Anexo I del RD 479/2020 estructurado |
| `datos/*.json`, `datos/matriz-curricular.csv` | Datos para el siguiente agente |
| `scripts/auditoria/*.py` | Generadores (se pueden volver a ejecutar; solo leen) |

## Punto de reanudación

Auditoría cerrada. Lo siguiente es la fase de desarrollo, empezando por la fase 0 del plan
director. Si se repite la auditoría: ejecutar los scripts de `scripts/auditoria/` en este orden:

1. `estado_contenidos`;
2. `ceti_actividades`;
3. `cobertura_examenes`;
4. `conceptos_candidatos`;
5. `conceptos_propuestos`;
6. `matriz_curricular`;
7. `laboratorios`;
8. `generar_informes`.
