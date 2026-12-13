## Resumen

- **DevOps** une desarrollo y operaciones: cultura de colaboración, prácticas
  (control de versiones, CI/CD, infraestructura como código, monitorización) y
  herramientas. Entregas pequeñas y frecuentes: más alineadas con el cliente,
  más fáciles de corregir y de más calidad.
- **DevSecOps** integra la seguridad en cada etapa del *pipeline*: secretos,
  SAST, SCA/SBOM, DAST, imágenes, despliegue con mínimo privilegio.
- **Control de versiones** (VCS): Git es distribuido y el estándar de facto;
  GitHub es una plataforma que aloja repositorios Git. Estados: modificado,
  preparado y confirmado. Roles y permisos, ramas protegidas y hooks del
  servidor (`pre-receive`, `post-receive`). Un secreto confirmado se revoca.
- **Integración continua**: integrar a menudo y construir y probar
  automáticamente cada cambio; mejora la productividad y acelera las entregas.
  Construcción automatizada (make, Maven, Gradle…) y servidores de CI
  (Jenkins, GitHub Actions, GitLab CI).
- **Despliegue**: solo lo que aprueba la CI, por un agente con sus propias
  credenciales, por versiones y con vuelta atrás; estrategias rolling,
  blue-green y canary.
- **Gestión de la configuración** como código (Ansible, Puppet, Terraform):
  idempotente y versionada.
- **Contenedores**: entornos replicables que comparten el núcleo; no son
  máquinas virtuales. Docker es la tecnología más usada, no la única. Órdenes
  básicas, Dockerfile, opciones de `docker run` y docker compose. Seguridad:
  imágenes fijadas y mínimas, sin root, sin secretos, sin socket de Docker.
- **Orquestación** (Kubernetes): escalado, equilibrio de carga,
  disponibilidad; estado deseado.
- **Reacción a fallos**: comprobaciones de salud, reinicio automático, vuelta
  atrás, redundancia. **Simulación de fallos**: ingeniería del caos.
  **Recuperación ante desastres**: copias verificadas, RPO/RTO y un
  procedimiento documentado y probado.
- **Ágil**: Manifiesto (4 valores, 12 principios), Scrum (sprints de como
  máximo un mes, roles, eventos), bucles de retroalimentación y ciclo de
  Deming (PDCA).
