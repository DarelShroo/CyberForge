El minero de **aceleraCOIN** que Laura escribió para el taller funciona,
pero nadie lo ha auditado. Antes de publicarlo como versión estable, tú
(responsable de seguridad) vas a recorrer el ciclo completo de una **puesta
en producción segura**: montar el servidor Git del equipo, auditar el
prototipo con pruebas hostiles, clasificar lo que encuentres con **CWE**,
corregirlo, demostrar la corrección con **pruebas negativas**, sacar los
secretos del código, blindar el repositorio y publicar la release
**`v1.0.0-secure`** firmada.

### Objetivos

- Separar lo que **se reproduce** (evidencia) de lo que solo se sospecha,
  y clasificar cada hallazgo con el CWE de su **causa raíz**.
- Endurecer una interfaz de línea de órdenes en Python: allowlists,
  normalización, límites de recursos con reloj monotónico y gestión de
  EOF y Ctrl+C.
- Comprobar por qué un control local (`pre-commit`) no basta y uno central
  (`pre-receive`) sí.
- Publicar una versión inmutable, firmada y verificable.

### Conocimientos previos

- Teoría: [auditoría de código y pruebas hostiles](#/asignaturas/secure-deployment/temas/secure-code-audit)
  y [Git seguro y publicación de versiones](#/asignaturas/secure-deployment/temas/git-secure-release).
- CVE, CWE y CVSS: [gestión de vulnerabilidades](#/asignaturas/foundations/temas/vulnerability-management).
- El formato de bloque y la prueba de trabajo: [taller aceleraCOIN](#/asignaturas/foundations/temas/proof-of-work).
- Pruebas con `unittest`: [programación y pruebas](#/asignaturas/secure-deployment/temas/programacion-pruebas).

### Entorno

Una máquina Debian aislada, sin Internet, en la que eres `root`. Laura es
una cuenta normal: trabaja como ella con `su - laura` (o
`su - laura -c '…'`). Todo lo que hay en `/root/LEEME.txt`:

| Pieza | Dónde |
|:--|:--|
| Proyecto de Laura (prototipo 0.9, con historial) | `/home/laura/aceleracoin` |
| Clave SSH de Laura | `/home/laura/.ssh/id_ed25519` (.pub) |
| Cuenta del servidor Git | `git` (home `/srv/git`; hoy con contraseña «git» y `bash`) |
| Repositorio central (lo creas tú) | `/srv/git/aceleracoin.git` |
| Pool simulado | `pool-admin estado`, `pool-admin rotar` (solo root) |
| Releases | `/srv/releases/` |
| Tus informes | `/root/informe/` |

Datos de prueba (el bloque 4 de la cadena de demostración):

```bash
D="-b 4 -a 0004a5f290f1615860d909642c4209c13709b7bdaed080f33a822f4aab7e05c0 -t Elena->Ana:2;Bruno->David:1; -n alumno -d ACLC-DEMO-ALUMNO"
python3 minero.py $D -p 000     # nonce 2754
```

:::precision Herramientas del laboratorio
Bandit es la versión de Debian 12 (1.6.2). Tiene dos defectos conocidos que
forman parte de la práctica: la regla **B322** marca `input()` como grave,
pero solo era peligrosa en Python 2 (falso positivo; las versiones actuales la
han retirado), y la regla **B105** no detecta contraseñas asignadas a una
variable con Python 3.11 (falso negativo). La comprobación omite B322; el
token lo buscas tú.
:::

### Especificación de la versión 1.0.0

Tu `minero.py` endurecido debe cumplir este contrato, que es lo que prueban
las comprobaciones (y lo que deben probar tus pruebas negativas):

| Elemento | Comportamiento |
|:--|:--|
| `EntradaInvalida` | Excepción para datos no válidos; hereda de `ValueError` |
| `LimiteAlcanzado` | Excepción cuando se agotan los intentos o el tiempo |
| `minar(bloque, anterior, transacciones, nombre, direccion, prefijo, max_intentos=…, timeout=…)` | Devuelve `(nonce, intentos, cadena, hash)` como el prototipo. Antes de minar valida: bloque = 1 a 9 dígitos ASCII; hash anterior = 64 hexadecimales (mayúsculas admitidas, se normalizan a minúsculas); transacciones, nombre y dirección no vacíos y sin `|` ni caracteres de control (`\r`, `\n`, `\0`…); prefijo = 3 a 5 hexadecimales, normalizado a minúsculas. Lanza `LimiteAlcanzado` al llegar a `max_intentos` o cuando pasan `timeout` segundos, medidos con `time.monotonic()` |
| `main(argv=None)` | Mismas opciones que el prototipo más `--max-intentos` y `--timeout`. **Devuelve** el código de salida: `0` bien, `2` entrada inválida o incompleta (también EOF), `3` límite alcanzado, `130` interrumpido con Ctrl+C. Nunca muestra una traza de Python |
| `--enviar` | Toma el token de la variable de entorno `ACLC_POOL_TOKEN` y escribe el envío en `ACLC_POOL_DIR` (por defecto `/srv/pool/entrada`); sin la variable, código `2` y no envía nada |
| Seguridad | Sin credenciales en el código y sin órdenes de shell (Bandit sin hallazgos medios o altos) |

### Procedimiento

1. **Servidor Git**: repositorio *bare* de la cuenta `git`, acceso por
   clave con `git-shell`, y el proyecto de Laura publicado por SSH.
2. **Autopsia**: reproduce los cinco escenarios hostiles (y lo que diga
   Bandit), y clasifica cada hallazgo con su CWE.
3. **Remediación** del código según la especificación.
4. **Pruebas negativas** que demuestren cada hallazgo dinámico.
5. **Secretos**: revocar, rotar y sacar la credencial del repositorio.
6. **Controles Git**: `pre-commit` en local y `pre-receive` en el servidor.
7. **Release** `v1.0.0-secure`: commit, etiqueta firmada y artefacto.

### Evidencias que entregas

Las comprobaciones leen el estado real de la máquina: el repositorio, los
hooks, los ficheros y la release. La única evidencia escrita es
`/root/informe/hallazgos.txt` (actividad 2). Para una entrega documental
completa, añade en `/root/informe/` la salida de tus pruebas hostiles antes y
después, el informe de Bandit, la salida de los intentos rechazados por el
servidor y la verificación de la firma (`git verify-tag`).

### Criterios de evaluación

Cada actividad se corrige sola y vale lo mismo. La evaluación final repite las
siete comprobaciones sobre el estado final: si un paso posterior rompe uno
anterior (por ejemplo, ficheros del repositorio que pasan a ser de root), se
nota.
