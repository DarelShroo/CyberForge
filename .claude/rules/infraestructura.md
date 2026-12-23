---
paths:
  - "Dockerfile"
  - "docker-compose*.yml"
  - "deploy/**"
  - "scripts/**"
  - "lab-runner/deploy/**"
  - ".github/**"
---

# Infraestructura

- Desplegar, reiniciar o restaurar necesita autorización expresa cada vez.
- No se toca infraestructura ajena ni se cambia un sistema externo para que una prueba pase.
- Se mantiene el endurecimiento de `docker-compose.yml` (sin capacidades, solo lectura, red interna, límites).
- Todo cambio dice cómo se verifica y cómo se vuelve atrás.
- Las imágenes no se construyen en la VM pública.
- Scripts con `set -euo pipefail`, rutas entre comillas y sin efectos si se repiten. Acciones de CI fijadas por hash.
- Los secretos los crea `scripts/init-env.sh`. No aparecen en órdenes, registros ni imágenes.
