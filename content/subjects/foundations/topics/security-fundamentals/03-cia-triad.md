## La tríada CIA ampliada (CIA+ANT)

Toda medida de seguridad protege al menos una de tres propiedades de la
información, la tríada **CIA** (*Confidentiality, Integrity, Availability*):
confidencialidad, integridad y disponibilidad. El material la amplía con tres
principios complementarios, **A·N·T**: autenticación, no repudio y
trazabilidad. Al conjunto lo llamamos **CIA+ANT**.

<figure class="diagram"><svg viewBox="0 0 640 300" role="img" aria-labelledby="cia-t cia-d"><title id="cia-t">Esquema CIA+ANT</title><desc id="cia-d">Triángulo con confidencialidad, integridad y disponibilidad en los vértices y la información en el centro; debajo, autenticación, no repudio y trazabilidad como base que los sostiene.</desc><polygon class="box-accent" points="320,20 140,200 500,200"/><text x="320" y="128" text-anchor="middle" class="t-title">Información</text><text x="320" y="146" text-anchor="middle" class="t-muted">el activo protegido</text><rect class="box" x="250" y="6" width="140" height="30" rx="4"/><text x="320" y="26" text-anchor="middle" class="t-title">Confidencialidad</text><rect class="box" x="60" y="186" width="160" height="30" rx="4"/><text x="140" y="206" text-anchor="middle" class="t-title">Integridad</text><rect class="box" x="420" y="186" width="160" height="30" rx="4"/><text x="500" y="206" text-anchor="middle" class="t-title">Disponibilidad</text><rect class="box-info" x="40" y="240" width="180" height="44" rx="4"/><text x="130" y="260" text-anchor="middle" class="t-title">Autenticación</text><text x="130" y="276" text-anchor="middle" class="t-muted">¿quién eres?</text><rect class="box-info" x="230" y="240" width="180" height="44" rx="4"/><text x="320" y="260" text-anchor="middle" class="t-title">No repudio</text><text x="320" y="276" text-anchor="middle" class="t-muted">no puedes negarlo</text><rect class="box-info" x="420" y="240" width="180" height="44" rx="4"/><text x="510" y="260" text-anchor="middle" class="t-title">Trazabilidad</text><text x="510" y="276" text-anchor="middle" class="t-muted">quién, qué y cuándo</text></svg><figcaption>CIA protege la información; A·N·T son la base que permite saber quién actúa sobre ella y demostrarlo.</figcaption></figure>

### Confidencialidad

- **Definición**: propiedad por la que la información solo es accesible para
  las personas, procesos o sistemas autorizados.
- **Qué garantiza**: que nadie sin permiso lee los datos, ni almacenados ni
  mientras viajan.
- **Amenazas habituales**: robo de un equipo o de un disco, interceptación de
  comunicaciones, accesos con credenciales robadas, permisos excesivos,
  *infostealers*, fugas por error (un correo al destinatario equivocado,
  un *bucket* de almacenamiento en la nube abierto a Internet).
- **Salvaguardas**: **cifrado** con **AES** (en reposo) y **TLS** (en
  tránsito); **control de acceso y permisos** (cada usuario solo ve lo que
  necesita); clasificación de la información; prevención de fugas (DLP).
- **Ejemplo real**: en la brecha de **Equifax (2017)** los atacantes
  explotaron una vulnerabilidad de Apache Struts sin parchear
  (CVE-2017-5638) y robaron datos personales de unos 147 millones de
  personas. Falló la confidencialidad por una vulnerabilidad conocida y sin
  corregir.
- **Caso práctico**: una clínica envía radiografías por correo sin cifrar a
  un especialista externo. Medida: portal con HTTPS y acceso autenticado, o
  adjuntos cifrados con la clave enviada por otro canal.

### Integridad

- **Definición**: propiedad por la que la información es exacta y completa y
  no se ha modificado sin autorización, ni por error ni de forma maliciosa.
- **Qué garantiza**: que lo que se lee es lo que se escribió, y que cualquier
  alteración se puede detectar.
- **Amenazas habituales**: alteración de ficheros o registros, manipulación de
  datos en tránsito, errores humanos, *malware* que modifica el sistema,
  actualizaciones de software manipuladas.
- **Salvaguardas**:
  - **SHA-256**: se guarda el *hash* del fichero y se recalcula después; si
    no coincide, el fichero ha cambiado.
  - **Firma digital**: además de detectar cambios, demuestra **quién** firmó.
  - **Control de cambios**: toda modificación de sistemas y configuraciones
    se solicita, aprueba y registra.
  - Permisos de solo lectura, copias inmutables y registros protegidos.
- **Ejemplo real**: en el ataque a **SolarWinds (2020)** se modificaron las
  actualizaciones legítimas del software Orion para incluir una puerta
  trasera. Las actualizaciones iban firmadas por el fabricante: la firma
  garantizaba el origen, pero el código ya estaba alterado antes de firmarlo.
  La integridad hay que vigilarla en toda la cadena, no solo al final.
- **Caso práctico**: tras un incidente, comprobar qué ficheros de una
  carpeta han cambiado comparando sus SHA-256 con un manifiesto guardado
  antes (se hace en el laboratorio
  [integridad, permisos y copias](#/laboratorios/integrity-backup)).

```bash
sha256sum contrato.pdf > contrato.sha256   # se guarda el resumen
sha256sum -c contrato.sha256               # más tarde se comprueba
```

```text
contrato.pdf: OK          ← o «FAILED» si ha cambiado
```

### Disponibilidad

- **Definición**: propiedad por la que la información y los servicios están
  accesibles para los usuarios autorizados cuando los necesitan.
- **Qué garantiza**: que el negocio puede seguir funcionando.
- **Amenazas habituales**: **ransomware** (cifra los datos y los deja
  inutilizables), **DDoS** (denegación de servicio distribuida: satura el
  servicio con tráfico), **fallos de hardware** (discos, fuentes de
  alimentación), errores humanos, cortes de suministro y desastres.
- **Salvaguardas**: **copias de seguridad** (recuperar los datos), **alta
  disponibilidad** (equipos redundantes que toman el relevo), **balanceo de
  carga** (repartir las peticiones entre varios servidores), protección
  anti-DDoS, SAI y planes de continuidad.
- **Ejemplo real**: en marzo de **2021** un *ransomware* (Ryuk) dejó sin
  servicio durante días los sistemas del **Servicio Público de Empleo Estatal
  (SEPE)**, con miles de citas y trámites afectados.
- **Caso práctico**: la tienda en línea de una pyme cae cada «Black Friday».
  Medida: balanceo entre dos servidores y una CDN con protección DDoS delante.

### Autenticación

- **Definición**: verificación de que quien accede (persona, servicio o
  equipo) es quien dice ser.
- **Qué garantiza**: que los permisos se conceden a la identidad correcta.
  Es el requisito previo del control de acceso y de la trazabilidad.
- **Amenazas habituales**: robo y adivinación de contraseñas, reutilización
  de credenciales filtradas, *phishing*, suplantación, fatiga de MFA.
- **Salvaguardas**: contraseñas robustas guardadas con una KDF, **MFA**
  (mejor resistente al *phishing*: FIDO2/WebAuthn), certificados, claves SSH.
- **Ejemplo real**: en el incidente de **Uber (2022)** el atacante tenía la
  contraseña de un contratista y lo bombardeó con notificaciones de MFA hasta
  que aceptó una (*MFA fatigue*).
- **Caso práctico**: el panel de administración de una web acepta solo
  usuario y contraseña. Medida: segundo factor con llave FIDO2 para los
  administradores.

### No repudio

- **Definición**: garantía de que el autor de una acción o de un mensaje no
  pueda negar haberlo hecho, y de que el receptor no pueda negar haberlo
  recibido.
- **Qué garantiza**: prueba de autoría con valor ante terceros (un juez, un
  auditor, la otra parte de un contrato).
- **Amenazas habituales**: negar haber enviado una orden de pago o firmado un
  documento; claves privadas compartidas (si dos personas tienen la misma
  clave, la firma ya no prueba quién fue).
- **Salvaguardas**: **firma digital** con certificado personal (por ejemplo
  de la FNMT), sellado de tiempo, registros firmados, notificaciones
  certificadas.
- **Ejemplo real**: la factura electrónica y los trámites con la
  Administración se firman con certificado electrónico precisamente para que
  el firmante no pueda negarlos.
- **Caso práctico**: un proveedor niega haber aceptado un presupuesto enviado
  por correo. Con firma digital del documento, la aceptación es demostrable.

### Trazabilidad

- **Definición**: capacidad de saber quién hizo qué, cuándo y desde dónde,
  y de reconstruir la secuencia de acciones sobre un sistema o un dato.
- **Qué garantiza**: investigar incidentes, exigir responsabilidades y
  cumplir la normativa (el ENS y el RGPD exigen registros).
- **Amenazas habituales**: cuentas compartidas, registros borrados o
  inexistentes, relojes desincronizados (los eventos no se pueden ordenar),
  registros que el propio atacante puede modificar.
- **Salvaguardas**: **registros** (*logs*) protegidos y centralizados
  (SIEM), **cuentas nominales**, sincronización horaria (NTP), retención
  suficiente.
- **Ejemplo real**: en muchos incidentes de *ransomware* el primer paso del
  atacante es borrar los registros de eventos de Windows; por eso se envían
  en tiempo real a un servidor central que el atacante no controla.
- **Caso práctico**: cinco técnicos usan la cuenta «admin». Alguien borra una
  base de datos y no se puede saber quién fue. Medida: cuentas nominales y
  registro centralizado.

### Tabla comparativa

:::referencia CIA+ANT de un vistazo
| Principio | Pregunta que responde | Se rompe cuando… | Salvaguarda típica |
|:--|:--|:--|:--|
| **C**onfidencialidad | ¿Quién puede leerlo? | Lo lee alguien sin permiso | Cifrado (AES, TLS), permisos |
| **I**ntegridad | ¿Es lo que se escribió? | Se modifica sin autorización o por error | SHA-256, firma digital, control de cambios |
| **D**isponibilidad (**A**vailability) | ¿Está cuando hace falta? | No se puede usar | Copias, alta disponibilidad, balanceo, anti-DDoS |
| **A**utenticación | ¿Es quien dice ser? | Alguien se hace pasar por otro | Contraseña + MFA, certificados, claves SSH |
| **N**o repudio | ¿Puede negarlo? | El autor niega su acción y no hay prueba | Firma digital con certificado personal |
| **T**razabilidad | ¿Quién hizo qué y cuándo? | No se puede reconstruir lo ocurrido | Logs centralizados, cuentas nominales, NTP |
:::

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

:::precision Autenticidad y autenticación
El currículo oficial habla de «confidencialidad, **autenticidad**, integridad
y disponibilidad», y este módulo, de **autenticación**. Son dos caras de lo
mismo: la *autenticación* es el **proceso** de verificar una identidad; la
*autenticidad* es la **propiedad** resultante (el dato o el mensaje procede
de quien dice). La firma digital y el HMAC aportan autenticidad a un
mensaje; el inicio de sesión con MFA autentica a una persona.
:::
