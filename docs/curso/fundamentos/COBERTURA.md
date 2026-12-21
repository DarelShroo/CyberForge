# Auditoría de cobertura del módulo «foundations»

Generada por `scripts/fundamentos/cobertura.py` (ver su cabecera para el método).
El detalle de cada elemento está en [`inventario.md`](inventario.md).

## Criterio de estado

- **PENDIENTE**: algún elemento del apartado está sin localizar o declarado pendiente.
- **CORREGIDO Y DOCUMENTADO**: todo localizado y el material original contenía un error
  o una imprecisión, corregido en un bloque `:::precision` que conserva la afirmación original.
- **INCORPORADO Y AMPLIADO**: todo localizado y alguna de sus secciones añade contenido
  `:::ampliacion` o `:::avanzado`.
- **INCORPORADO**: todo localizado, sin ampliación.

## Limitaciones del método

- Localizar un elemento significa que el término aparece en una sección o laboratorio
  (literalmente, o todas sus palabras en el mismo documento). Demuestra presencia, no
  calidad ni profundidad: eso se revisó a mano al redactar cada tema.
- Los términos muy generales («interfaces», «servicios») aparecen en muchos sitios; la
  ubicación mostrada es la primera por orden alfabético, no necesariamente la principal.
- Las equivalencias y clasificaciones de `equivalencias.json` son decisiones manuales.

## Resumen

- Apartados y prácticas: **53** — CORREGIDO Y DOCUMENTADO: 9, INCORPORADO Y AMPLIADO: 44.
- Elementos: **812** — externo: 2, formato: 5, localizado: 805.
- Secciones y laboratorios consultados: 105 (7 laboratorios).

## Por apartado

**Conceptos**: los de la biblioteca cuyo `origin` cita el apartado (los conceptos que ya
existían por la clase del 2026-12-10 conservan su origen y no se cuentan aquí).

| Apartado | Estado | Temas | Conceptos | Laboratorios | Elementos |
|:--|:--|:--|--:|:--|--:|
| 3.1. Seguridad informática, ciberseguridad y ciberdefensa | INCORPORADO Y AMPLIADO | `security-fundamentals` | 0 | — | 32 |
| 3.2. Tríada CIA ampliada | CORREGIDO Y DOCUMENTADO | `security-fundamentals` | 2 | — | 13 |
| 3.3. Pilares de arquitectura segura | INCORPORADO Y AMPLIADO | `defense-architecture` | 0 | — | 19 |
| 3.4. Clasificación de medidas de seguridad | INCORPORADO Y AMPLIADO | `defense-architecture` | 1 | — | 17 |
| 3.5. Modelos OSI y TCP/IP | CORREGIDO Y DOCUMENTADO | `network-models` | 4 | — | 27 |
| 3.6. Gestión del riesgo | INCORPORADO Y AMPLIADO | `risk-resilience` | 0 | — | 10 |
| 3.7. Resiliencia ante ransomware | INCORPORADO Y AMPLIADO | `risk-resilience` | 1 | — | 18 |
| 4.1. Equipos profesionales de ciberseguridad | INCORPORADO Y AMPLIADO | `roles-legal-framework` | 2 | — | 15 |
| 4.2. Marco legal español | INCORPORADO Y AMPLIADO | `roles-legal-framework` | 1 | — | 11 |
| 4.3. Rules of Engagement (RoE) | INCORPORADO Y AMPLIADO | `roles-legal-framework` | 1 | — | 10 |
| 4.4. Ingeniería social | INCORPORADO Y AMPLIADO | `social-engineering-malware` | 4 | — | 19 |
| 4.5. Familias de malware | INCORPORADO Y AMPLIADO | `social-engineering-malware` | 2 | — | 31 |
| 4.6. Gestión de vulnerabilidades | INCORPORADO Y AMPLIADO | `vulnerability-management` | 1 | — | 28 |
| 4.7. Priorización real de vulnerabilidades | INCORPORADO Y AMPLIADO | `vulnerability-management` | 1 | — | 7 |
| 4.8. Supply Chain Security y SBOM | INCORPORADO Y AMPLIADO | `vulnerability-management` | 2 | — | 10 |
| 4.9. Anatomía de un ataque | INCORPORADO Y AMPLIADO | `attack-lifecycle-incident-response` | 0 | — | 12 |
| 4.10. Respuesta a incidentes | CORREGIDO Y DOCUMENTADO | `attack-lifecycle-incident-response` | 0 | — | 13 |
| 4.11. Glosario SOC | INCORPORADO Y AMPLIADO | `attack-lifecycle-incident-response` | 0 | — | 18 |
| 5.1. Codificación, hash y cifrado | INCORPORADO Y AMPLIADO | `hash-functions` | 2 | — | 9 |
| 5.2. Funciones hash | INCORPORADO Y AMPLIADO | `hash-functions` | 2 | — | 9 |
| 5.3. MD5 frente a SHA-256 | INCORPORADO Y AMPLIADO | `hash-functions` | 3 | — | 8 |
| 5.4. Práctica de hashes en consola | CORREGIDO Y DOCUMENTADO | `hash-functions` | 0 | — | 8 |
| 5.5. Salting y Pepper | INCORPORADO Y AMPLIADO | `hash-functions` | 5 | — | 15 |
| 5.6. Criptografía simétrica y asimétrica | INCORPORADO Y AMPLIADO | `applied-cryptography` | 8 | — | 13 |
| 5.7. Firma digital | INCORPORADO Y AMPLIADO | `applied-cryptography` | 0 | — | 7 |
| 5.8. Certificados X.509 y PKI | CORREGIDO Y DOCUMENTADO | `pki-tls` | 6 | — | 15 |
| 5.9. HTTPS y TLS | INCORPORADO Y AMPLIADO | `pki-tls` | 5 | — | 8 |
| 5.10. SSH y Ed25519 | INCORPORADO Y AMPLIADO | `applied-cryptography` | 2 | — | 7 |
| 5.11. HMAC-SHA256 | INCORPORADO Y AMPLIADO | `applied-cryptography` | 3 | — | 6 |
| 5.12. mTLS | INCORPORADO Y AMPLIADO | `pki-tls` | 1 | — | 6 |
| 5.13. Criptografía postcuántica | INCORPORADO Y AMPLIADO | `pki-tls` | 7 | — | 15 |
| 5.14. Taller aceleraCOIN | INCORPORADO Y AMPLIADO | `proof-of-work` | 9 | — | 8 |
| 6.1. Fundamentos de virtualización | INCORPORADO Y AMPLIADO | `virtualization` | 3 | — | 10 |
| 6.2. LXC, Incus y Docker | INCORPORADO Y AMPLIADO | `virtualization` | 3 | — | 26 |
| 6.3. VirtualBox y estructura de máquinas virtuales | INCORPORADO Y AMPLIADO | `virtualization` | 1 | — | 8 |
| 6.4. Snapshots | INCORPORADO Y AMPLIADO | `virtualization` | 3 | — | 7 |
| 6.5. Direcciones MAC y problemas de red | INCORPORADO Y AMPLIADO | `virtualization` | 3 | — | 8 |
| 6.6. Modos de red de VirtualBox | CORREGIDO Y DOCUMENTADO | `computer-networks` | 3 | — | 14 |
| 6.7. Redes informáticas | INCORPORADO Y AMPLIADO | `computer-networks` | 5 | — | 18 |
| 6.8. Arquitectura Dual-Homed | INCORPORADO Y AMPLIADO | `computer-networks` | 2 | — | 12 |
| 6.9. Herramientas de diagnóstico Linux | INCORPORADO Y AMPLIADO | `network-diagnostics` | 2 | — | 32 |
| 6.10. Direccionamiento IPv4 | INCORPORADO Y AMPLIADO | `ip-addressing` | 7 | — | 17 |
| 6.11. Direccionamiento IPv6 | INCORPORADO Y AMPLIADO | `ip-addressing` | 2 | — | 6 |
| 6.12. CIDR y subnetting | INCORPORADO Y AMPLIADO | `ip-addressing` | 3 | — | 8 |
| 6.13. VLSM | INCORPORADO Y AMPLIADO | `ip-addressing` | 1 | — | 16 |
| 6.14. Subredes y configuración de VirtualBox | CORREGIDO Y DOCUMENTADO | `computer-networks` | 2 | — | 10 |
| 6.15. Resolución local de nombres | CORREGIDO Y DOCUMENTADO | `network-diagnostics` | 2 | — | 8 |
| 6.16. OPSEC: seguridad obligatoria del laboratorio | INCORPORADO Y AMPLIADO | `isolated-lab-opsec` | 6 | — | 18 |
| P1. Dictamen Técnico de CIA, Arquitectura de Defensas y Resiliencia | INCORPORADO Y AMPLIADO | `risk-resilience` | 0 | `security-assessment-report` | 12 |
| P2. Laboratorio de Criptografía Práctica | CORREGIDO Y DOCUMENTADO | `applied-cryptography`, `hash-functions`, `pki-tls` | 0 | `practical-cryptography` | 38 |
| P3. Taller colaborativo aceleraCOIN | INCORPORADO Y AMPLIADO | `proof-of-work` | 2 | `aceleracoin-mining` | 18 |
| P4. Laboratorio Base: Ubuntu Server en Red Puente | INCORPORADO Y AMPLIADO | `virtualization` | 0 | `ubuntu-server-baseline` | 45 |
| P5. Laboratorio Aislado: NAT + Solo-Anfitrión con Kali Linux y DC-1 | INCORPORADO Y AMPLIADO | `isolated-lab-opsec` | 0 | `isolated-lab-kali-dc1` | 37 |

## Correcciones al material original

- **3.2** · `security-fundamentals#cia-triad` · «Autenticidad y autenticación»: el programa dice «autenticación» y el currículo oficial «autenticidad»; se explica que son el proceso y la propiedad.
- **3.5** · `network-models#osi-tcpip` · «Cuántas capas tiene TCP/IP y dónde va TLS»: el material usa TCP/IP de 4 capas; se aclara el modelo de 5 capas y la ubicación de TLS y ARP.
- **4.10** · `attack-lifecycle-incident-response#incident-response` · «Revisión 3 de la guía del NIST»: el ciclo del material es el de NIST SP 800-61 rev. 2; la rev. 3 (2025) lo organiza según CSF 2.0.
- **5.4** · `hash-functions#hash-console` · «Corrección sobre los resultados de la práctica 2»: d4179e… se calculó con salto de línea y no es comparable con 8e2d…; con -n es 39e1f9….
- **5.8** · `pki-tls#x509-pki` · «CN y SAN»: los navegadores solo comprueban el dominio en el SAN; el CN no basta.
- **6.6** · `computer-networks#virtualbox-network-modes` · «Solo-anfitrión no aísla del anfitrión»: el anfitrión forma parte de la red solo-anfitrión y sigue expuesto a la diana.
- **6.14** · `computer-networks#dual-homed` · «Comprueba tu configuración»: el rango DHCP .101–.200 depende de la versión y la configuración; en Linux y macOS solo se permite 192.168.56.0/21 sin networks.conf.
- **6.15** · `network-diagnostics#dns-resolution` · «El dominio .local»: .local está reservado para mDNS (RFC 6762); diana.lab.local funciona por /etc/hosts, pero para otros nombres conviene home.arpa o .test.
- **P2** · `hash-functions#hash-console` · «Corrección sobre los resultados de la práctica 2»: reto 1: d4179e… incluye el salto de línea (con -n, 39e1f9…); reto 3: b8422a… también lo incluye (sin él, 185be901…), según el enunciado; reto 4: dff9e9… incluye el salto de línea del fichero y es correcta.

## Prácticas

- **P1** → `security-assessment-report`. Evidencias de una empresa ficticia; corrige hallazgos, RPO/RTO, 3-2-1-1-0 y la estructura del dictamen. Las medidas y la arquitectura del dictamen las valora el profesorado.
- **P2** → `practical-cryptography`. Retos 1–6 sin Internet: la imagen de Kali y el certificado se sustituyen por una imagen y una PKI locales generadas en cada reinicio. El bonus 6c (DevTools) queda como actividad en el navegador del alumno, explicada en el tema pki-tls.
- **P3** → `aceleracoin-mining`. Cadena ficticia; auditoría de inmutabilidad y minado con 000 y 0000 autocorregidos. La hoja colaborativa de EtherCalc queda fuera de la plataforma.
- **P4** → `ubuntu-server-baseline`. Cuenta nominal, SSH efectivo y huella, auth.log y línea base SHA-256 en el laboratorio; VirtualBox, red puente, NTP, APT e instantánea en la guía del escenario (ampliación didáctica).
- **P5** → `isolated-lab-kali-dc1`. Red solo-anfitrión simulada (puente eth1) con diana HTTP emulada; descubrimiento por MAC, /etc/hosts, rutas y los cinco controles con evidencias de VirtualBox ficticias. La configuración real de VirtualBox, en la guía del escenario.

## Elementos no incorporados a la plataforma

- 5.14-08 «competición colaborativa» (externo): la competición entre el grupo se hace en la hoja compartida de clase (EtherCalc); la plataforma no tiene un espacio colaborativo. El tema explica el taller y el laboratorio reproduce el minado y la auditoría
- P3-06 «actividad colaborativa con EtherCalc» (externo): hoja compartida de clase en EtherCalc, fuera de la plataforma; el escenario del laboratorio lo explica
