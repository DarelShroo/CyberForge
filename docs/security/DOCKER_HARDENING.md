# Endurecimiento de Docker

Docker ejecuta **solo la plataforma**. Los laboratorios usan Kata:
[KATA_SECURITY_MODEL](KATA_SECURITY_MODEL.md).

## Servicios de la plataforma

Todos: sin capacidades, `no-new-privileges`, disco de solo lectura y límites de
memoria, CPU y procesos. `api` y `worker` sin root, sin `npm` ni `yarn`. Solo
`api` publica un puerto, en `127.0.0.1` por defecto. Las imágenes instalan los
parches de Debian al construirse:

```bash
docker compose build --pull --no-cache && docker compose up -d
```

Hazlo al menos una vez al mes: con la caché, los parches no se vuelven a descargar.

## El socket de Docker

No lo tiene ningún contenedor. Si añades alguno que lo pida (un panel, un recolector de
registros), ten en cuenta que equivale a darle root en el equipo.
