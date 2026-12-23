# Correcciones de la auditoría del 2026-12-22

Qué pasó con los hallazgos de [AUDITORIA_INGENIERIA](AUDITORIA_INGENIERIA_2026-12-22.md).

| Id | Resultado |
|:--|:--|
| E-1 | Corregido. Lo retirado con un intento abierto cuenta como no acertado; la interfaz lo explica |
| E-2 | Corregido. Se compara sin redondear |
| S-1 | Corregido con `overrides`: `mysql2` 3.27.0. `npm audit` sin avisos en producción |
| S-2 | Corregido. Rechazos anotados en los intentos 1, 10, 100… por actor y ventana, con `metadata.count` |
| T-1, T-2, T-3 | Cubiertos. Las esperas fijas señaladas esperan ahora a una condición |

## Encontrado y corregido por el camino

- **Un administrador podía dejar la plataforma sin administradores** enviando su propio UUID en mayúsculas: las comparaciones eran de texto. Ya existía. Lo encontró `security-engineer`.
- Dos administradores dándose de baja a la vez: interbloqueo y 500.
- Un administrador ya revocado completaba la petición que tenía en espera.
- `app-movil-gastos`: el servidor del laboratorio respondía antes de confirmar en SQLite, y «compras» suspendía a veces a quien lo hizo bien. Era la prueba «intermitente» conocida.
- Un tema sin preguntas abría intentos vacíos; ahora responde 409.

## Comprobado sobre la versión final

| Qué | Resultado |
|:--|:--|
| Unitarias / integración del backend | 224/224 · 214/214 |
| Unitarias de la interfaz | 5/5 |
| Mutación de evaluadores | 44/44 |
| Playwright completo, en la VM de Kata | 92/92 |
| e2e completo en Kata, antes de la segunda ronda | 241/242: falló «compras», arriba |
| e2e tras corregirlo: ese laboratorio tres veces, cortafuegos y terminal | 22/22 |

La batería e2e completa no se repitió después de la segunda ronda.

## Pendiente

- R14 y R15 en [RESIDUAL_RISKS](../security/RESIDUAL_RISKS.md), y el resto de riesgos, sin aceptar por nadie.
- C-1 (Prettier y lint con tipos en `web/`), y desarrollo local en Node 22 frente a 24 en producción.
- Sin push ni despliegue: el CI y las instancias siguen con la versión anterior.
