## Bastionado o *hardening*

**Bastionar** un sistema o una red es el proceso de **reducir o mitigar sus
vulnerabilidades** mediante políticas, medidas técnicas y cualquier otro
mecanismo que lo consiga. El término se aplica también a las personas:
«bastionar» a los usuarios es capacitarlos para reconocer amenazas y notificar
incidentes.

### Amenaza, vulnerabilidad, riesgo

| Concepto | Definición | Ejemplo con escritorio remoto (RDP) |
|:--|:--|:--|
| **Activo** | Lo que tiene valor y hay que proteger | El servidor de ficheros |
| **Amenaza** | Lo que podría causar un daño | Un atacante que conoce la IP intenta conectarse |
| **Vulnerabilidad** | Condición del activo que permite que la amenaza se materialice | RDP expuesto a Internet con contraseñas débiles |
| **Riesgo** | Probabilidad de que la amenaza explote la vulnerabilidad × impacto | Alto: fuerza bruta muy probable e impacto grave |
| **Salvaguarda** | Medida que reduce el riesgo | RDP solo por VPN, MFA, bloqueo tras intentos fallidos |

El bastionado actúa sobre las **vulnerabilidades** (y, con ellas, sobre el
riesgo): no podemos eliminar a los atacantes, pero sí las condiciones que
aprovechan.

### Principios

- **Mínima funcionalidad**: un sistema dedicado a una sola función expone
  menos que uno que lo hace todo. Lo que no se usa, se desinstala o desactiva.
- **Mínimo privilegio**: cada usuario, servicio y proceso con los permisos
  justos para su tarea.
- **Defensa en profundidad** (*Defense in Depth*, DiD): varias capas
  independientes, de modo que si una falla, la siguiente detiene o detecta el
  ataque. Procede del ámbito militar.
- **Seguro por defecto**: la configuración inicial debe ser la segura; lo
  inseguro se habilita de forma consciente y documentada.
- **Mejora continua**: el bastionado no termina con la instalación; los
  sistemas cambian, aparecen vulnerabilidades y hay que revisarlo
  periódicamente.

### Medidas típicas de bastionado

| Medida | Ejemplo | Dónde se practica en CyberForge |
|:--|:--|:--|
| Eliminar cuentas innecesarias | Cuentas de prueba, de antiguos empleados | BRS04, BRS09 |
| Eliminar contraseñas por defecto | `admin/admin` en un router | BRS04 |
| Instalar tecnologías de seguridad | Cortafuegos, WAF, antimalware | BRS06–07 |
| Política de actualizaciones | Parches mensuales y de urgencia | BRS08 |
| Deshabilitar puertos y servicios no usados | Telnet, FTP, servidores de prueba | BRS09 (laboratorio) |
| Planes de contingencia | Copias de seguridad y recuperación probadas | BRS09 (laboratorio) |
| Redes inalámbricas solo si hacen falta | WPA2/WPA3-Enterprise, SSID de invitados aislado | BRS05 |

### Las tres patas: personas, procesos y tecnología

La seguridad se apoya en **personas** (formación, concienciación,
responsabilidades), **procesos** (procedimientos, políticas, controles) y
**tecnología** (herramientas y configuraciones). Un cortafuegos perfectamente
configurado no sirve de nada si un empleado entrega su contraseña en un correo
de *phishing*.
