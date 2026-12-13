## Zero Trust

### Del perímetro a «nunca confíes, verifica siempre»

El modelo **clásico o perimetral** divide el mundo en una red interna de
confianza y una red externa hostil, separadas por cortafuegos y VPN. Quien
cruza el perímetro (un empleado con VPN, un proveedor, un atacante que ha
robado una credencial) tiene acceso amplio a la red interna y puede moverse
lateralmente.

Ese modelo dejó de encajar cuando:

- los empleados trabajan desde cualquier lugar (movilidad, teletrabajo
  generalizado tras la pandemia);
- las aplicaciones están repartidas entre el CPD propio y varias nubes
  (infraestructuras **híbridas**);
- hay miles de dispositivos IoT y equipos de terceros conectados.

**Zero Trust** (confianza cero) parte de la idea contraria: **ningún usuario,
dispositivo o red es de confianza por su ubicación**. Cada acceso a cada
recurso se autentica, se autoriza y se cifra, y la confianza se reevalúa de
forma continua.

> **Corrección del material.** El texto del curso dice que Zero Trust «pasaría
> por disponer de una red interna confiable y una red externa no confiable».
> Esa es precisamente la descripción del modelo perimetral que Zero Trust
> **abandona**: en Zero Trust la red interna tampoco es de confianza.

### Principios (NIST SP 800-207)

1. Todos los datos y servicios son **recursos** que hay que proteger.
2. Toda comunicación se protege **con independencia de la ubicación** de la red.
3. El acceso se concede **por sesión** y **recurso a recurso**.
4. La decisión es **dinámica**: identidad, estado del dispositivo, ubicación,
   hora, comportamiento…
5. Se **monitoriza** la integridad y la postura de seguridad de todos los activos.
6. La autenticación y la autorización son **estrictas y continuas**.
7. Se recoge información del estado de la red y de los accesos para **mejorar**
   la política.

### Piezas habituales

| Elemento | Función |
|:--|:--|
| **MFA** (autenticación multifactor) | Evita que una contraseña robada baste para entrar |
| Gestión de identidades (IAM/IdP) | Fuente única de usuarios, grupos y atributos |
| **Motor y punto de decisión de políticas** (PDP) | Decide si se concede cada acceso |
| **Punto de aplicación** (PEP): proxy, pasarela ZTNA | Aplica la decisión delante del recurso |
| Postura del dispositivo (EDR, MDM) | Un equipo sin parches o sin antimalware recibe menos acceso |
| **Microsegmentación** | Controla el flujo entre activos, no solo en el borde |
| **ZTNA** (*Zero Trust Network Access*) | Da acceso a **aplicaciones concretas**, no a la red completa, de forma transparente para el usuario |
| Registro y analítica | Detección de anomalías y amenazas avanzadas, incluidas *zero day* |

Proveedores como Zscaler, Netskope, Cloudflare, Fortinet, Palo Alto o
Microsoft (Entra) ofrecen servicios ZTNA/SASE; la idea es independiente del
fabricante.

### Ventajas e inconvenientes frente al modelo clásico

| Ventajas | Inconvenientes |
|:--|:--|
| Limita el movimiento lateral: comprometer un equipo no da acceso a todo | Requiere inventario completo de usuarios, dispositivos y aplicaciones |
| Protege igual a usuarios en remoto y en la oficina | Migración gradual y costosa; aplicaciones heredadas difíciles de integrar |
| Mínimo privilegio real, acceso por aplicación | Dependencia del proveedor de identidad (si cae, nadie accede) |
| Mejor visibilidad y trazabilidad de cada acceso | Más fricción para el usuario si se diseña mal |
| Reduce el impacto de credenciales robadas (MFA, contexto) | Necesita monitorización y personal formado |

Zero Trust puede verse como la evolución natural del **mínimo privilegio**:
no se trata de comprar un producto, sino de una estrategia que se implanta por
fases (identidades y MFA → inventario de dispositivos → acceso a aplicaciones
→ microsegmentación → monitorización continua).

### Ejemplo: conexión de un proveedor que envía pedidos

En un modelo clásico se le daría una VPN a la red interna. Con Zero Trust:

- usa un **protocolo seguro** (HTTPS/SFTP) y solo hacia la aplicación de pedidos;
- se comprueba que **quien actúa es quien dice ser** (certificado de cliente o MFA);
- se **vigilan sus acciones** (registro y alertas ante volúmenes anómalos);
- la **confianza se renueva**: credenciales con caducidad y revisión periódica
  del acceso.
