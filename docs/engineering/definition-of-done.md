# Definición de terminado

Una tarea está terminada cuando se cumple cada punto **aplicable** y se puede enseñar
la evidencia. La columna «Quién lo comprueba» distingue lo automático de lo que
depende de que alguien lo haga.

| Punto | Evidencia | Quién lo comprueba |
|:--|:--|:--|
| Cada requisito está satisfecho | Requisito → prueba o demostración | Sesión principal |
| Pruebas escritas antes, vistas en rojo y en verde | Las dos ejecuciones | Sesión principal, con el informe |
| Tipos, lint, formato y unitarias | Resultado del control de cierre | **Automático** (hook `Stop`) y CI |
| Integración, si cambia API, datos o worker | Orden y total | CI; antes, quien implementa |
| Regresiones | Se ejecutaron las pruebas afectadas, no solo las nuevas | **Automático** en unitarias; el resto, a mano |
| Laboratorios, e2e e interfaz, si cambian | Ejecución en Kata | A mano: `scripts/kata/test-vm.sh test` |
| Evaluadores: mutación sin mutantes vivos | Salida del script | A mano |
| Seguridad, si es sensible | Informe de `security-engineer` | Sesión principal |
| Revisión independiente, si el riesgo es medio o alto | Veredicto de `code-reviewer` y qué se hizo con cada hallazgo | Sesión principal |
| Compilación | `npm run build` | CI |
| Sin pruebas desactivadas ni secretos | Diff | **Automático en parte**: el hook pregunta en ficheros de código y no mira los secretos ficticios de `content/` y pruebas. El resto, revisor |
| Documentación al día | Diff, o «no aplica» y por qué | Revisor |
| Sin cambios fuera de alcance | `git diff --stat` | Revisor |

## Si algo no se puede comprobar

No se da por superado. Se dice qué falta, por qué y cómo comprobarlo. «Implementado,
sin validar en Kata» es un estado válido; «terminado» no lo es.
