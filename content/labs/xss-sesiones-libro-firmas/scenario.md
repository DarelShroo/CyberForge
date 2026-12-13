**Julián** va a publicar la banca en línea y el equipo de marketing ha añadido un **libro de firmas** donde los clientes dejan comentarios. Antes del lanzamiento le piden que lo revise: lo usa cualquiera, sin iniciar sesión, y lo que se escribe allí lo ven todos los visitantes. Es el escenario clásico de un **XSS almacenado**.

La aplicación escucha en `http://127.0.0.1:8080`:

| Ruta | Qué hace |
|:--|:--|
| `GET /` | El libro de firmas, tal como lo ve cualquier visitante |
| `POST /firmar` | Publica un comentario (`nombre`, `mensaje`) |
| `GET/POST /entrar` | Inicio de sesión (`usuario`, `password`); crea la cookie `sesion` |
| `POST /moderar/borrar` | Borra un comentario (`id`); debería ser solo para moderadores |
| `GET /codigo` | Código de `libro.py` |

Toda la lógica que vas a corregir está en **`/opt/lab/libro/libro.py`**, dividida en bloques, uno por actividad. El servidor lo vuelve a cargar en cada petición: guarda y prueba, sin reiniciar. Si algo deja de responder, `libro-reiniciar`.

En este equipo no hay navegador: usarás `curl` para enviar peticiones y ver respuestas y cabeceras. Las comprobaciones hacen de «navegador»: analizan el HTML que recibiría un visitante y deciden qué código ejecutaría.

```
curl -s -X POST http://127.0.0.1:8080/firmar --data-urlencode "nombre=Ana" --data-urlencode "mensaje=Hola"
curl -s http://127.0.0.1:8080/
```

Las cuentas de prueba están en `/root/LEEME.txt` (`julian` es un cliente; `admin`, el moderador). Cada petición queda en `/var/log/libro/peticiones.log`. Todo ocurre dentro de tu laboratorio: no ataques nunca una aplicación que no sea tuya o para la que no tengas autorización.
