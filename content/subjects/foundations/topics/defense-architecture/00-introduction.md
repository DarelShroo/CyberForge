## Introducción

En el tema anterior viste **qué** se protege (la información en sus tres
estados) y **con qué principios** (CIA+ANT). Este tema responde a **cómo** se
organiza la protección: qué ideas de diseño guían una arquitectura segura,
qué tipos de medidas existen y dónde se coloca cada una. Termina con el
modelo **Zero Trust** y la diferencia entre autenticar y autorizar.

### Conocimientos previos

- Los principios CIA+ANT y los tres estados de la información
  ([tema 1](#/asignaturas/foundations/temas/security-fundamentals)).
- Idea intuitiva de qué es un servidor, un puerto y una red. Las capas en las
  que trabaja cada defensa (L3/L4 frente a L7) se detallan en el tema
  siguiente, [modelos OSI y TCP/IP](#/asignaturas/foundations/temas/network-models).

### Ruta del tema

1. Pilares de una arquitectura segura: mínimo privilegio (con el ciclo de vida
   de las identidades), defensa en profundidad capa a capa y superficie de
   ataque.
2. Clasificación de medidas: preventivas, detectivas y correctivas; firewall
   L3/L4 frente a WAF L7; IDS frente a IPS y sus arquitecturas de despliegue.
3. Zero Trust, autenticación (AuthN) y autorización (AuthZ).
4. Resumen y errores frecuentes.

:::laboratorio
El laboratorio de la práctica 1,
[dictamen técnico de CIA, arquitectura de defensas y resiliencia](#/laboratorios/security-assessment-report),
pide diseñar una arquitectura por capas para un caso real. Está en el tema
[riesgo y resiliencia](#/asignaturas/foundations/temas/risk-resilience),
porque necesita también el análisis de riesgos.
:::
