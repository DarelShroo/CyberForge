**Julián** se ha incorporado al equipo **DevOps** de una empresa de ciberseguridad. Trabajan con entregas continuas: cada cambio aprobado llega a producción el mismo día. Su primer encargo es poner orden en la cadena de entrega del **servicio de nóminas**, que ahora mismo funciona «de palabra»: cualquiera puede escribir en el repositorio, nadie ejecuta las pruebas y los despliegues se hacen a mano.

| Pieza | Dónde |
|:--|:--|
| Repositorio central (rama `main` = producción) | `/srv/git/nomina.git` |
| Equipo | `ana` (integradora), `luis` (desarrollador), `becario` (solo lectura). Actúa como ellos con `su - ana` |
| Integración continua | `ci-ejecutar <commit>` → `/srv/ci/estado/` y `/srv/ci/logs/` |
| Despliegue | el **agente-cd** (root) ejecuta `/srv/ci/desplegar.sh <commit>` por cada fichero de `/srv/ci/cola/` |
| Producción | `/srv/app/releases/<commit>/`, enlace `/srv/app/actual`, servicio en `http://127.0.0.1:8090` |

Así funcionan por dentro GitHub, GitLab o Jenkins: un repositorio con reglas de protección, un *pipeline* que se dispara con cada envío y un agente con permisos para desplegar que los desarrolladores no tienen. Aquí lo construirás con **hooks de Git**.

Las comprobaciones actúan como el equipo: envían ramas y commits como `luis` y `ana`, borran después sus ramas y deshacen sus cambios en `main` con un commit de reversión.
