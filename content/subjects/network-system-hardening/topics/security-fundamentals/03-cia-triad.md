## La tríada CIA ampliada

Toda medida de seguridad protege al menos una de tres propiedades de la
información, la tríada **CIA** (*Confidentiality, Integrity, Availability*),
que se amplía con tres principios complementarios, **A·N·T**.

### Confidencialidad

**Garantiza** que solo las personas, procesos o sistemas autorizados acceden
a la información.

- **Amenazas**: robo de un equipo o de un disco, interceptación de
  comunicaciones, accesos con credenciales robadas, permisos excesivos,
  fugas por error (un correo al destinatario equivocado).
- **Salvaguardas**: **cifrado** con **AES** (en reposo) y **TLS** (en
  tránsito); **control de acceso y permisos** (cada usuario solo ve lo que
  necesita).

### Integridad

**Garantiza** que la información es exacta y completa y que no se ha
modificado sin autorización (ni por error ni de forma maliciosa).

- **Amenazas**: alteración de ficheros o registros, manipulación de datos en
  tránsito, errores humanos, *malware* que modifica el sistema.
- **Salvaguardas**:
  - **SHA-256**: se guarda el *hash* del fichero y se recalcula después; si
    no coincide, el fichero ha cambiado.
  - **Firma digital**: además de detectar cambios, demuestra **quién** firmó.
  - **Control de cambios**: toda modificación de sistemas y configuraciones
    se solicita, aprueba y registra.

```
$ sha256sum contrato.pdf > contrato.sha256   # se guarda el resumen
$ sha256sum -c contrato.sha256               # más tarde se comprueba
contrato.pdf: OK                             # o «FAILED» si ha cambiado
```

### Disponibilidad

**Garantiza** que la información y los servicios están accesibles para los
usuarios autorizados cuando los necesitan.

- **Amenazas**: **ransomware** (cifra los datos y los deja inutilizables),
  **DDoS** (denegación de servicio distribuida: satura el servicio con
  tráfico), **fallos de hardware** (discos, fuentes de alimentación),
  errores humanos y desastres.
- **Salvaguardas**: **copias de seguridad** (recuperar los datos),
  **alta disponibilidad** (equipos redundantes que toman el relevo) y
  **balanceo de carga** (repartir las peticiones entre varios servidores).

### Principios complementarios A·N·T

| Principio | Garantiza | Amenazas | Medidas |
|:--|:--|:--|:--|
| **Autenticación** | Que quien accede es quien dice ser | Robo y adivinación de contraseñas, suplantación | Contraseñas robustas, **MFA**, certificados, claves SSH |
| **No repudio** | Que el autor de una acción o mensaje no pueda negarla | Negar haber enviado una orden o firmado un documento | **Firma digital** |
| **Trazabilidad** | Que se pueda saber quién hizo qué y cuándo | Cuentas compartidas, registros borrados o inexistentes | **Registros** (*logs*) protegidos, **cuentas nominales** |

### Interdependencia

Los principios se apoyan unos en otros; si falla uno, arrastra a los demás:

- Sin **autenticación** no hay **trazabilidad**: si cinco personas usan la
  cuenta «admin», el registro no dice quién hizo el cambio.
- Sin **trazabilidad** no hay **no repudio**: no se puede demostrar la
  autoría.
- La **confidencialidad** depende de la **autenticación** y del control de
  acceso.
- La **integridad** sostiene la **disponibilidad**: una copia de seguridad
  alterada o corrupta no sirve para recuperar.
- Las medidas pueden **chocar**: cifrarlo todo protege la confidencialidad,
  pero si se pierde la clave se pierde la disponibilidad. Hay que equilibrarlas.

> **Ejemplo.** Un *ransomware* que antes de cifrar roba los datos ataca a la
> vez la **confidencialidad** (los datos salen), la **integridad** (los
> ficheros se modifican) y la **disponibilidad** (no se pueden usar).
