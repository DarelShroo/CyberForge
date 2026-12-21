## Introducción

Un programa puede pasar todas sus pruebas y ser inseguro: las pruebas
habituales comprueban que hace lo que debe con datos razonables, no lo que
hace con datos hostiles. **Auditar** el código es buscar ese segundo
comportamiento de forma sistemática, **demostrarlo** con evidencias que otro
pueda reproducir, **clasificarlo** con un vocabulario común (CWE) y
**corregirlo** sin romper lo que funcionaba.

El hilo conductor es el minero de aceleraCOIN del
[taller de prueba de trabajo](#/asignaturas/foundations/temas/proof-of-work):
un script de Python que funciona en el aula pero que nadie ha mirado con ojos
de atacante.

### Qué vas a aprender

1. Dónde encaja la auditoría en el ciclo de vida de desarrollo seguro
   (SSDLC) y qué significa desplazar la seguridad a la izquierda.
2. Qué encuentra y qué no encuentra cada técnica: revisión manual, SAST,
   DAST, IAST y análisis de dependencias.
3. A distinguir un hallazgo reproducible de una sospecha, y a validar lo que
   propone una herramienta o una IA.
4. A clasificar un hallazgo con el CWE de su causa raíz, siguiendo las reglas
   de MITRE.
5. A endurecer una interfaz de línea de órdenes en Python: allowlists,
   normalización, expresiones regulares sin trampas, límites de recursos con
   reloj monotónico y gestión de EOF y Ctrl+C.
6. A escribir pruebas negativas que conviertan cada hallazgo en una prueba
   permanente, y a usar e interpretar Bandit.

### Conocimientos previos

- Pruebas unitarias con `unittest` y mutantes:
  [programación y pruebas](#/asignaturas/secure-deployment/temas/programacion-pruebas).
- Qué son CVE, CWE y CVSS:
  [gestión de vulnerabilidades](#/asignaturas/foundations/temas/vulnerability-management).
- Equipos Red, Blue, Yellow y Purple:
  [roles y marco legal](#/asignaturas/foundations/temas/roles-legal-framework).

### Ruta del tema

| Sección | Nivel | Tiempo orientativo |
|:--|:--|:--|
| Ciclo de vida de desarrollo seguro | Fundamental | 20 min |
| Técnicas de auditoría y validación de hallazgos | Fundamental | 30 min |
| Clasificar con CWE: la autopsia del minero | Fundamental y avanzado | 35 min |
| Validación de entradas en Python | Fundamental y avanzado | 35 min |
| Recursos, tiempo y excepciones | Fundamental | 30 min |
| Pruebas negativas y análisis estático con Bandit | Fundamental y laboratorio | 35 min |

:::laboratorio
El laboratorio [aceleraCOIN: de prototipo a release segura](#/laboratorios/aceleracoin-secure-release)
recorre el tema entero sobre el minero real y continúa con el
[tema de Git seguro y publicación de versiones](#/asignaturas/secure-deployment/temas/git-secure-release).
:::
