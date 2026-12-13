# Arquitectura de seguridad

```
 Internet ─► proxy TLS ─► api ──(data)──► postgres, redis ◄── worker ─► SMTP
                          │
                          └──(socket Unix)──► lab-runner ──► containerd ──► Kata
                                                  └──► microVM de cada alumno
```

## Zonas

| Zona | Contiene | Confianza | Puede iniciar conexiones hacia |
|:--|:--|:--|:--|
| Pública | Navegador del alumno | Ninguna | `api` |
| Plataforma | `api`, `worker` | Alta | `data`, socket de `lab-runner` |
| Datos | `postgres`, `redis` | Alta | Nada |
| Control | `lab-runner` y su containerd | Máxima (equivale a root) | El agente de cada máquina |
| Laboratorios | Una máquina por alumno | **Hostil**: el alumno es root | Nada |

## De una acción del alumno a una operación privilegiada

Solo hay un camino, «Iniciar laboratorio»:

1. `api` identifica al alumno por su cookie y comprueba CSRF, permiso y límite.
2. El laboratorio debe estar en el catálogo. La clave de la máquina se calcula a
   partir del identificador de la sesión: el navegador no la conoce ni la envía.
3. `lab-runner` comprueba el token, la forma de la clave y que el laboratorio
   exista. Todo lo demás lo decide su código.
4. Crea la red y la microVM, y comprueba desde fuera su aislamiento antes de usarla.

Las órdenes del alumno van por el mismo camino: `lab-runner` solo las entrega al
agente de **su** máquina. `api` trata las respuestas como hostiles: no sigue
redirecciones, limita tamaño y tiempo, y valida lo que guarda.

## Principios

- **El navegador no decide nada.** Identidad, rol, notas y propiedad de los
  recursos salen siempre del servidor.
- **Mínimo privilegio.** Dos roles de PostgreSQL; capacidades por laboratorio; el
  motor de laboratorios, en un solo proceso.
- **Cerrado por defecto.** Toda ruta exige sesión salvo una lista que una prueba
  vigila; un laboratorio nuevo no recibe capacidades de red; sin Kata no hay
  laboratorios.

## Detección

| Qué | Dónde |
|:--|:--|
| Accesos fallidos, bloqueos, CSRF y permisos denegados | `audit_events`: `auth.login`, `auth.lockout`, `auth.csrf`, `access.denied` |
| Límite de peticiones superado (uno por ventana) | `access.throttled`, con el límite y la ruta |
| Inicios de laboratorio | `lab.start`, con la clave de la máquina |
| Cambios de administración | `user.*`, `content.*`, `jobs.*` |
| Limpieza, rechazos y fallos al crear máquinas | `journalctl -u cyberforge-lab-runner` |
| Errores 5xx, latencia y dependencias | Métricas de Prometheus |

`lab-runner` escribe la clave de la máquina, no la persona. Para saber de quién es:

```sql
SELECT at, actor_id, target_id, ip FROM audit_events
WHERE action = 'lab.start' AND metadata->>'machine' = '<clave>';
```

La aplicación puede añadir y leer la auditoría, no cambiarla ni borrarla. Las
órdenes que teclea el alumno no se registran. Conviene avisar ante: «aislamiento
no conforme», más de 3 `access.denied` de una cuenta en una hora, y cualquier
`user.role_change` que no se esperase.
