## Métodos de extracción

Los métodos se ordenan en una pirámide, de menos a más invasivos, de más a
menos frecuentes y de menos a más técnicos.

| Nivel | Método | Cómo funciona | Pros y contras |
|---|---|---|---|
| 1 | **Manual** | Se mira la pantalla y se fotografía o graba lo que se ve: llamadas, chats | Siempre posible si está desbloqueado. Solo se ve lo visible, se manipula el dispositivo y no recupera borrados. **No** necesita conexión |
| 2 | **Lógica** | Se conecta por cable o de forma inalámbrica y el propio sistema entrega los datos: copia de seguridad (iTunes/Finder, `adb backup`) o protocolos del fabricante | Rápida y con muchas herramientas. Solo da lo que el sistema quiere dar, sin espacio libre ni borrados. **Puede alterar la evidencia**: el emparejamiento crea registros |
| 2+ | **Sistema de ficheros completo** | Un agente o un exploit (por ejemplo *checkm8* en iPhone antiguos) da acceso a todo el sistema de ficheros | Incluye bases de datos del sistema, registros y cadenas de llaves. Depende del modelo y de la versión |
| 3 | **Física: Hex Dump / JTAG** | Volcado binario de la memoria a bajo nivel: por un cargador en el arranque (*hex dump*) o por los puntos de prueba de la placa (**JTAG**, ISP) | Imagen completa con espacio libre. Requiere soporte del modelo y habilidad; con cifrado completo puede servir de poco |
| 4 | **Chip-off** | Se **desuelda físicamente** el chip NAND y se lee con un lector | No pasa por el sistema operativo. Es destructivo e irreversible y no sirve si el contenido está cifrado con claves del SoC |
| 5 | **Micro lectura** | Se observan las puertas de la memoria al **microscopio electrónico** | Solo para casos extremos. Muy pocos laboratorios en el mundo |

Extraer el chip de una tablet es, por tanto, una extracción **física**
(chip-off).

### Qué pasa al conectar un iPhone al ordenador

1. El iPhone pregunta **«¿Confiar en este ordenador?»** y, en versiones
   actuales, pide el **código**.
2. Si se acepta, se crea un **registro de emparejamiento** (*pairing
   record*):
   - en el ordenador, en `Lockdown`;
   - en el móvil.
3. Con él, el ordenador puede hacer copias de seguridad y acceder a los
   servicios del dispositivo.

Esto **modifica el móvil**: queda constancia de un nuevo ordenador de
confianza y se generan registros. Hay que **documentarlo** en el informe.

Una **copia de seguridad cifrada**, con contraseña puesta por el analista,
incluye más datos que una sin cifrar: el llavero, datos de salud y wifi. Es
la extracción lógica recomendada en iOS.

### Sin código de desbloqueo

Si no se tiene el código pero sí el **Apple ID y su contraseña** (o la cuenta
de Google), puede hacerse una **extracción en la nube**. Se descarga de
iCloud lo sincronizado:
- copias de iCloud;
- fotos;
- contactos;
- calendarios;
- notas;
- mensajes, si están en iCloud.

Condiciones:
- Hace falta superar el **doble factor**, normalmente con un dispositivo de
  confianza o el número asociado.
- Hace falta autorización legal.
- Es otra fuente distinta del móvil: no recupera lo que nunca se sincronizó.

**Otras vías:**
- las **claves de emparejamiento** de un ordenador del sospechoso que ya
  tenía confianza con el móvil;
- herramientas comerciales de desbloqueo (Cellebrite Premium, GrayKey), con
  soporte limitado y cambiante según el modelo y la versión;
- solicitudes al operador: registros de tráfico y ubicación de antenas, con
  orden judicial.

> **El iPhone de San Bernardino (2016).** El FBI no podía acceder al iPhone 5c
> de uno de los autores del atentado y Apple se negó a crear una versión de
> iOS que lo desbloqueara. El FBI acabó accediendo con la ayuda de una
> empresa externa. Durante años se atribuyó el desbloqueo a Cellebrite, como
> hace el material; en 2021 la prensa estadounidense publicó que fue
> **Azimuth Security**. El caso muestra que el acceso a un móvil bloqueado
> depende de vulnerabilidades concretas, no de una herramienta universal.
