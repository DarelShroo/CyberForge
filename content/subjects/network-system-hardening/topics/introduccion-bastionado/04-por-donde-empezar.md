## ¿Por dónde empiezo?

### Primero, el análisis de riesgos

Antes de comprar un cortafuegos o cambiar configuraciones hay que saber **qué
se protege, frente a qué y con qué prioridad**. Eso es el análisis de riesgos:
identificar activos, amenazas y vulnerabilidades, y estimar la **probabilidad**
y el **impacto** de cada escenario. Sin él se invierte a ciegas: se puede
comprar tecnología que no reduce los riesgos que importan.

Un cálculo cualitativo sencillo, muy usado en pymes:

```
Riesgo = Probabilidad × Impacto      (escala 1-3 o 1-5)

            Impacto
             1   2   3
Prob.  3 │  3   6   9      ≥ 6  riesgo alto   → tratar ya
       2 │  2   4   6      3-4  riesgo medio  → planificar
       1 │  1   2   3      ≤ 2  riesgo bajo   → aceptar o vigilar
```

Regla de oro: **la ciberseguridad se alinea con el negocio** y lo acompaña;
nunca debe impedir la actividad de la empresa sin una razón proporcionada.
«Si no sé dónde me encuentro, difícilmente voy a poder mejorar».

### Herramienta de autodiagnóstico de INCIBE

Para una primera aproximación, INCIBE ofrece un cuestionario interactivo
gratuito pensado para pymes. Considera tres elementos —**personas, procesos y
tecnologías**— sobre cinco aspectos habituales:

- la **página web** de la empresa;
- el **trabajo en movilidad**;
- los **servidores propios**;
- el **correo electrónico**;
- el **teletrabajo**.

Con las respuestas estima el **apetito de riesgo** de la organización y
devuelve recomendaciones para reducirlo en cada uno de los tres elementos. No
sustituye a un análisis de riesgos formal (MAGERIT, ISO/IEC 27005), pero sirve
para detectar las carencias más evidentes.

### Ejemplo: Venus SA

Clínica de cirugía estética en Ibiza, 10 empleados (CEO, RR. HH., cinco
cirujanos, dos de limpieza y un recepcionista). Dependencia tecnológica baja:
la mayoría de historiales están en papel. Aun así:

- los historiales son **datos de salud** (categoría especial del RGPD), en
  papel o digitales;
- el recepcionista gestiona citas y pagos en un PC, probablemente con correo;
- la web de la clínica recoge solicitudes de cita.

Un análisis inicial priorizaría: control de acceso físico y lógico a los
historiales, copias de seguridad de la agenda, concienciación frente al
*phishing* y bastionado del PC de recepción. Un SIEM o un SOC propio estarían
**sobredimensionados** para esta organización.
