# Definición de terminado: seis puertas

Una tarea está terminada cuando supera cada punto **aplicable** y se puede enseñar la
evidencia. La última columna distingue lo automático de lo que depende de que alguien lo haga.
En un cambio de riesgo bajo bastan las puertas 1, 3 y 6.

## 1. Requisitos — antes de escribir código

| Punto | Evidencia | Quién lo comprueba |
|:--|:--|:--|
| Requisitos literales, criterios de aceptación y riesgo | Escritos en la conversación | Sesión principal |
| Módulos afectados y normas aplicables leídas | `ruta:línea` del comportamiento actual | Sesión principal. Las reglas de zona se cargan solas |

## 2. Arquitectura — antes de implementar, si hay decisiones de diseño

| Punto | Evidencia | Quién lo comprueba |
|:--|:--|:--|
| Respeta responsabilidades, contratos y dependencias ([architecture.md](architecture.md)) | Decisión y alternativa descartada | `software-architect` |
| Sin duplicación ni capas sin motivo | Diff | `code-reviewer` |

## 3. Pruebas

| Punto | Evidencia | Quién lo comprueba |
|:--|:--|:--|
| Escritas antes, vistas en rojo y en verde, con negativos y límites | Las dos ejecuciones | Sesión principal, con el informe |
| Tipos, lint, formato y unitarias | Resultado del control de cierre | **Automático** (hook `Stop`) y CI |
| Integración, si cambia API, datos o worker | Orden y total | CI; antes, quien implementa |
| Regresiones | Se ejecutaron las pruebas afectadas, no solo las nuevas | **Automático** en unitarias; el resto, a mano |
| Laboratorios, e2e e interfaz, si cambian | Ejecución en Kata | A mano: `scripts/kata/test-vm.sh test` |
| Evaluadores: mutación sin mutantes vivos | Salida del script | A mano |
| Compilación | `npm run build` | CI |

## 4. Seguridad — si el cambio es sensible

| Punto | Evidencia | Quién lo comprueba |
|:--|:--|:--|
| Riesgos evaluados; acceso y aislamiento intactos ([security.md](security.md)) | Veredicto de `security-engineer` | **Pedido automáticamente** (hook `Stop`) en identidad, permisos, auditoría, laboratorios y exposición |
| Sin secretos ni pruebas desactivadas | Diff | **Automático en parte**: el hook pregunta en ficheros de código y no mira los secretos ficticios de `content/` y pruebas |

## 5. Revisión independiente — si el riesgo es medio o alto

| Punto | Evidencia | Quién lo comprueba |
|:--|:--|:--|
| Veredicto sobre la **última** versión, de quien no la escribió | APROBADO o APROBADO CON CAMBIOS MENORES | **Pedido automáticamente** en ficheros críticos; en el resto, sesión principal |
| Otro modelo que el del autor | Modelo de la invocación | Sesión principal |
| Cada hallazgo, corregido, descartado con motivo o comunicado | Lista | Sesión principal |

Gravedad: **bloqueante** (incumple un requisito, acepta una respuesta incorrecta, pierde datos
o abre una vulnerabilidad) impide cerrar; **importante** se corrige ahora o lo aplaza la
persona; **menor** se corrige o se anota.

## 6. Entrega

| Punto | Evidencia | Quién lo comprueba |
|:--|:--|:--|
| Cada requisito, satisfecho | Requisito → prueba o demostración | Sesión principal |
| La comprobación decisiva, repetida por quien coordina | Orden y resultado | Sesión principal |
| Documentación al día y conocimiento nuevo, en su sitio ([Recordar](ai-workflow.md#recordar)) | Diff, o «no aplica» y por qué | Revisor |
| Sin cambios fuera de alcance | `git diff --stat` | Revisor |
| Lo no comprobado y lo pendiente, dicho | Informe final | Persona |

## Si algo no se puede comprobar

No se da por superado. Se dice qué falta, por qué y cómo comprobarlo. «Implementado,
sin validar en Kata» es un estado válido; «terminado» no lo es.

## Excepciones

Saltarse una puerta lo decide una persona, para un cambio concreto. Se escribe en el informe
final cuál, por qué y qué riesgo queda.
