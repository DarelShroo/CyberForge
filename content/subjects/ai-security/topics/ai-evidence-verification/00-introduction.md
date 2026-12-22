## Introducción

Un modelo de lenguaje (LLM) escribe informes de auditoría con un tono seguro,
ordenado y profesional. Ese tono no mide si lo que dice es cierto. Puede
afirmar que una máquina tiene tres puertos abiertos cuando tiene cuatro,
recomendar atravesar un cortafuegos de aplicaciones web (WAF) que nadie ha
visto o citar un CVE que no existe. A estos errores se les llama
**alucinaciones**: texto verosímil que no se corresponde con la realidad.

Este tema enseña a **tratar la salida de una IA como una hipótesis** y a
convertirla, solo si hay pruebas, en un hallazgo. El hilo conductor es un caso
real de la práctica con la máquina vulnerable DC-1: un informe generado por la
IA que había que contrastar con `nmap`, `curl` y el resto de la evidencia.

### Qué vas a aprender

1. A clasificar cada afirmación como **confirmada**, **indicio**,
   **no verificada** o **falsa**, y a seguir el flujo afirmación →
   evidencia → contraste → decisión.
2. A reconocer los tipos de alucinación más habituales en una auditoría:
   puertos, CVE, opciones de órdenes y defensas inexistentes.
3. A separar el ruido de una herramienta (Nikto) de los hallazgos reales.
4. A distinguir la rama de un software de su versión exacta, y a verificar un
   CVE de Drupal 7 (CVE-2018-7600) sin explotarlo.
5. A decidir qué datos pueden salir del equipo hacia una API externa y por qué
   un modelo local protege mejor la soberanía de la información.
6. A contrastar un informe de IA con la salida real de las herramientas en el
   laboratorio LAB-IA-12.

### Conocimientos previos

- Qué es un modelo local y qué limita su uso:
  [modelos locales](#/asignaturas/ai-security/temas/llm-local-models).
- Qué es un CVE y cómo se prioriza:
  [gestión de vulnerabilidades](#/asignaturas/foundations/temas/vulnerability-management).
- Manejo básico de `nmap` y `curl` en Kali.

### Ruta del tema

| Sección | Nivel | Tiempo orientativo |
|:--|:--|:--|
| Estados de la evidencia y flujo de verificación | Fundamental | 25 min |
| Alucinaciones y ruido: cómo se reconocen | Fundamental | 30 min |
| Drupal 7 y CVE-2018-7600 | Fundamental y avanzado | 35 min |
| Soberanía y privacidad de los datos | Fundamental | 25 min |
| Laboratorio LAB-IA-12: verificación | Laboratorio | 60 min |

:::laboratorio
El laboratorio [triaje de evidencias con IA](#/laboratorios/ai-evidence-triage)
practica el tema entero en tu equipo: capturas reales de tu DC-1, un resumen de
ShellGPT y la verificación de cada afirmación. La guía LAB-IA-12 de la última
sección detalla el procedimiento.
:::
