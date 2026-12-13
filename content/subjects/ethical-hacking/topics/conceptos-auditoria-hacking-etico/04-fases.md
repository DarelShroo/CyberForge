## Fases de una auditoría

| Fase | Qué pasa |
|---|---|
| 1. **Pre-engagement** o toma de requisitos | Las partes acuerdan los aspectos organizativos y procedimentales |
| 2. **Ejecución de las pruebas** | Duración finita; varía según el enfoque |
| 3. **Seguimiento** | Reuniones periódicas si las pruebas se alargan |
| 4. **Reporting** | Informe técnico de vulnerabilidades e informe ejecutivo |
| 5. **Cierre** | Entrega del informe y reunión de presentación de resultados |

### 1. Pre-engagement

**Labores organizativas:** qué se prueba y en qué condiciones.

- **Alcance.** Acota los activos para calcular el tiempo y priorizar los
  críticos. Puede ser:
  - sistemas o aplicaciones concretos (IP o nombre de host);
  - un dominio o un rango de IP;
  - todos los activos de una organización (Red Team).
- **Entorno y enfoque.** Tipo de pruebas, origen (con externas se comunica
  la IP del auditor) y entorno:
  - **producción**: donde presta servicio, lo normal;
  - **preproducción** o integración: réplica no accesible a los usuarios;
  - **desarrollo**: inestable, «no hay foto fija».
- **Usuarios.** Si se necesitan y con qué roles. Varios niveles permiten
  probar autorización y lógica de negocio.
- **Personas de contacto** de las dos partes.

**Labores procedimentales:** cómo se trabaja y se comunica.

- **Permisos y autorizaciones** por escrito. Son imprescindibles en tests
  físicos, en Red Team, con activos críticos o con un ISP restrictivo.
- **Acceso al activo:** público, en una DMZ con acceso habilitado o en la
  red interna mediante VPN.
- **Limitaciones horarias:** por ejemplo, fuera del horario laboral en
  aplicaciones críticas.
- **Limitaciones de funcionalidad:** por ejemplo, en un banco no se
  transfiere con cuentas reales de clientes, sino con cuentas de prueba.
- **Pruebas no permitidas:** típicamente la denegación o degradación de
  servicio.
- **Comunicación de incidencias graves** antes del informe, para que el
  equipo resolutor empiece cuanto antes.
- **Aviso de inicio y fin de pruebas,** a diario y con la IP de origen,
  para que el SOC distinga la prueba de un ataque.

> En el examen: «establecer un canal para las incidencias graves» es
> **procedimental**. Alcance, entorno, usuarios y contactos son
> **organizativos**.

### 2. Ejecución de las pruebas

Cada fase alimenta la siguiente:

1. **Reconocimiento.** Información de los activos: infraestructura,
   servicios activos, versiones de sistema y software.
2. **Escaneo.** Detección de vulnerabilidades en esos servicios.
3. **Explotación.** Se materializan para lograr un acceso o más
   privilegios.
4. **Postexplotación.** Desde el acceso logrado:
   - elevar privilegios;
   - moverse a otros activos internos;
   - dejar un acceso secundario (persistencia).

   Sin una explotación con éxito no hay postexplotación.

### 3. Seguimiento

Si las pruebas duran mucho (por ejemplo, meses):

- se hace una reunión **cada 1 o 2 semanas**;
- se comunican los hallazgos desde la reunión anterior;
- se comentan desviaciones y problemas;
- se decide dónde aumentar el esfuerzo;
- se confirma el itinerario.

En una auditoría de pocos días no hacen falta reuniones de seguimiento:
basta el canal de incidencias graves.

> Comunicar **todas** las vulnerabilidades y cerrar la auditoría **no** es
> seguimiento: eso pertenece al cierre.

### 4. Reporting

El informe es el **entregable real** del trabajo. Va dirigido a dos
públicos:

- **Informe ejecutivo**, para la dirección. Se apoya en él para entender
  riesgos y criticidad (según CVSS). Secciones:
  - metodología;
  - alcance y objeto;
  - consideraciones y limitaciones;
  - criticidad de las vulnerabilidades;
  - resumen de vulnerabilidades;
  - resumen de recomendaciones.
- **Informe técnico**, para el personal técnico. Por vulnerabilidad:
  - título;
  - **vector CVSS** y **valoración CVSS**;
  - riesgo;
  - descripción;
  - detalle para reproducirla;
  - riesgo si se explota;
  - **recomendación** de solución.
- **Presentación de resultados.** Más que un informe, una presentación
  para la reunión de cierre.

### 5. Cierre

Se celebra **después** de entregar el informe, para que el cliente llegue
leído. Participan desarrollo, sistemas, seguridad (CISO) y a veces la alta
dirección. En la reunión:

- se presentan los resultados a alto nivel y se profundiza en lo más
  crítico;
- se **resuelven dudas** y se **dan recomendaciones**. El cliente decide la
  solución, porque conoce su infraestructura;
- se acuerda un posible **seguimiento de la resolución** (retest).
