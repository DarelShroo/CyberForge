## Control de acceso

Desde la roca que tapaba una cueva hasta las cerraduras egipcias, las cajas
fuertes o el usuario y la contraseña, las personas siempre han protegido lo
que tiene valor con algún **control de acceso**. Pueden ser:

- **físicos**: puertas, tornos, cajas fuertes;
- **lógicos**: usuario y contraseña, certificado, clave SSH;
- **mixtos**: una puerta que se abre con un PIN o con una tarjeta RFID.

La clínica de la unidad quiere una **fuente única y fiable de identidades**
(un directorio) asociada a la **gestión de derechos**: los dos pilares de la
gestión de identidades y accesos (IAM).

### Identificación, autenticación y autorización

| Fase | Pregunta | Ejemplo en Linux |
|:--|:--|:--|
| **Identificación** | ¿Quién dices ser? | Escribes el usuario `ana` |
| **Autenticación** | ¿Lo puedes demostrar? | El sistema comprueba la contraseña contra el *hash* de `/etc/shadow`, o la firma con tu clave privada contra `~/.ssh/authorized_keys` |
| **Autorización** | ¿Qué puedes hacer? | Permisos de ficheros, grupos, reglas de `sudo` |

Muchos marcos añaden una cuarta **A**: **trazabilidad** o *accounting*
(registrar qué hizo cada identidad). Juntas forman el modelo **AAA**
(*Authentication, Authorization, Accounting*) que verás con RADIUS en BRS04.

La autorización se organiza con **roles**: segmentar el acceso según la
función evita que alguien del departamento jurídico entre en el área de I+D.
Es el principio de **mínimo privilegio** aplicado a las personas.

### Mecanismos de identificación y autenticación

- **Usuario y contraseña** — lo más extendido, pero ya **insuficiente por sí
  solo**: el *phishing* y las brechas masivas han expuesto miles de millones
  de credenciales. Servicios como *Have I Been Pwned* permiten comprobar si un
  correo o una contraseña aparecen en filtraciones; esas mismas bases de datos
  circulan entre atacantes y alimentan los ataques de **relleno de
  credenciales** (*credential stuffing*).
- **Biometría** — huella, rostro, voz, iris. Cómoda, pero **no infalible**:
  tiene tasas de error y plantea cuestiones legales (son datos de categoría
  especial del RGPD).
- **Tokens, tarjetas y otros dispositivos** — llaves USB, tarjetas con chip y
  certificado (como el DNIe), tarjetas RFID, el propio móvil.

> **Ampliación.** Usar **un único factor** es hoy un riesgo: basta con robar
> la contraseña, sustraer el token o, en ataques avanzados, manipular las
> plantillas biométricas almacenadas.
