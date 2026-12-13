# Pruebas de seguridad

Todas usan datos y contenedores desechables. `scripts/test-e2e.sh` se niega a
ejecutarse contra la instancia normal.

| Qué | Orden |
|:--|:--|
| Autorización, sesiones, CSRF, inyección, límites, auditoría | `npm run test:integration --prefix backend` |
| Gestor de laboratorios | `docker build -o lab-runner/dist lab-runner` (pasa `vet` y las pruebas) |
| Contención de los laboratorios | `scripts/kata/test-vm.sh test tests/e2e/11-isolation.test.js tests/e2e/12-kata-isolation.test.js` |
| Todo, con los 28 laboratorios resueltos (unas 2 h) | `scripts/kata/test-vm.sh test` |
| Interfaz | `scripts/test-ui.sh`, en un equipo con el motor de pruebas |

Las de extremo a extremo crean y destruyen laboratorios, reinician servicios y quitan
permisos a `/dev/kvm`: solo funcionan en un **equipo desechable**. `test-vm.sh` crea uno.

## Contención de los laboratorios

Qué se prueba, cómo y con qué resultado: [KATA_SECURITY_TESTS](KATA_SECURITY_TESTS.md).

## Resultados del 12 de diciembre de 2026, con Docker

Son los de la versión **anterior** a Kata.

| Suite | Resultado |
|:--|:--|
| Unitarias del backend | 62 de 62 |
| Integración del backend | 93 de 93 |
| Unitarias de la interfaz | 3 de 3 |
| Interfaz (Playwright) | 82 de 82 |
| Extremo a extremo completa | 200 de 201 |

El fallo de la suite completa era CF-06: la imagen se había construido antes de
corregirlo. Con la corrección pasan `05-firewall` y `07-terminal`, los cuatro
laboratorios modificados, y `02-lab`, `11-isolation` y `12-lab-hardening`. La suite
completa no se ha repetido después de ese último cambio.

## Escanear las imágenes

Sin dar al escáner acceso al socket de Docker:

```bash
mkdir -p /tmp/escaneo && docker save cyberforge-api:latest -o /tmp/escaneo/api.tar
docker run --rm -v /tmp/escaneo:/img:ro anchore/grype docker-archive:/img/api.tar --only-fixed
```

Un aviso no es una vulnerabilidad: comprueba si se usa la función afectada.
