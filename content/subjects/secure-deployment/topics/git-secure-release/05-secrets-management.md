## Gestión de secretos

Un **secreto** es cualquier dato que da acceso o autoridad: claves de API,
*tokens* de acceso, contraseñas de bases de datos, claves privadas (SSH,
TLS, firma), cadenas de conexión con credenciales, certificados de cliente.
La regla es simple: **un secreto no va en el código ni en el repositorio**.

### Por qué el historial es el problema

```bash
git log -S aclc_live_ --oneline          # commits que añaden o quitan ese texto
git log -p --all | grep -n 'aclc_live_'  # todo el historial, todas las ramas
```

Borrar la línea en un commit nuevo no sirve: el valor sigue en el commit
anterior, en **cada clon**, en las copias de seguridad, en las cachés de la
CI y, si el repositorio fue público aunque fuera un minuto, quizá en
servicios que rastrean repositorios en busca de credenciales.

### Dónde va el secreto

| Opción | Ventajas | Riesgos |
|:--|:--|:--|
| **Variable de entorno** (`ACLC_POOL_TOKEN`) | Separada del código; estándar en contenedores y CI | La heredan los procesos hijos; el propio usuario y root la leen en `/proc/<pid>/environ`; puede acabar en registros o volcados |
| **Fichero `.env`** cargado al arrancar | Cómodo en desarrollo | Hay que **ignorarlo** en Git y protegerlo (`chmod 600`) |
| **Gestor de secretos** (Vault, los de AWS/Azure/GCP, secretos de la CI) | Control de acceso, auditoría, rotación, credenciales de vida corta | Una dependencia más que hay que operar |

El patrón habitual en un proyecto:

```text
.gitignore      →  .env            (nunca se versiona)
.env.example    →  ACLC_POOL_TOKEN=     (se versiona: documenta qué hace falta, sin valor)
.env            →  ACLC_POOL_TOKEN=aclc_live_…   (local, chmod 600)
```

```bash
git check-ignore -v .env      # qué regla lo ignora
git rm --cached .env          # si ya se había añadido al índice
```

:::precision .gitignore no saca nada del historial
`.gitignore` solo impide que Git **empiece** a seguir un fichero. Si `.env`
ya estaba confirmado, sigue estándolo (y en el historial) hasta que lo
quites del índice con `git rm --cached`; y su valor, en los commits
antiguos, para siempre.
:::

### Detectar secretos (*secret scanning*)

Los detectores combinan dos técnicas:

- **Patrones** de formatos conocidos: `AKIA` + 16 caracteres (claves de AWS),
  `-----BEGIN … PRIVATE KEY-----`, `ghp_…` (GitHub), o el formato propio
  de cada organización (`aclc_live_` + 32 hexadecimales).
- **Entropía**: cadenas largas que parecen aleatorias.

Se aplican en varios puntos: en el editor, en un `pre-commit`, en el
servidor (`pre-receive`, *push protection* de las plataformas) y sobre todo
el historial de vez en cuando (gitleaks, trufflehog).

| Resultado | Ejemplo | Qué hacer |
|:--|:--|:--|
| **Falso positivo** | Un hash SHA-256 de prueba o un UUID marcados por entropía; `password = os.environ["DB_PASS"]` por un patrón demasiado amplio | Ajustar el patrón o anotar una excepción **justificada** (cada herramienta tiene su lista) |
| **Falso negativo** | Una contraseña corta y legible; un secreto partido en dos cadenas; un formato propio que nadie ha descrito | Formatos propios con prefijo reconocible (como `aclc_live_`), revisión manual, rotación periódica |

### Respuesta a una fuga

1. **Revocar** el secreto en el sistema que lo emitió. Es lo único que lo
   neutraliza; todo lo demás es limpieza.
2. **Emitir** uno nuevo y guardarlo donde corresponde (no en el código).
3. **Investigar** si se usó: registros del proveedor desde la fecha del
   commit que lo introdujo.
4. **Decidir** si se reescribe el historial (`git filter-repo` o BFG). Es
   disruptivo: cambia todos los hashes posteriores, obliga a todos a volver
   a clonar y no borra los clones, *forks* ni cachés que ya existen. Con el
   secreto revocado, a veces es mejor dejarlo y documentarlo.
5. **Prevenir**: detector en el servidor, formato reconocible para los
   tokens propios, revisión de por qué ocurrió.

:::laboratorio
En la actividad 5 del [laboratorio](#/laboratorios/aceleracoin-secure-release)
el token del pool lleva semanas en el historial: lo revocas con
`pool-admin rotar`, guardas el nuevo en `.env` y el código lo lee de
`ACLC_POOL_TOKEN`. El token antiguo sigue en el historial, revocado.
:::
