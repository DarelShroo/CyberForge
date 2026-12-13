# Auditoría integral de CyberForge — fase 1

Fecha: 2026-12-11. Índice de entregables en `K-registro-auditoria.md` §6. Todas las cifras
proceden de los datos de `datos/`, regenerables con `scripts/auditoria/`.

## Informe ejecutivo

**Estado actual**

- La plataforma funciona y está bien probada: 44/44 pruebas unitarias y de contenido, 109/109
  e2e y 75/75 Playwright, todo en la pila aislada.
- Arquitectura sólida: Express + Vue y una máquina de laboratorio aislada por navegador, con
  comprobaciones sobre el estado real.
- El contenido está muy desigual:
  - Bastionado (BRS) tiene sus 9 unidades con tema y 9 laboratorios.
  - Puesta en producción segura (PPS) tiene 2 de 5 unidades.
  - Incidentes (IC) y Hacking ético (HE) solo tienen la primera versión de 2 y 1 unidades,
    procedente de la clase.
  - Análisis forense (AFI) y Normativa (NDC) están vacías.

**Principales carencias**

- 22 de 36 unidades CETI sin tema.
- ≈ 750 de ≈ 882 preguntas de examen originales sin incorporar.
- 31 de 36 tareas sin adaptar.
- 113 conceptos de CETI sin ficha.
- Sin topologías de varias máquinas para HE e IC.

**Cobertura curricular (RD 479/2020, 178 CE)**

| | CE |
|:--|--:|
| Cubiertos | 23 (13 %) |
| Parciales | 31 |
| Solo teóricos | 11 |
| Sin cubrir | 113 |

Por módulo, en CE cubiertos:

| Módulo | Cubiertos |
|:--|--:|
| 5022 BRS | 36 % |
| 5023 PPS | 32 % |
| 5025 HE | 3 % |
| 5021 IC | 0 % (10 parciales) |
| 5024 AFI | 0 % |
| 5026 NDC | 0 % |

**Cobertura educativa**

- 19 temas.
- 215 ejercicios, el 53 % de opción única.
- 300 preguntas de evaluación, de las que 138 son preguntas originales de examen.

**Cobertura práctica**

- 12 laboratorios validados, todos de BRS y PPS.
- Ninguno de IC, HE, AFI o NDC.
- Hay 41 laboratorios diseñados, 8 de ellos de varias máquinas.

**Riesgos técnicos**

1. **Crítico**: la instancia pública no tiene autenticación y todos los visitantes comparten un
   único progreso, que cualquiera puede borrar.
2. Todo el trabajo desde el segundo commit está sin confirmar en git.
3. Los porcentajes de asignatura y global ignoran las unidades sin publicar.
4. Las evaluaciones se pueden superar por repetición.
5. Herramientas del temario ausentes en Debian 12 (Snort, Suricata, ELK, Metasploit) y límite
   de 256 MB por máquina.

**Trabajo pendiente y plan**

13 bloques en `J-plan-director.md`. Orden recomendado:

1. Commit y despliegue de PPS01-02.
2. Perfiles y progreso honesto.
3. Procedencia de conceptos, preguntas originales en lo publicado y banco de preguntas.
4. Unidades nuevas: PPS03-05 → NDC → AFI → IC → HE, con las topologías de varias máquinas
   en paralelo.
5. BRS01-06 con sus preguntas originales.
6. Integración y auditoría final independiente.

## Respuestas a las 15 preguntas

1. **¿Qué contiene realmente CyberForge?** Una SPA Vue 3 con API Express 5.
   - 6 asignaturas y 19 temas publicados (≈ 50 000 palabras).
   - 215 ejercicios de 6 tipos y 300 preguntas de evaluación.
   - 12 laboratorios con terminal real.
   - Biblioteca de 205 conceptos.
   - Progreso persistente.
   - Despliegue con Docker Compose.

   Detalle en `A §1-3` y `E`.
2. **¿Qué funciona y qué no?**
   - Funciona, con pruebas pasadas en la pila aislada: navegación, teoría, ejercicios,
     evaluaciones, los 12 laboratorios, el aislamiento por navegador, la persistencia y la
     biblioteca.
   - No existe: usuarios, progreso por RA/CE ni banco de preguntas.
   - Funciona mal: porcentajes y evaluaciones repetibles (`A §2`, `I`).
3. **¿Qué material contiene CETI?** 358 ficheros, de ellos 222 PDF (4842 páginas). Por cada una
   de las 36 unidades:
   - contenidos;
   - tarea con rúbrica;
   - modelo de examen (≈ 882 preguntas en total);
   - ≈ 119 autoevaluaciones y ≈ 110 casos en total;
   - mapa conceptual;
   - complementarios.

   Detalle en `B`.
4. **¿Qué se ha aprovechado?**
   - Contenidos: 14 unidades, completas en BRS y PPS01-02; primera versión en IC01, IC05 y HE01.
   - Ejercicios: las preguntas de examen, autoevaluaciones, casos y tareas de BRS07-09 y
     PPS01-02.
   - Concepto: el glosario de la clase (`C`, `F §2`).
5. **¿Qué falta por incorporar?**
   - 22 unidades completas.
   - Las preguntas de examen originales de BRS01-06, IC01, IC05 y HE01.
   - 31 tareas.
   - 36 mapas conceptuales.
   - Los complementarios (`C`, `E §2`, `F §3`).
6. **¿Qué exige el currículo oficial?** 6 módulos, 32 RA, 178 CE y 400 h según el RD 479/2020.
   En Canarias son 720 h, con 1 h de tutoría (Resolución de 30-10-2024). El texto completo está
   estructurado en `curriculo-rd479.json`.
7. **¿Qué RA/CE están cubiertos?** 23 CE cubiertos y 31 parciales. Por CE en `D` y en
   `datos/matriz-curricular.csv`.
8. **¿Qué contenidos faltan en cada asignatura?** `E §2` (unidades) y `D` (CE por RA con la
   columna «falta»).
9. **¿Qué ejercicios necesita cada tema?** Las preguntas de examen originales de su unidad
   (`F §3`) más los ejercicios por CE de `ejercicios_necesarios` en
   `datos/matriz-curricular.json`.
10. **¿Qué conceptos hay que incorporar?** Los 113 términos de `G §3` (antes, cambiar la prueba
    de procedencia, `G §1`). LLM solo cuando un tema lo trate.
11. **¿Qué competencias prácticas no se pueden entrenar todavía?** Todas las de IC, HE, AFI y
    NDC, en concreto:
    - detección con IDS/SIEM;
    - investigación y respuesta a incidentes;
    - reconocimiento, explotación y post-explotación;
    - auditoría inalámbrica y web;
    - adquisición y análisis forense (disco, memoria, móvil, cloud, IoT);
    - análisis de riesgos de cumplimiento y EIPD.

    En BRS faltan el enrutamiento, las VLAN y las VPN (RA4) y el análisis de tráfico.
    En PPS faltan XSS y sesiones, móviles y CI/CD (`D`, CE `teorico` y `no-cubierto`).
12. **¿Qué laboratorios existen y cuáles faltan?** 12 existentes y validados (`H`, evidencia en
    `datos/e2e-auditoria.txt`). Faltan 41, con ficha completa en `datos/laboratorios.json`;
    14 son de prioridad alta.
13. **¿Qué problemas tiene el progreso?** Los 10 de `I §2`. Los graves son:
    - progreso compartido y borrable sin autenticación;
    - interferencia entre sesiones;
    - porcentajes que ignoran las unidades sin publicar;
    - evaluaciones repetibles.
14. **¿Qué conservar?**
    - Toda la arquitectura: Express, Vue, el modelo de contenido JSON/Markdown, el
      `lab-manager` con una máquina por sesión y las comprobaciones sobre el estado real.
    - El formato de especificación e2e de laboratorios.
    - La corrección en el servidor.
    - El modelo de progreso basado en acciones (permite recalcular sin perder datos).
    - Las pruebas de accesibilidad y las visuales.
15. **¿Cuál es el orden óptimo?** El de `J §2`:
    - primero la seguridad y la honestidad del progreso;
    - después la mejora barata de lo publicado;
    - luego las unidades por valor curricular y dependencia técnica;
    - por último la verificación integral y la auditoría independiente.
