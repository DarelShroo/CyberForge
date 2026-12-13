## Resumen

- **Hacking ético:** las técnicas del atacante, con autorización y para
  corregir. El ciberdelincuente se lucra; el hacktivista persigue fines
  sociales. ClearNet es lo público, DeepWeb lo privado y DarkWeb las redes
  de ciberdelincuentes (Tor).
- **Seguridad de la información** (estratégica, CIA) frente a **seguridad
  informática** (operacional, infraestructuras).
- **Riesgo** = activo + amenaza + vulnerabilidad.
- **CVSS 3.1** (FIRST):
  - métricas base (AV, AC, PR, UI, S, C, I, A), temporales (E, RL, RC) y
    de entorno;
  - vector más puntuación de 0 a 10: baja, media, alta o crítica;
  - Roundup siempre hacia arriba.
- **Clasificación de vulnerabilidades:** remota o local; de cliente o de
  servidor; zero day, one day o pública.
- **Tipos de auditoría:** un tipo por bloque.
  - Enfoque: automática, manual, test de intrusión, físico o Red Team.
  - Origen: externa o interna.
  - Información: caja negra, gris o blanca.
- **Fases:** pre-engagement (organizativas y procedimentales), ejecución
  (reconocimiento, escaneo, explotación y postexplotación), seguimiento
  (cada 1-2 semanas), reporting (ejecutivo y técnico) y cierre.
- **Herramientas:**
  - reconocimiento pasivo: Shodan, theHarvester, whois;
  - reconocimiento activo: dnsrecon, smtp-user-enum, snmpwalk, enum4linux;
  - escaneo: nmap, Nessus, OpenVAS;
  - explotación: Hydra, Burp, Metasploit;
  - postexplotación: Meterpreter, LinPEAS, WinPEAS, Mimikatz.

### Errores habituales

- Decir que la criticidad la decide el auditor: la fija CVSS.
- Creer que en caja negra nunca hay usuarios.
- Pensar que en las auditorías manuales no se usan herramientas
  automáticas.
- Valorar como S:C lo que es un pivote posterior.
- Dar por vulnerable un servicio solo por su versión, sin mirar los
  parches de la distribución.
- Escanear fuera del alcance «por si acaso».
