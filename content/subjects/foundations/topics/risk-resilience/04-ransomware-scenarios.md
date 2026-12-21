## Escenarios de ransomware y recuperación

:::ampliacion Sobre esta sección
El programa pide estudiar escenarios de *ransomware* y su recuperación. Los
cinco escenarios siguientes son **ficticios y didácticos**: combinan
situaciones habituales en incidentes reales para que puedas aplicar lo
anterior. Para cada uno, intenta responder antes de leer el análisis:
¿qué se recupera, cuánto se pierde (RPO real) y cuánto se tarda (RTO real)?
:::

### Escenario 1 · Copias en una carpeta compartida

Una asesoría de 12 personas copia cada noche el servidor de ficheros en una
carpeta `\\NAS\copias`, accesible con la cuenta de administrador del dominio.
Un empleado abre un adjunto malicioso; el atacante roba esa cuenta y, un
viernes a las 22:00, cifra el servidor **y** la carpeta de copias.

| | |
|:--|:--|
| Qué se recupera | Nada desde las copias: están cifradas |
| RPO real | Todo lo que no exista en otro sitio (correos, portátiles) |
| RTO real | Días o semanas reconstruyendo a mano |
| Qué faltó | La copia **inmutable o desconectada** de la regla 3-2-1-1-0 y credenciales de copia separadas del dominio |

### Escenario 2 · NAS con instantáneas protegidas

Mismo ataque, pero el NAS hace **instantáneas cada hora** con retención de
14 días, y su consola solo admite una cuenta local con MFA desde la VLAN de
administración. El *ransomware* cifra la carpeta compartida, pero no puede
tocar las instantáneas.

| | |
|:--|:--|
| Qué se recupera | La carpeta completa a las 21:00 |
| RPO real | Una hora |
| RTO real | Unas horas, después de limpiar los equipos infectados |
| Ojo | Hay que **erradicar** antes de restaurar: si el equipo infectado sigue conectado, volverá a cifrar lo restaurado |

### Escenario 3 · Doble extorsión

El grupo atacante **copia** 40 GB de expedientes de clientes antes de
cifrar. La empresa restaura desde su copia inmutable en un día, pero recibe
un mensaje: si no paga, publicarán los expedientes.

- Las copias resuelven la **disponibilidad** y la **integridad**, nunca la
  **confidencialidad**: lo que ya ha salido no vuelve.
- Hay datos personales: el RGPD (art. 33) obliga a notificar la brecha a la
  **AEPD** en un máximo de **72 horas** desde que se conoce, y a informar a
  los afectados si el riesgo para ellos es alto.
- Lo que habría reducido el impacto: **cifrado de los datos en reposo**,
  segmentación y vigilancia de salidas de datos anómalas.

### Escenario 4 · Borrado de las copias en la nube

Una empresa guarda sus copias en un almacenamiento de objetos en la nube. El
atacante encuentra en un servidor la clave de acceso de la cuenta de copias
y **borra** los objetos antes de cifrar.

- Con **S3 Object Lock en modo *compliance*** los objetos no se pueden
  borrar ni sobrescribir hasta que vence su retención, ni siquiera con la
  cuenta raíz: el borrado falla y la copia sobrevive.
- En modo **governance**, un usuario con el permiso especial de saltarse la
  retención sí podría borrarlos: si el atacante consigue esa credencial, la
  protección desaparece.
- Lección: la credencial que **escribe** copias no debería poder **borrarlas**
  ni acortar su retención.

### Escenario 5 · El atacante llevaba tres semanas dentro

El análisis forense revela que el acceso inicial se produjo **21 días** antes
del cifrado (tiempo de permanencia o *dwell time*). Las copias se conservan
**14 días**.

<figure class="diagram"><svg viewBox="0 0 640 170" role="img" aria-labelledby="dw-t dw-d"><title id="dw-t">Tiempo de permanencia frente a retención</title><desc id="dw-d">Línea temporal: intrusión el día 0 y cifrado el día 21. Una retención de 14 días solo cubre copias ya comprometidas; una de 30 días incluye copias anteriores a la intrusión.</desc><line class="line" x1="30" y1="60" x2="610" y2="60"/><line class="line-danger" x1="100" y1="44" x2="100" y2="76"/><text x="100" y="34" text-anchor="middle" class="t-danger">día 0 · intrusión</text><line class="line-danger" x1="520" y1="44" x2="520" y2="76"/><text x="520" y="34" text-anchor="middle" class="t-danger">día 21 · cifrado</text><rect class="box-warn" x="324" y="88" width="196" height="26" rx="4"/><text x="422" y="106" text-anchor="middle" class="t-small">retención 14 días: copias ya comprometidas</text><rect class="box-accent" x="30" y="126" width="490" height="26" rx="4"/><text x="275" y="144" text-anchor="middle" class="t-small">retención 30 días: incluye copias limpias anteriores a la intrusión</text></svg><figcaption>Si la retención es más corta que el tiempo de permanencia, todas las copias disponibles contienen ya al atacante.</figcaption></figure>

- Todas las copias disponibles contienen ya la **puerta trasera** del
  atacante: restaurarlas sin más reinstala la intrusión.
- Hace falta una retención **más larga** que el tiempo de permanencia
  esperable (o copias mensuales largas), y **analizar** lo restaurado antes
  de reconectarlo: buscar las cuentas, tareas programadas y servicios que
  dejó el atacante.
- Muchas veces se restauran solo los **datos** (no los sistemas) sobre
  servidores reinstalados desde cero.

### Procedimiento general de recuperación

La respuesta completa a incidentes se estudia en
[ataque y respuesta a incidentes](#/asignaturas/foundations/temas/attack-lifecycle-incident-response).
Aplicada a un *ransomware*, la secuencia es:

1. **Aislar**: desconectar de la red los equipos afectados (sin apagarlos,
   si se quiere conservar la memoria para el análisis).
2. **Valorar el alcance**: qué sistemas y datos están cifrados, si ha habido
   exfiltración y si las copias están intactas.
3. **Notificar**: dirección, aseguradora, INCIBE-CERT y, si hay datos
   personales, la AEPD en 72 horas.
4. **Erradicar**: identificar el acceso inicial y eliminar las cuentas,
   herramientas y persistencias del atacante; cambiar **todas** las
   credenciales privilegiadas.
5. **Restaurar** desde una copia **anterior a la intrusión y verificada**
   (hashes, análisis antimalware), empezando por los servicios críticos.
6. **Reconectar por fases** y vigilar de cerca durante semanas.
7. **Lecciones aprendidas**: qué falló en la prevención, la detección y las
   copias, y qué riesgo residual queda.

:::precision Pagar el rescate
Pagar **no garantiza** recuperar los datos ni que no se publiquen, financia
nuevos ataques y puede repetirse la extorsión. Las autoridades (INCIBE, la
Policía y la Guardia Civil) recomiendan no pagar. Es, además, una decisión de
la dirección con implicaciones legales, nunca del técnico.
:::
