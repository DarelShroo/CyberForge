## Orquestación, simulación de fallos y recuperación

### Orquestación de contenedores

Cuando hay muchos contenedores en muchos servidores, gestionarlos a mano no
escala: ¿en qué máquina arranca cada uno?, ¿qué pasa si uno cae?, ¿cómo se
reparte el tráfico?, ¿cómo se actualiza sin cortar el servicio? La
**orquestación** automatiza el ciclo de vida de los contenedores:
programación (dónde se ejecuta cada uno), despliegue, **escalado**,
**equilibrio de carga**, disponibilidad y redes.

**Kubernetes** (K8s), diseñado originalmente por Google y hoy proyecto de la
CNCF, es la plataforma de referencia. Ideas básicas:

| Concepto | Qué es |
|:--|:--|
| *Pod* | Uno o varios contenedores que se despliegan juntos |
| *Deployment* | Estado deseado: «quiero 3 réplicas de esta imagen»; Kubernetes lo mantiene |
| *Service* | Nombre y dirección estables que reparten el tráfico entre los pods |
| *Ingress* | Entrada HTTP desde fuera del clúster |
| *ConfigMap* / *Secret* | Configuración y secretos inyectados en los pods |
| *Namespace* | Separación lógica de recursos (equipos, entornos) |

Kubernetes es **declarativo**: se describe el estado deseado y el sistema
corrige continuamente las diferencias. Si un pod muere, crea otro; si un nodo
cae, recoloca sus pods.

Alternativas y complementos: Docker Swarm, Nomad, OpenShift (distribución de
Kubernetes) y los servicios gestionados de la nube (EKS, AKS, GKE).

### Reaccionar automáticamente a los fallos

Un sistema desplegado debe **detectar** los fallos y **reaccionar** sin
esperar a una persona:

| Mecanismo | Ejemplo |
|:--|:--|
| **Comprobaciones de salud** | Un punto `/salud` que responde 200 solo si el servicio funciona (base de datos accesible, configuración válida) |
| **Reinicio automático** | Política `restart: unless-stopped` en Docker; *liveness probe* en Kubernetes; un supervisor (systemd, un vigilante) |
| **Retirar del tráfico** | *Readiness probe*: un pod que aún no está listo no recibe peticiones |
| **Vuelta atrás automática** | Si la versión nueva no supera las comprobaciones, se vuelve a la anterior (`kubectl rollout undo`, o cambiando el enlace a la versión previa) |
| **Redundancia** | Varias réplicas en varios nodos o zonas; el balanceador deja de enviar tráfico a la que falla |
| **Escalado automático** | Más réplicas cuando sube la carga |

Las pruebas unitarias no lo detectan todo: una configuración incorrecta, una
variable que falta o una dependencia caída solo aparecen al ejecutar el
servicio de verdad. Por eso las comprobaciones de salud se hacen **después**
de desplegar.

### Herramientas de simulación de fallos

¿Cómo saber si el sistema reacciona bien? **Provocando** los fallos de forma
controlada. Es la **ingeniería del caos**, que popularizó Netflix con **Chaos
Monkey** (apagaba instancias de producción al azar en horario laboral para
obligar a diseñar servicios resistentes).

- **Herramientas**: Chaos Monkey, Chaos Mesh y LitmusChaos (Kubernetes),
  Gremlin, AWS Fault Injection Service, Toxiproxy (simular latencia o cortes
  de red).
- **Método**: definir el estado estable (métricas normales), formular una
  hipótesis («si cae un nodo, el servicio sigue respondiendo»), inyectar el
  fallo en un ámbito limitado, observar y corregir lo que falle.
- También son simulaciones de fallos los **simulacros** de recuperación ante
  desastres y los ejercicios de *game day* del equipo.

### Recuperación ante desastres

Un desastre (servidor perdido, ransomware, borrado accidental del
repositorio, caída de un centro de datos) exige un **plan de recuperación**
documentado y probado:

- **Qué** se copia (código, configuración, datos, secretos, imágenes) y
  **dónde** (fuera del sistema afectado, con al menos una copia aislada:
  regla 3-2-1).
- **Objetivos**: RPO (cuántos datos se pueden perder) y RTO (en cuánto tiempo
  hay que volver a estar en servicio).
- **Procedimiento paso a paso** que cualquier miembro del equipo pueda
  seguir: restaurar el repositorio, volver a aplicar permisos y hooks,
  reconstruir el entorno con la infraestructura como código, desplegar la
  última versión buena y verificarla.
- **Pruebas periódicas**: una copia que nunca se ha restaurado no es una
  copia.

En Git, `git bundle create copia.bundle --all` empaqueta el repositorio
completo en un fichero que se puede verificar (`git bundle verify`) y del que
se puede clonar (`git clone copia.bundle`). Los hooks y la configuración del
servidor no van dentro: hay que documentarlos y guardarlos aparte.
