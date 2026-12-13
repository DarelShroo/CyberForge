## Puesta segura en producción y DevOps

**Julián** empieza en el departamento **DevOps** de una empresa de
ciberseguridad. Su equipo desarrolla herramientas para los analistas del SOC
y trabaja con **entregas continuas**: en lugar de esperar a que el proyecto
esté terminado, entrega versiones pequeñas y frecuentes, y los analistas, que
son quienes las usan, opinan sobre cada una. Así se corrigen muchos problemas
antes de llegar a producción.

### Del modelo en cascada a la entrega continua

Durante décadas el software se hizo **en cascada**: requisitos, diseño,
desarrollo, pruebas y entrega, una fase detrás de otra. El cliente veía el
resultado al final, meses después, cuando cambiar algo era caro. Además,
desarrollo («dev») y operaciones («ops», quienes instalan y mantienen los
sistemas) eran equipos separados con objetivos opuestos: unos querían cambiar
rápido y los otros, que nada se rompiera.

**DevOps** une ambos mundos. Es a la vez una **cultura** (responsabilidad
compartida, colaboración, aprender de los errores sin buscar culpables), un
conjunto de **prácticas** (control de versiones, integración y entrega
continuas, infraestructura como código, monitorización) y las **herramientas**
que las automatizan.

> **Matiz al material.** La unidad define DevOps como «no más que una
> metodología». Es más útil verlo como cultura y prácticas: no hay un «software
> DevOps» ni un estándar que se instale. Las herramientas (Git, Jenkins,
> Docker, Kubernetes…) son medios, no DevOps en sí.

Ventajas que señala la unidad, y por qué:

- **Versiones más frecuentes** → es más sencillo alinear el producto con lo
  que el cliente espera, porque lo ve cada pocas semanas.
- **Cualquier cambio se corrige con más facilidad** → cada entrega cambia
  poco, así que si algo falla se sabe dónde buscar y se puede volver atrás.
- **Más calidad** → objetivos más concretos y pruebas automáticas en cada
  cambio.

Los indicadores con los que se suele medir (métricas **DORA**) lo resumen:
frecuencia de despliegue, tiempo desde el cambio hasta producción, porcentaje
de cambios que fallan y tiempo de recuperación.

### Integración, entrega y despliegue continuos

| Práctica | Qué significa |
|:--|:--|
| **Integración continua** (CI) | Los desarrolladores integran sus cambios en el repositorio común con frecuencia (varias veces al día) y cada integración se **construye y prueba automáticamente** |
| **Entrega continua** (*Continuous Delivery*) | Cada cambio que pasa el *pipeline* queda **listo** para producción; el paso final lo decide una persona |
| **Despliegue continuo** (*Continuous Deployment*) | Cada cambio que pasa el *pipeline* se **despliega automáticamente** |

El conjunto de pasos automáticos (construir, probar, analizar, empaquetar,
desplegar) se llama ***pipeline***.

### DevSecOps: la seguridad dentro del pipeline

Si se entrega cada día, la seguridad no puede ser una revisión al final:
tiene que estar **en cada etapa** (*shift left*, desplazarla al principio).
Eso es **DevSecOps**:

| Etapa | Control de seguridad |
|:--|:--|
| Código | Revisión entre compañeros, ramas protegidas, commits firmados |
| Envío al repositorio | Detección de **secretos** (gitleaks, *push protection*) |
| Construcción | Análisis estático (**SAST**), análisis de dependencias (**SCA**) y **SBOM** |
| Pruebas | Pruebas unitarias y de seguridad, análisis dinámico (**DAST**) |
| Imagen | Escaneo de vulnerabilidades de contenedores, imágenes mínimas y firmadas |
| Despliegue | Credenciales del pipeline con mínimo privilegio, aprobación para producción, comprobaciones de salud |
| Operación | Monitorización, registro, respuesta y vuelta atrás |

El propio pipeline es un objetivo: quien controla el servidor de CI puede
publicar código malicioso a todos los clientes (ataques a la cadena de
suministro como el de SolarWinds). Por eso sus credenciales se protegen, sus
pasos se registran y los artefactos se firman.
