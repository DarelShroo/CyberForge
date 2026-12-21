## Arquitectura segura

Tres ideas sostienen el diseño de cualquier sistema seguro.

### Mínimo privilegio

Cada usuario, proceso o servicio tiene **solo los permisos imprescindibles**
para su función, y solo **durante el tiempo** que los necesita. Si se
compromete, el daño queda limitado a lo poco que podía hacer.

- La gestora de nóminas lee la carpeta de nóminas; el comercial, no.
- El servidor web se ejecuta con un usuario sin privilegios, no como `root`.
- Un técnico externo recibe acceso solo al equipo que repara y solo esa semana.

### Defensa en profundidad

Varias **capas** de protección independientes, de modo que si una falla la
siguiente detiene o detecta el ataque. Ninguna capa es perfecta; la
combinación sí reduce mucho el riesgo. El material distingue cinco capas
técnicas, a las que se suman las personas y la seguridad física:

<figure class="diagram"><svg viewBox="0 0 640 330" role="img" aria-labelledby="dp-t dp-d"><title id="dp-t">Defensa en profundidad</title><desc id="dp-d">Cinco rectángulos concéntricos: seguridad perimetral, de red, del sistema operativo, de aplicaciones y, en el centro, protección de datos.</desc><rect class="box" x="10" y="10" width="620" height="310" rx="10"/><text x="24" y="32" class="t-title">1 · Perímetro</text><text x="24" y="50" class="t-muted">cortafuegos, VPN, anti-DDoS, filtrado de correo</text><rect class="box" x="60" y="62" width="520" height="248" rx="10"/><text x="74" y="84" class="t-title">2 · Red</text><text x="74" y="102" class="t-muted">segmentación (VLAN/DMZ), IDS/IPS, 802.1X, ACL</text><rect class="box" x="110" y="114" width="420" height="186" rx="10"/><text x="124" y="136" class="t-title">3 · Sistema operativo</text><text x="124" y="154" class="t-muted">bastionado, parches, EDR, mínimo privilegio</text><rect class="box" x="160" y="166" width="320" height="124" rx="10"/><text x="174" y="188" class="t-title">4 · Aplicaciones</text><text x="174" y="206" class="t-muted">WAF, validación, MFA, desarrollo seguro</text><rect class="box-accent" x="210" y="218" width="220" height="62" rx="10"/><text x="320" y="244" text-anchor="middle" class="t-title">5 · Datos</text><text x="320" y="262" text-anchor="middle" class="t-muted">cifrado, permisos, copias</text></svg><figcaption>Un atacante que atraviesa el perímetro debe superar todavía la red, el sistema, la aplicación y la protección de los datos.</figcaption></figure>

| Capa | Qué protege | Medidas típicas | Si falla, la siguiente… |
|:--|:--|:--|:--|
| **Seguridad perimetral** | La frontera entre la red propia e Internet | Cortafuegos, VPN para el acceso remoto, filtrado de correo, protección anti-DDoS | …limita hasta dónde llega el intruso dentro de la red |
| **Seguridad de red** | El tráfico interno | Segmentación en VLAN y DMZ, ACL entre segmentos, IDS/IPS, 802.1X | …impide que el equipo comprometido controle los servidores |
| **Seguridad del sistema operativo** | Cada servidor y puesto | Bastionado, parches, EDR/antimalware, cuentas sin privilegios | …evita que el atacante abuse de la aplicación |
| **Seguridad de aplicaciones** | El software que usa los datos | WAF, validación de entradas, autenticación con MFA, desarrollo seguro | …deja los datos inservibles para el atacante o recuperables |
| **Protección de datos** | La información misma | Cifrado en reposo y en tránsito, permisos, copias 3-2-1-1-0 | Es la última barrera |

> **Ejemplo.** Un correo de *phishing* pasa el filtro (perímetro). El
> usuario abre el adjunto, pero el EDR lo detiene (sistema). Si no lo hubiera
> detenido, la segmentación (red) impediría llegar al servidor de nóminas, y
> aun así los datos estarían cifrados y con copia inmutable (datos).

### Superficie de ataque

Es el conjunto de **puntos por los que se puede atacar** un sistema. Cada
elemento es un **vector de ataque** posible:

| Elemento | Ejemplo de exposición | Cómo se reduce |
|:--|:--|:--|
| **Puertos** abiertos | Un servidor con 15 puertos escuchando en todas las interfaces | Cerrar los que no se usan; escuchar solo en la interfaz necesaria (`127.0.0.1` si es local) |
| **Servicios** | Telnet, FTP o un panel de administración instalados «por defecto» | Desinstalar o desactivar lo que no se usa |
| **Cuentas** | Cuentas de antiguos empleados, de prueba o genéricas | Revisión periódica de cuentas; bloquear o eliminar las sobrantes |
| **Exposición de sistemas** | Escritorio remoto o base de datos publicados en Internet | No publicar nada que no tenga que estar en Internet; acceso por VPN |
| Aplicaciones y dependencias | Plugins y librerías que nadie mantiene | Inventario (SBOM) y eliminación de lo que sobra |
| Personas | Todo el personal puede recibir *phishing* | Formación y MFA resistente al *phishing* |

**Reducirla** es la base del bastionado: desinstalar lo que no se usa, cerrar
puertos, eliminar cuentas sobrantes y no publicar en Internet lo que no tiene
que estar allí. En Linux, el primer inventario se hace así:

```bash
sudo ss -tulpn                                   # puertos que escuchan y qué proceso
awk -F: '$7 !~ /(nologin|false)$/ {print $1}' /etc/passwd   # cuentas con shell
systemctl list-unit-files --state=enabled        # servicios que arrancan solos
```

:::laboratorio
`ss -tulpn` y el inventario de cuentas con shell forman parte de la auditoría
inicial del [laboratorio base de Ubuntu Server](#/laboratorios/ubuntu-server-baseline)
(práctica 4).
:::

> Los tres conceptos se refuerzan: menos superficie significa menos puntos
> que defender; el mínimo privilegio limita lo que se consigue en cada punto;
> y la defensa en profundidad pone varias barreras en el camino.

### Gestión de identidades (IAM) y ciclo de vida de los accesos

**IAM** (*Identity and Access Management*) es el conjunto de procesos y
herramientas que deciden **quién es quién** y **a qué puede acceder**. Los
fallos más graves aparecen en los cambios de la vida laboral:

| Momento | Qué se hace |
|:--|:--|
| **Onboarding** (alta) | Se crea una **cuenta nominal** (una persona, una cuenta) con los permisos de su puesto, ni uno más |
| Cambio de puesto | Se **retiran** los permisos del puesto anterior antes de dar los nuevos (si no, se acumulan) |
| **Offboarding** (baja) | El mismo día: se bloquea la cuenta y se **revocan credenciales, *tokens* y accesos remotos** (VPN, claves SSH, sesiones abiertas, aplicaciones en la nube) |

Reglas que lo sostienen:

- **Cuentas nominales** y **prohibición de cuentas genéricas compartidas**
  («recepcion», «oficina», «admin» usadas por varias personas): con ellas se
  pierde la **trazabilidad** (no se sabe quién hizo qué) y no se puede
  revocar el acceso a una sola persona.
- **Segregación de funciones**: una misma persona no controla un proceso
  completo de principio a fin (quien da de alta un proveedor no aprueba sus
  pagos; quien administra los registros no es quien se audita). Así un error
  o un fraude necesita a más de una persona.
- **Revocación** de todo lo que da acceso, no solo la contraseña: un *token*
  de una API o una clave SSH olvidada en `authorized_keys` siguen funcionando
  aunque la cuenta tenga la contraseña bloqueada.

> **Ejemplo.** Un empleado despedido entra por la VPN tres semanas después y
> borra una carpeta de proyectos. Su cuenta del dominio estaba desactivada,
> pero nadie revocó su certificado de VPN. El fallo no es técnico: es un
> **offboarding** incompleto.
