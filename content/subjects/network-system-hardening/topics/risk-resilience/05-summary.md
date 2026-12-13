## Resumen, errores habituales y glosario

### Resumen

- **Activo + amenaza + vulnerabilidad → riesgo inherente; − salvaguardas →
  riesgo residual.** Las salvaguardas reducen la **probabilidad** o el
  **impacto**; conviene trabajar los dos.
- **3-2-1**: tres copias, dos soportes, una fuera. **3-2-1-1-0**: además una
  **inmutable o desconectada** y **cero errores** al verificar la restauración.
- **RPO**: datos que se pueden perder (frecuencia de copia). **RTO**: tiempo
  máximo parado (velocidad de restauración).
- **Inmutabilidad** (S3 Object Lock, *Hardened Repository*, `chattr +i`,
  instantáneas ZFS/NAS) durante una **ventana de retención**; **WORM**;
  **air-gapped**.
- **Sincronizar no es hacer copias**: OneDrive, Google Drive o Dropbox
  replican también los borrados y los ficheros cifrados.

### Errores habituales

| Error | Corrección |
|:--|:--|
| «Tenemos copia: todo está en OneDrive» | Es sincronización: el *ransomware* se sincroniza también |
| Copias en una carpeta compartida del mismo dominio | El atacante con credenciales de administrador las cifra: hace falta una inmutable o desconectada |
| No probar nunca una restauración | Sin verificación no se sabe si la copia sirve ni cuánto tarda (RTO) |
| Confundir RPO y RTO | RPO = datos perdidos (hacia atrás); RTO = tiempo parado (hacia delante) |
| Creer que el riesgo puede quedar en cero | Siempre queda riesgo residual; la dirección decide si lo acepta |
| Copias sin cifrar en un disco externo | Son información en reposo: cifrado de disco (BitLocker, LUKS) |

### Glosario

Las definiciones de los términos del tema están en la [biblioteca de conceptos](#/biblioteca), la fuente única de la terminología del curso. Cada ficha incluye la explicación práctica, los conceptos relacionados y los temas donde se estudia:

[Air-gapped](#/biblioteca/conceptos/air-gap) · [Copia inmutable](#/biblioteca/conceptos/copia-inmutable) · [Riesgo inherente](#/biblioteca/conceptos/riesgo-inherente) · [Riesgo residual](#/biblioteca/conceptos/riesgo-residual) · [RPO](#/biblioteca/conceptos/rpo) · [RTO](#/biblioteca/conceptos/rto) · [Ventana de retención](#/biblioteca/conceptos/ventana-retencion) · [WORM](#/biblioteca/conceptos/worm)

### Relación con otros temas

- CIA, estados de la información y cifrado de disco:
  [fundamentos de seguridad](#/asignaturas/network-system-hardening/temas/security-fundamentals).
- Medidas preventivas, detectivas y correctivas:
  [arquitectura de defensas](#/asignaturas/network-system-hardening/temas/defense-architecture).
- El *ransomware* como familia de *malware* y la respuesta a incidentes:
  [ingeniería social y malware](#/asignaturas/cybersecurity-incidents/temas/social-engineering-malware)
  y [ataque y respuesta a incidentes](#/asignaturas/cybersecurity-incidents/temas/attack-lifecycle-incident-response).
