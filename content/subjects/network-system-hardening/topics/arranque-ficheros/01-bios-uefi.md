## Precauciones previas y control de la BIOS/UEFI

El CISO de ACME quiere saber si los equipos que guardan información sensible
son seguros desde **antes** de que arranque el sistema operativo: firmware,
orden de arranque, puertos y periféricos.

**Caso de la oficina de Mario.** Contraseñas robustas en el dominio y USB
deshabilitados… y aun así aparecen en Internet documentos confidenciales de
su equipo. No hay malware. La causa: la **BIOS no tenía contraseña**. Un
compañero entró en ella, **habilitó los USB** y **cambió el orden de
arranque** para iniciar desde un USB, con lo que leyó el disco, que **no
estaba cifrado**. Tres fallos encadenados: BIOS abierta, arranque externo
permitido y datos en claro.

### Qué exige la normativa (CCN-STIC, ENS, NIST)

Configuración segura de la BIOS/UEFI con estos criterios:

| Criterio | En la práctica |
|:--|:--|
| Mínima funcionalidad | Deshabilitar lo que no se usa (puertos, controladoras, arranque en red) |
| Acceso por contraseña | Contraseña de administrador (*setup*) y, si procede, de arranque |
| Arranque seguro | *Secure Boot* activado |
| Actualización del *firmware* | Dentro del plan de parches |
| Integridad del *firmware* | Verificar firma/hash de las actualizaciones; protección contra escritura |
| Revisión del arranque | Orden de arranque bloqueado; vigilar cambios |
| Revisión de los dispositivos conectados | Puertos habilitados solo si hay justificación |

Elementos del equipo a revisar: el **control de configuración** de BIOS/UEFI,
el **orden de arranque**, los **puertos de conexión** (Bluetooth, wifi, NFC…)
y los **dispositivos de almacenamiento** (USB, CD-ROM, tarjetas…). Las
opciones concretas dependen del **fabricante** (sus manuales y, cada vez
más, apartados específicos de seguridad; algunos, como Lenovo, ofrecen
**simuladores de BIOS** en la web).

### La cadena de suministro

Se han detectado equipos que **venían infectados de fábrica**. Por eso han
crecido los riesgos de la **cadena de suministro** y la necesidad de
confianza entre cliente y proveedor:

- En redes clasificadas, los productos deben estar en el **catálogo de
  productos acreditados**: el CCN lo publica en la guía **CCN-STIC 105**
  (catálogo CPSTIC).
- La certificación española de productos sigue la metodología **LINCE**.
- El **ENS** (RD 311/2022) exige usar productos de seguridad certificados
  según la categoría del sistema.
- Objetivo: productos **seguros desde el diseño** y control de **todo su
  ciclo de vida**.

### BIOS y UEFI

- La **BIOS** (*Basic Input/Output System*) es el primer software que se
  ejecuta. **Comprueba e inicia el hardware** y **arranca el sistema
  operativo**. Infectarla da al atacante **persistencia** y lo hace muy
  difícil de detectar (*bootkits* de *firmware*). Por eso es software
  **crítico** y entra en el **plan de actualizaciones**.
- La desarrolla el **fabricante del equipo** (OEM), que debe proporcionar el
  original y sus actualizaciones. También hay *firmware* en tarjetas
  gráficas, de red, controladoras…
- **UEFI** (*Unified Extensible Firmware Interface*) es su sucesora: más
  funciones (arranque seguro, discos GPT, red y **actualización remota**),
  que también son **más superficie de ataque**. Es más segura **si se
  configura**; con los valores por defecto, no tanto.
- La configuración se guarda en memoria alimentada por una **pila** (CMOS,
  NVRAM). Quitarla o usar el *jumper* de borrado devuelve los **valores de
  fábrica** y elimina la contraseña. Requiere **acceso físico**, de ahí las
  **pegatinas antimanipulación** (*anti-tamper*). Si se detecta
  manipulación, se activa el procedimiento de **cambio de la contraseña**.

### Medidas de control

- **Contraseña** de administración de la BIOS/UEFI. Como no hay usuarios, la
  contraseña se **custodia** y se cambia según los procedimientos de la
  organización. Cualquier cambio de configuración sigue un **procedimiento
  operativo**.
- Sin control de acceso, cualquiera puede cambiar: la **secuencia de
  arranque**, los **puertos y dispositivos** (Bluetooth, wifi, NFC) y la
  **contraseña de arranque**.
- **Actualizaciones:**
  - protegidas por contraseña;
  - sin actualización remota, o solo desde dispositivos controlados, con las
    conexiones vigiladas por el cortafuegos y **solo desde la red interna**;
  - descarga **solo desde la web oficial del fabricante**, comprobando la
    **integridad**.

  La firma digital de la imagen garantiza la **autenticidad** (que viene del
  fabricante) y la integridad. **No** garantiza que no tenga
  vulnerabilidades.
- **Mitigar la infección del firmware:**
  - BIOS **sin permisos de escritura** (protección de la flash);
  - **verificar su integridad en cada arranque** (*Boot Guard*,
    *measured boot* con TPM).
- **El proveedor:** debe tener un plan de **actualizaciones y gestión de
  vulnerabilidades** y desarrollo seguro (*security by design*). Un
  fabricante que no publica actualizaciones de seguridad de su UEFI **no**
  ofrece un *firmware* seguro.
- **Firmware abierto:** proyectos como **coreboot** y **libreboot** dan
  control del código, a cambio de mantenerlo con personal propio o con la
  comunidad.

Guías de referencia: **NIST SP 800-147** (protección de la BIOS), **SP
800-147B** (BIOS de servidores) y **SP 800-193** (resiliencia del
*firmware*: proteger, detectar y recuperar).

```
# Linux: modo de arranque, Secure Boot y versión del firmware
[ -d /sys/firmware/efi ] && echo UEFI || echo BIOS heredada
mokutil --sb-state                  # SecureBoot enabled/disabled
dmidecode -s bios-version; dmidecode -s bios-release-date
fwupdmgr get-updates                # actualizaciones (LVFS) firmadas
```

### Errores frecuentes

- Creer que la contraseña del dominio protege el equipo: con acceso a la
  BIOS se arranca otro sistema y se lee el disco.
- Habilitar por defecto la actualización remota de la UEFI.
- Descargar el *firmware* de webs de terceros «que lo tienen todo».
- Pensar que un hash correcto significa «sin vulnerabilidades».

> **Resumen.** BIOS/UEFI con contraseña custodiada, mínima funcionalidad,
> arranque seguro, *firmware* actualizado desde el fabricante y verificado,
> protección física (*anti-tamper*) y productos de proveedores fiables o
> acreditados (CCN-STIC 105).
