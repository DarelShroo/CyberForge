## Tipos de auditoría de hacking ético

Una auditoría se clasifica en **tres bloques**, y se elige **un solo tipo
de cada bloque**. «Test de intrusión externo de caja negra» es correcto.
«Auditoría manual con caja negra y caja blanca» no lo es: mezcla dos tipos
del mismo bloque.

### Por el enfoque

| Tipo | Cómo | Objetivo | Cuándo |
|---|---|---|---|
| **Pruebas automáticas** | Herramientas que, casi sin intervención, deducen vulnerabilidades de la **versión** de cada servicio | Cubrir el **mayor número** de activos en poco tiempo | Primera foto en organizaciones poco maduras; repetida para detectar cambios |
| **Pruebas manuales** | El auditor, con herramientas específicas; puede usar las automáticas como cobertura rápida, pero **confirma a mano** | Vulnerabilidades que exigen estudio y pruebas adaptadas | Aplicaciones y sistemas importantes |
| **Test de intrusión** | Manual, con herramientas y sistemas secundarios; trata de **comprometer** el sistema a través de una vulnerabilidad | Medir el grado **real** de amenaza y su impacto en la compañía | Activos críticos, cuando se quiere saber hasta dónde se llega |
| **Test de intrusión físico** | Entrar en las instalaciones sin aviso; a veces se deja un dispositivo conectado a la red para entrar después en remoto | Medir la contención y detección de accesos no autorizados en sedes | Organizaciones con sedes y CPD propios |
| **Ejercicio de Red Team** | Simula a un ciberdelincuente sin información de partida; solo lo sabe un grupo muy reducido; **no se avisa** a los equipos de seguridad | Medir la capacidad de respuesta ante un ataque real, con objetivos y **líneas rojas** | Organizaciones maduras |

- **Falsos positivos.** Las pruebas automáticas generan muchos: dicen que
  algo es vulnerable por su versión, sin comprobarlo. Un ejemplo es el
  parche aplicado por la distribución sin cambiar la versión (*backport*).
- **Red Team.** No vale todo: las líneas rojas se acuerdan antes.

### Por el origen

| Tipo | Desde | Supuestos |
|---|---|---|
| **Externa** | Internet, «desde fuera»; el auditor indica su IP de origen | Robo de información o espionaje industrial, impacto económico, fraude contra los usuarios |
| **Interna** | La infraestructura del cliente, «desde dentro» | Empleado descontento, equipo de un empleado comprometido, dispositivo no autorizado conectado tras una intrusión física |

### Por la información proporcionada

| Tipo | Qué se entrega |
|---|---|
| **Caja negra** | Ningún conocimiento previo: ni tecnologías, ni lenguajes, ni diagramas. Sí puede incluir **uno o varios usuarios** iniciales, o ninguno |
| **Caja gris** | Información **parcial**, como tecnologías y diagramas de red, pero no el código. A veces se abren excepciones en el cortafuegos para que una defensa ajena al activo no falsee las pruebas |
| **Caja blanca** | Toda la información: diagramas, flujos e incluso el **código fuente**. Se puede consultar a los responsables. Se suele partir de al menos un usuario, o de varios con distintos roles |

> **Error habitual.** «En caja negra nunca hay usuarios» es falso. Lo que
> falta es el conocimiento interno, no necesariamente las credenciales.

### Diseñar un plan con presupuesto limitado

Así se razona el caso de la tarea: 20 activos expuestos en Internet (3
críticos), una primera revisión interna, un máximo de 5 auditorías y una
empresa externa.

1. **Amplitud primero.** Una **auditoría automática externa** sobre los 20
   activos da el mapa y los fallos evidentes por poco coste.
2. **Profundidad donde duele.** Un **test de intrusión externo de caja
   gris** sobre los 3 críticos mide el impacto real con el tiempo bien
   aprovechado.
3. **Puerta de entrada remota.** Una **auditoría manual externa** del
   acceso VPN, si no está entre los críticos.
4. **Dentro.** Una **auditoría interna** de la red, con el supuesto de un
   empleado o equipo comprometido.
5. **Verificación.** Una auditoría que compruebe que las correcciones
   funcionan, o un test de intrusión interno si el presupuesto lo permite.

Cada elección se justifica con su **objetivo** (cobertura, impacto real,
exposición de un acceso, amenaza interna) y sus **activos**.
