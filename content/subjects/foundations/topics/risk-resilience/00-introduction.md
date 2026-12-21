## Introducción

Este tema cierra el bloque 1. Los temas anteriores explican **qué** se
protege (la información en sus tres estados y la tríada CIA) y **cómo** se
organizan las defensas. Aquí se responde a dos preguntas que vienen después:

- **¿Qué conviene proteger primero?** La gestión del riesgo ordena las
  amenazas por probabilidad e impacto para dedicar los recursos, que siempre
  son limitados, a lo que más importa.
- **¿Cómo se vuelve a funcionar si todo falla?** La resiliencia, y en
  especial las copias de seguridad diseñadas para sobrevivir a un
  *ransomware*, garantiza que un incidente grave sea recuperable.

### Qué vas a aprender

1. A formular un riesgo completo (activo, amenaza, vulnerabilidad) y a
   valorarlo con una matriz de probabilidad e impacto.
2. A distinguir el riesgo inherente del residual y las cuatro formas de
   tratarlo.
3. A diseñar una estrategia de copias 3-2-1-1-0 y a fijar el RPO y el RTO.
4. A elegir la tecnología de inmutabilidad adecuada (S3 Object Lock,
   *Hardened Repository*, instantáneas protegidas, `chattr +i`) y conocer
   sus límites.
5. A razonar la recuperación ante varios escenarios de *ransomware*.
6. A redactar un **dictamen técnico** que integre todo el bloque 1.

### Ruta del tema

| Sección | Nivel | Tiempo orientativo |
|:--|:--|:--|
| Gestión del riesgo | Fundamental | 35 min |
| Resiliencia y copias de seguridad | Fundamental | 25 min |
| Resiliencia avanzada frente al *ransomware* | Fundamental y ampliación | 35 min |
| Escenarios de *ransomware* y recuperación | Ampliación | 30 min |
| Práctica: dictamen técnico | Laboratorio | 60 min |

:::laboratorio Práctica 1
El tema termina con el laboratorio
[Dictamen técnico de seguridad](#/laboratorios/security-assessment-report),
en el que inspeccionas un servidor ficticio, valoras sus riesgos y redactas
el dictamen. El laboratorio
[Integridad, permisos y copias](#/laboratorios/integrity-backup) practica
la verificación de restauraciones con SHA-256.
:::
