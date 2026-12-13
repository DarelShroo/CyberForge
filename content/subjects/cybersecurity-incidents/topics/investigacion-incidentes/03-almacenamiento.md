## Almacenamiento, custodia y herramientas

### Dos claves del almacenamiento

1. **Cadena de custodia.** Su origen es legal: controles sólidos para que la
   prueba no se deteriore, se modifique ni se pierda. Cubre ubicaciones,
   personas, condiciones de conservación, embalaje, contaminación o
   sustracción. Un fallo puede llevar a **impugnar** la prueba; respetarla le
   da valor legal.
2. **El almacén lógico y físico.** Además de la seguridad física
   (dependencias, temperatura, vigilancia, incendios), importa:
   - **no almacenar el malware**, sino solo sus consecuencias. Se trabaja
     sobre una copia, se identifica la firma del malware, se extrae y se
     respaldan los datos pasivos. La muestra, si se conserva, va en
     **cuarentena**: aislada, sin permiso de ejecución y a menudo
     comprimida con contraseña;
   - **acceso solo para personas autorizadas** y capacitadas. Muchas
     evidencias se pierden por acciones bienintencionadas pero torpes de
     gente de la propia organización: el **«fuego amigo»**.

### La documentación de la custodia

- **Dónde, cuándo y quién** descubrió y recogió la evidencia.
- Dónde, cuándo y quién la **manejó**.
- **Quién la custodió**, durante cuánto tiempo y cómo la almacenó.
- Cada **cambio de custodia**: cuándo, cómo y con qué albarán o número de
  seguimiento.
- Y siempre el **hash** al recogerla y en cada traspaso.

### Dónde guardarla

En dispositivos de seguridad probada, que **detecten accesos no
autorizados** y con **cifrado fuerte**. Por ejemplo, un disco cifrado con
LUKS o VeraCrypt, o un NAS con cifrado de volumen y de carpetas.

Un NAS **no viene cifrado por defecto**: hay que configurar el cifrado,
como hace el ejercicio resuelto de la unidad con varios niveles.

### El kit de herramientas

- Herramientas **ajenas al sistema**: las del sistema pueden estar
  comprometidas.
- Que **alteren lo mínimo**: de línea de órdenes, sin interfaz gráfica y
  con poco consumo de memoria.
- En un **medio de solo lectura**: CD o USB protegido.
- Preparadas para cada sistema operativo.
- Contenido mínimo:
  - programas para **listar y examinar procesos**;
  - programas para **examinar el estado del sistema**: red, usuarios,
    módulos;
  - programas para hacer **copias bit a bit** (dd, dc3dd, FTK Imager,
    Guymager).

### «Si te mido, te interfiero»

El material lo compara con el principio de incertidumbre de Heisenberg:
**toda medida causa una interferencia**. Ejecutar cualquier programa en un
equipo comprometido cambia su estado: memoria, fechas, procesos. No se puede
evitar del todo; por eso se minimiza, se documenta y se recoge primero lo
que más cambia.

No hay una legislación común entre países sobre cómo debe hacerse un
forense que acabe en un juicio, pero seguir una metodología reconocida
(RFC 3227, ISO/IEC 27037) da rigor al proceso.
