# Inventario del programa del módulo «foundations»

Generado por `scripts/fundamentos/cobertura.py` a partir de
`docs/curso/classes/2026-12-15-fundamentals-module.md`. No se edita a mano:
se cambia el contenido o `scripts/fundamentos/equivalencias.json` y se vuelve a generar.

Cada elemento es un término del apartado. **Ubicación**: sección (`tema#sección`) o
laboratorio (`lab:id`) donde aparece; se muestran las tres primeras. **Tipo**:
`localizado` (encontrado en el contenido), `formato` (indicación de cómo presentar,
no un contenido), `externo` (actividad fuera de la plataforma) o `pendiente`.

## 3.1. Seguridad informática, ciberseguridad y ciberdefensa

| Id | Elemento | Tipo | Ubicación / nota |
|:--|:--|:--|:--|
| 3.1-01 | Diferenciar seguridad informática | localizado | `ip-addressing#introduction`, `isolated-lab-opsec#introduction`, `network-models#summary` (+5) |
| 3.1-02 | ciberseguridad | localizado | `attack-lifecycle-incident-response#incident-response`, `hash-functions#encoding-hash-encryption`, `hash-functions#hash-properties` (+6) |
| 3.1-03 | ciberdefensa | localizado | `security-fundamentals#introduction`, `security-fundamentals#security-disciplines`, `security-fundamentals#summary` |
| 3.1-04 | activos tecnológicos y protección de información | localizado | `security-fundamentals#security-disciplines` |
| 3.1-05 | Tres estados de la información | localizado | `defense-architecture#introduction`, `security-fundamentals#introduction`, `security-fundamentals#information-states` |
| 3.1-06 | **Data at Rest** | localizado | `security-fundamentals#information-states` |
| 3.1-07 | información almacenada | localizado | `security-fundamentals#information-states` |
| 3.1-08 | discos | localizado | `applied-cryptography#symmetric-asymmetric`, `risk-resilience#backups`, `security-fundamentals#security-disciplines` (+6) |
| 3.1-09 | bases de datos | localizado | `security-fundamentals#information-states`, `vulnerability-management#cve-cwe-cvss`, `vulnerability-management#prioritization` |
| 3.1-10 | servidores de ficheros | localizado | `security-fundamentals#information-states` |
| 3.1-11 | copias de seguridad | localizado | `risk-resilience#introduction`, `risk-resilience#risk-management`, `risk-resilience#backups` (+5) |
| 3.1-12 | BitLocker | localizado | `applied-cryptography#symmetric-asymmetric`, `risk-resilience#risk-management`, `risk-resilience#backups` (+4) |
| 3.1-13 | LUKS | localizado | `applied-cryptography#symmetric-asymmetric`, `risk-resilience#backups`, `risk-resilience#summary` (+2) |
| 3.1-14 | permisos y copias aisladas | localizado | `security-fundamentals#information-states`, `lab:practical-cryptography`, `lab:integrity-backup` |
| 3.1-15 | **Data in Transit** | localizado | `security-fundamentals#information-states` |
| 3.1-16 | información circulando por redes | localizado | `defense-architecture#secure-architecture`, `security-fundamentals#introduction`, `security-fundamentals#information-states` (+2) — en tránsito |
| 3.1-17 | LAN | localizado | `applied-cryptography#symmetric-asymmetric`, `applied-cryptography#digital-signature`, `attack-lifecycle-incident-response#attack-anatomy` (+65) |
| 3.1-18 | Wi-Fi e Internet | localizado | `computer-networks#introduction`, `computer-networks#network-types`, `computer-networks#summary` (+5) |
| 3.1-19 | TLS/HTTPS | localizado | `security-fundamentals#information-states` |
| 3.1-20 | SSH | localizado | `applied-cryptography#introduction`, `applied-cryptography#symmetric-asymmetric`, `applied-cryptography#digital-signature` (+25) |
| 3.1-21 | VPN | localizado | `applied-cryptography#symmetric-asymmetric`, `applied-cryptography#summary`, `attack-lifecycle-incident-response#soc-glossary` (+18) |
| 3.1-22 | WireGuard | localizado | `applied-cryptography#symmetric-asymmetric`, `computer-networks#network-types`, `computer-networks#summary` (+3) |
| 3.1-23 | segmentación de redes | localizado | `security-fundamentals#information-states` |
| 3.1-24 | **Data in Use** | localizado | `security-fundamentals#information-states` |
| 3.1-25 | información procesada en memoria RAM | localizado | `security-fundamentals#introduction`, `security-fundamentals#information-states`, `security-fundamentals#summary` — en uso |
| 3.1-26 | aplicaciones activas | localizado | `attack-lifecycle-incident-response#soc-glossary`, `network-diagnostics#interfaces-routes`, `roles-legal-framework#rules-of-engagement` (+1) |
| 3.1-27 | aislamiento de procesos | localizado | `security-fundamentals#information-states` |
| 3.1-28 | contenedores | localizado | `isolated-lab-opsec#five-controls`, `security-fundamentals#information-states`, `virtualization#virtualization-fundamentals` (+2) |
| 3.1-29 | control de accesos | localizado | `security-fundamentals#information-states`, `security-fundamentals#summary` |
| 3.1-30 | depuración segura | localizado | `security-fundamentals#information-states` |
| 3.1-31 | Ejemplo práctico | localizado | `applied-cryptography#digital-signature` |
| 3.1-32 | proteger un mismo dato en los tres estados | localizado | `security-fundamentals#security-disciplines`, `security-fundamentals#information-states` |

## 3.2. Tríada CIA ampliada

| Id | Elemento | Tipo | Ubicación / nota |
|:--|:--|:--|:--|
| 3.2-01 | Confidencialidad | localizado | `applied-cryptography#digital-signature`, `applied-cryptography#summary`, `attack-lifecycle-incident-response#incident-response` (+17) |
| 3.2-02 | integridad | localizado | `applied-cryptography#symmetric-asymmetric`, `applied-cryptography#digital-signature`, `applied-cryptography#hmac` (+27) |
| 3.2-03 | disponibilidad | localizado | `attack-lifecycle-incident-response#incident-response`, `defense-architecture#security-controls`, `risk-resilience#ransomware-scenarios` (+8) |
| 3.2-04 | autenticación | localizado | `applied-cryptography#symmetric-asymmetric`, `applied-cryptography#ssh-ed25519`, `applied-cryptography#summary` (+17) |
| 3.2-05 | no repudio y trazabilidad | localizado | `security-fundamentals#cia-triad`, `security-fundamentals#summary` |
| 3.2-06 | Para cada principio | localizado | `applied-cryptography#summary`, `defense-architecture#introduction`, `defense-architecture#secure-architecture` (+12) |
| 3.2-07 | definición | localizado | `applied-cryptography#summary`, `attack-lifecycle-incident-response#soc-glossary`, `computer-networks#summary` (+19) |
| 3.2-08 | qué garantiza | localizado | `applied-cryptography#introduction`, `applied-cryptography#digital-signature`, `security-fundamentals#cia-triad` |
| 3.2-09 | amenazas habituales | localizado | `network-models#layer-by-layer`, `security-fundamentals#cia-triad` |
| 3.2-10 | salvaguardas | localizado | `risk-resilience#risk-management`, `risk-resilience#technical-report`, `risk-resilience#summary` (+3) |
| 3.2-11 | ejemplos reales y casos prácticos | localizado | `security-fundamentals#cia-triad` |
| 3.2-12 | Denominación CIA+ANT | localizado | `defense-architecture#introduction`, `defense-architecture#summary`, `network-models#introduction` (+3) — CIA+ANT |
| 3.2-13 | Tabla comparativa y esquema visual | formato | indicación de presentación: la sección tiene tabla comparativa y diagrama SVG |

## 3.3. Pilares de arquitectura segura

| Id | Elemento | Tipo | Ubicación / nota |
|:--|:--|:--|:--|
| 3.3-01 | **Mínimo privilegio** | localizado | `attack-lifecycle-incident-response#attack-anatomy`, `defense-architecture#introduction`, `defense-architecture#secure-architecture` (+10) |
| 3.3-02 | permisos mínimos | localizado | `defense-architecture#security-controls`, `defense-architecture#zero-trust-authn-authz`, `defense-architecture#summary` |
| 3.3-03 | cuentas nominales | localizado | `attack-lifecycle-incident-response#attack-anatomy`, `defense-architecture#secure-architecture`, `defense-architecture#summary` (+4) |
| 3.3-04 | segregación de funciones | localizado | `defense-architecture#secure-architecture`, `defense-architecture#summary` |
| 3.3-05 | onboarding | localizado | `defense-architecture#secure-architecture`, `defense-architecture#summary` |
| 3.3-06 | offboarding | localizado | `defense-architecture#secure-architecture`, `defense-architecture#summary`, `lab:integrity-backup` |
| 3.3-07 | revocación de credenciales | localizado | `defense-architecture#summary` |
| 3.3-08 | gestión de identidades IAM | localizado | `defense-architecture#secure-architecture` |
| 3.3-09 | **Defensa en profundidad** | localizado | `attack-lifecycle-incident-response#soc-glossary`, `defense-architecture#introduction`, `defense-architecture#secure-architecture` (+4) |
| 3.3-10 | seguridad perimetral | localizado | `defense-architecture#secure-architecture`, `defense-architecture#security-controls`, `network-models#osi-tcpip` |
| 3.3-11 | de red | localizado | `attack-lifecycle-incident-response#incident-response`, `computer-networks#introduction`, `computer-networks#network-types` (+33) |
| 3.3-12 | del sistema operativo | localizado | `defense-architecture#secure-architecture`, `pki-tls#x509-pki`, `social-engineering-malware#malware-extended` (+3) |
| 3.3-13 | de aplicaciones y protección de datos | localizado | `applied-cryptography#symmetric-asymmetric`, `defense-architecture#secure-architecture`, `network-models#osi-tcpip` (+5) |
| 3.3-14 | **Superficie de ataque** | localizado | `attack-lifecycle-incident-response#attack-anatomy`, `defense-architecture#introduction`, `defense-architecture#secure-architecture` (+5) |
| 3.3-15 | puertos | localizado | `computer-networks#network-types`, `computer-networks#virtualbox-network-modes`, `defense-architecture#secure-architecture` (+14) |
| 3.3-16 | servicios | localizado | `attack-lifecycle-incident-response#attack-anatomy`, `computer-networks#network-types`, `computer-networks#virtualbox-network-modes` (+24) |
| 3.3-17 | cuentas | localizado | `attack-lifecycle-incident-response#attack-anatomy`, `attack-lifecycle-incident-response#incident-response`, `defense-architecture#secure-architecture` (+14) |
| 3.3-18 | exposición de sistemas | localizado | `defense-architecture#secure-architecture` |
| 3.3-19 | reducción de vectores de ataque | localizado | `attack-lifecycle-incident-response#attack-anatomy`, `defense-architecture#introduction`, `defense-architecture#secure-architecture` (+5) — superficie de ataque |

## 3.4. Clasificación de medidas de seguridad

| Id | Elemento | Tipo | Ubicación / nota |
|:--|:--|:--|:--|
| 3.4-01 | Preventivas | localizado | `defense-architecture#introduction`, `defense-architecture#security-controls`, `defense-architecture#summary` (+4) |
| 3.4-02 | detectivas y correctivas | localizado | `defense-architecture#introduction`, `defense-architecture#security-controls`, `risk-resilience#technical-report` (+2) |
| 3.4-03 | **Firewall L3/L4 frente a WAF L7** | localizado | `defense-architecture#introduction` |
| 3.4-04 | diferencias | localizado | `ip-addressing#ipv6`, `proof-of-work#aceleracoin-workshop`, `social-engineering-malware#malware-extended` (+5) |
| 3.4-05 | funcionamiento | localizado | `roles-legal-framework#legal-framework`, `social-engineering-malware#introduction`, `social-engineering-malware#malware-taxonomy` (+2) |
| 3.4-06 | inspección | localizado | `defense-architecture#security-controls`, `network-models#layer-by-layer`, `pki-tls#introduction` (+2) |
| 3.4-07 | casos de uso | localizado | `applied-cryptography#hmac`, `risk-resilience#technical-report`, `roles-legal-framework#legal-framework` (+4) |
| 3.4-08 | SQL Injection | localizado | `attack-lifecycle-incident-response#soc-glossary`, `defense-architecture#security-controls`, `defense-architecture#summary` (+7) — inyección SQL |
| 3.4-09 | XSS | localizado | `defense-architecture#security-controls`, `network-models#osi-tcpip`, `network-models#layer-by-layer` (+2) |
| 3.4-10 | protección de APIs | localizado | `applied-cryptography#hmac`, `defense-architecture#secure-architecture`, `network-models#osi-tcpip` (+2) |
| 3.4-11 | **IDS frente a IPS** | localizado | `defense-architecture#introduction`, `defense-architecture#security-controls` |
| 3.4-12 | detección pasiva | localizado | `defense-architecture#security-controls` |
| 3.4-13 | prevención activa | localizado | `defense-architecture#security-controls` |
| 3.4-14 | monitorización | localizado | `defense-architecture#security-controls`, `roles-legal-framework#security-teams`, `social-engineering-malware#malware-extended` |
| 3.4-15 | bloqueo automático | localizado | `defense-architecture#security-controls` |
| 3.4-16 | arquitecturas de despliegue | localizado | `defense-architecture#introduction`, `defense-architecture#security-controls` |
| 3.4-17 | Diagramas de arquitectura defensiva | formato | indicación de presentación: diagramas SVG en la sección de medidas |

## 3.5. Modelos OSI y TCP/IP

| Id | Elemento | Tipo | Ubicación / nota |
|:--|:--|:--|:--|
| 3.5-01 | Las siete capas OSI y su correspondencia con las cuatro capas TCP/IP | localizado | `network-models#osi-tcpip` |
| 3.5-02 | Por capa | localizado | `defense-architecture#introduction`, `virtualization#containers` |
| 3.5-03 | nombre | localizado | `attack-lifecycle-incident-response#soc-glossary`, `computer-networks#network-types`, `computer-networks#virtualbox-network-modes` (+34) |
| 3.5-04 | función | localizado | `applied-cryptography#introduction`, `applied-cryptography#ssh-ed25519`, `applied-cryptography#summary` (+51) |
| 3.5-05 | protocolos | localizado | `attack-lifecycle-incident-response#attack-anatomy`, `network-models#introduction`, `network-models#osi-tcpip` (+2) |
| 3.5-06 | unidades de información | localizado | `network-models#introduction`, `network-models#osi-tcpip`, `network-models#layer-by-layer` (+1) |
| 3.5-07 | amenazas habituales | localizado | `network-models#layer-by-layer`, `security-fundamentals#cia-triad` |
| 3.5-08 | herramientas de diagnóstico y defensas aplicables | localizado | `network-models#layer-by-layer` |
| 3.5-09 | Protocolos | localizado | `attack-lifecycle-incident-response#attack-anatomy`, `network-models#introduction`, `network-models#osi-tcpip` (+2) |
| 3.5-10 | HTTP/HTTPS | localizado | `defense-architecture#security-controls`, `network-models#introduction`, `network-models#osi-tcpip` (+1) |
| 3.5-11 | DNS | localizado | `attack-lifecycle-incident-response#attack-anatomy`, `computer-networks#dual-homed`, `isolated-lab-opsec#limits` (+15) |
| 3.5-12 | SSH | localizado | `applied-cryptography#introduction`, `applied-cryptography#symmetric-asymmetric`, `applied-cryptography#digital-signature` (+25) |
| 3.5-13 | SMTP | localizado | `network-models#introduction`, `network-models#osi-tcpip`, `network-models#layer-by-layer` (+2) |
| 3.5-14 | TLS | localizado | `applied-cryptography#symmetric-asymmetric`, `applied-cryptography#digital-signature`, `applied-cryptography#summary` (+22) |
| 3.5-15 | TCP | localizado | `computer-networks#network-types`, `defense-architecture#introduction`, `defense-architecture#summary` (+16) |
| 3.5-16 | UDP | localizado | `computer-networks#network-types`, `network-diagnostics#connectivity`, `network-diagnostics#dns-resolution` (+4) |
| 3.5-17 | IPv4 | localizado | `ip-addressing#introduction`, `ip-addressing#ipv4`, `ip-addressing#ipv6` (+9) |
| 3.5-18 | IPv6 | localizado | `ip-addressing#introduction`, `ip-addressing#ipv6`, `ip-addressing#summary` (+7) |
| 3.5-19 | ICMP | localizado | `network-diagnostics#interfaces-routes`, `network-diagnostics#connectivity`, `network-diagnostics#summary` (+5) |
| 3.5-20 | IPsec | localizado | `applied-cryptography#symmetric-asymmetric`, `computer-networks#network-types`, `computer-networks#summary` (+4) |
| 3.5-21 | Ethernet | localizado | `computer-networks#introduction`, `computer-networks#network-types`, `computer-networks#virtualbox-network-modes` (+6) |
| 3.5-22 | Wi-Fi | localizado | `computer-networks#introduction`, `computer-networks#network-types`, `computer-networks#summary` (+6) |
| 3.5-23 | ARP | localizado | `attack-lifecycle-incident-response#attack-anatomy`, `defense-architecture#secure-architecture`, `isolated-lab-opsec#lab-threats` (+31) |
| 3.5-24 | MAC | localizado | `applied-cryptography#introduction`, `applied-cryptography#symmetric-asymmetric`, `applied-cryptography#hmac` (+58) |
| 3.5-25 | VLAN | localizado | `computer-networks#introduction`, `computer-networks#network-types`, `computer-networks#summary` (+8) |
| 3.5-26 | 802.1X | localizado | `computer-networks#network-types`, `defense-architecture#secure-architecture`, `network-models#introduction` (+4) |
| 3.5-27 | Tabla comparativa completa | localizado | `network-models#layer-by-layer` |

## 3.6. Gestión del riesgo

| Id | Elemento | Tipo | Ubicación / nota |
|:--|:--|:--|:--|
| 3.6-01 | Activo | localizado | `computer-networks#virtualbox-network-modes`, `isolated-lab-opsec#introduction`, `isolated-lab-opsec#pre-power-checklist` (+23) |
| 3.6-02 | amenaza | localizado | `network-models#introduction`, `network-models#layer-by-layer`, `pki-tls#introduction` (+12) |
| 3.6-03 | vulnerabilidad | localizado | `attack-lifecycle-incident-response#introduction`, `attack-lifecycle-incident-response#incident-response`, `attack-lifecycle-incident-response#soc-glossary` (+22) |
| 3.6-04 | riesgo inherente | localizado | `risk-resilience#introduction`, `risk-resilience#risk-management`, `risk-resilience#technical-report` (+1) |
| 3.6-05 | salvaguardas | localizado | `risk-resilience#risk-management`, `risk-resilience#technical-report`, `risk-resilience#summary` (+3) |
| 3.6-06 | riesgo residual | localizado | `risk-resilience#risk-management`, `risk-resilience#ransomware-scenarios`, `risk-resilience#technical-report` (+1) |
| 3.6-07 | Relación | localizado | `applied-cryptography#symmetric-asymmetric`, `applied-cryptography#summary`, `attack-lifecycle-incident-response#attack-anatomy` (+31) |
| 3.6-08 | Activo + Amenaza + Vulnerabilidad → Riesgo inherente → Salvaguardas → Riesgo residual | localizado | `risk-resilience#risk-management`, `risk-resilience#technical-report`, `risk-resilience#summary` |
| 3.6-09 | Probabilidad | localizado | `attack-lifecycle-incident-response#soc-glossary`, `proof-of-work#proof-of-work`, `risk-resilience#introduction` (+6) |
| 3.6-10 | impacto y mitigación | localizado | `attack-lifecycle-incident-response#incident-response`, `attack-lifecycle-incident-response#soc-glossary`, `risk-resilience#introduction` (+14) — impacto; mitigar |

## 3.7. Resiliencia ante ransomware

| Id | Elemento | Tipo | Ubicación / nota |
|:--|:--|:--|:--|
| 3.7-01 | Regla 3-2-1 | localizado | `risk-resilience#backups`, `risk-resilience#ransomware-resilience`, `risk-resilience#ransomware-scenarios` (+4) |
| 3.7-02 | regla 3-2-1-1-0 | localizado | `risk-resilience#ransomware-resilience`, `risk-resilience#ransomware-scenarios`, `risk-resilience#technical-report` (+2) |
| 3.7-03 | RPO | localizado | `applied-cryptography#hmac`, `attack-lifecycle-incident-response#introduction`, `attack-lifecycle-incident-response#soc-glossary` (+15) |
| 3.7-04 | RTO | localizado | `applied-cryptography#symmetric-asymmetric`, `applied-cryptography#hmac`, `applied-cryptography#summary` (+45) |
| 3.7-05 | copias offline | localizado | `lab:security-assessment-report` — offline |
| 3.7-06 | copias inmutables | localizado | `attack-lifecycle-incident-response#attack-anatomy`, `risk-resilience#ransomware-resilience`, `security-fundamentals#cia-triad` (+2) |
| 3.7-07 | Air-Gap | localizado | `risk-resilience#ransomware-resilience`, `risk-resilience#summary`, `lab:integrity-backup` |
| 3.7-08 | WORM | localizado | `pki-tls#post-quantum`, `risk-resilience#ransomware-resilience`, `risk-resilience#summary` (+8) |
| 3.7-09 | Hardened Repository | localizado | `risk-resilience#introduction`, `risk-resilience#ransomware-resilience`, `risk-resilience#summary` (+1) |
| 3.7-10 | S3 Object Lock | localizado | `risk-resilience#introduction`, `risk-resilience#ransomware-resilience`, `risk-resilience#ransomware-scenarios` (+2) |
| 3.7-11 | snapshots protegidos | localizado | `risk-resilience#introduction`, `risk-resilience#ransomware-scenarios`, `risk-resilience#summary` — instantáneas protegidas |
| 3.7-12 | ZFS/NAS | localizado | `risk-resilience#summary` |
| 3.7-13 | atributo `chattr +i` | localizado | `risk-resilience#ransomware-resilience` |
| 3.7-14 | diferencia entre sincronización y backup | localizado | `risk-resilience#ransomware-resilience`, `risk-resilience#summary`, `security-fundamentals#cia-triad` (+1) — sincronización copia |
| 3.7-15 | Por qué OneDrive | localizado | `risk-resilience#ransomware-resilience`, `risk-resilience#summary` |
| 3.7-16 | Google Drive | localizado | `risk-resilience#ransomware-resilience`, `risk-resilience#summary` |
| 3.7-17 | Dropbox no son por sí solos copias de seguridad | localizado | `risk-resilience#ransomware-resilience` |
| 3.7-18 | Escenarios de ransomware y recuperación | localizado | `risk-resilience#introduction`, `risk-resilience#ransomware-scenarios` |

## 4.1. Equipos profesionales de ciberseguridad

| Id | Elemento | Tipo | Ubicación / nota |
|:--|:--|:--|:--|
| 4.1-01 | Red Team | localizado | `attack-lifecycle-incident-response#soc-glossary`, `roles-legal-framework#security-teams`, `roles-legal-framework#summary` (+1) |
| 4.1-02 | Blue Team | localizado | `roles-legal-framework#security-teams`, `roles-legal-framework#summary`, `vulnerability-management#summary` |
| 4.1-03 | Purple Team | localizado | `attack-lifecycle-incident-response#attack-anatomy`, `roles-legal-framework#security-teams`, `roles-legal-framework#summary` |
| 4.1-04 | Yellow Team | localizado | `roles-legal-framework#security-teams`, `roles-legal-framework#summary` |
| 4.1-05 | SOC | localizado | `applied-cryptography#symmetric-asymmetric`, `attack-lifecycle-incident-response#introduction`, `attack-lifecycle-incident-response#attack-anatomy` (+21) |
| 4.1-06 | GRC | localizado | `roles-legal-framework#introduction`, `roles-legal-framework#security-teams`, `roles-legal-framework#summary` (+1) |
| 4.1-07 | auditoría | localizado | `defense-architecture#secure-architecture`, `ip-addressing#introduction`, `pki-tls#x509-pki` (+11) |
| 4.1-08 | funciones | localizado | `applied-cryptography#introduction`, `applied-cryptography#summary`, `attack-lifecycle-incident-response#incident-response` (+15) |
| 4.1-09 | responsabilidades | localizado | `roles-legal-framework#security-teams`, `security-fundamentals#cia-triad` |
| 4.1-10 | herramientas | localizado | `applied-cryptography#symmetric-asymmetric`, `attack-lifecycle-incident-response#attack-anatomy`, `attack-lifecycle-incident-response#incident-response` (+29) |
| 4.1-11 | objetivos y colaboración | localizado | `roles-legal-framework#security-teams` |
| 4.1-12 | Escenario en el que los equipos colaboran para descubrir | localizado | `attack-lifecycle-incident-response#attack-anatomy`, `attack-lifecycle-incident-response#summary`, `roles-legal-framework#introduction` (+2) — Purple |
| 4.1-13 | detectar | localizado | `attack-lifecycle-incident-response#introduction`, `attack-lifecycle-incident-response#attack-anatomy`, `attack-lifecycle-incident-response#incident-response` (+13) |
| 4.1-14 | contener y documentar un incidente | localizado | `attack-lifecycle-incident-response#soc-glossary`, `attack-lifecycle-incident-response#summary`, `lab:integrity-backup` — contener |
| 4.1-15 | El material original no desarrolla Yellow Team con el mismo detalle que los demás perfiles | localizado | `roles-legal-framework#security-teams` |

## 4.2. Marco legal español

| Id | Elemento | Tipo | Ubicación / nota |
|:--|:--|:--|:--|
| 4.2-01 | Código Penal art | localizado | `roles-legal-framework#legal-framework`, `roles-legal-framework#summary` |
| 4.2-02 | 197 bis y art | localizado | `roles-legal-framework#legal-framework`, `roles-legal-framework#summary` |
| 4.2-03 | RGPD | localizado | `risk-resilience#ransomware-scenarios`, `roles-legal-framework#introduction`, `roles-legal-framework#security-teams` (+4) |
| 4.2-04 | ENS | localizado | `applied-cryptography#introduction`, `applied-cryptography#symmetric-asymmetric`, `applied-cryptography#digital-signature` (+66) |
| 4.2-05 | ISO 27001 | localizado | `roles-legal-framework#security-teams`, `roles-legal-framework#legal-framework`, `roles-legal-framework#summary` |
| 4.2-06 | EU AI Act | localizado | `roles-legal-framework#legal-framework` |
| 4.2-07 | INCIBE-CERT | localizado | `risk-resilience#ransomware-scenarios`, `roles-legal-framework#legal-framework`, `roles-legal-framework#summary` (+3) |
| 4.2-08 | CCN-CERT | localizado | `roles-legal-framework#legal-framework`, `roles-legal-framework#summary` |
| 4.2-09 | AEPD | localizado | `attack-lifecycle-incident-response#incident-response`, `risk-resilience#risk-management`, `risk-resilience#ransomware-scenarios` (+3) |
| 4.2-10 | obligaciones de notificación de brechas | localizado | `roles-legal-framework#security-teams`, `roles-legal-framework#legal-framework` |
| 4.2-11 | Necesidad de autorización expresa antes de realizar pruebas ofensivas | localizado | `roles-legal-framework#introduction` — autorización por escrito |

## 4.3. Rules of Engagement (RoE)

| Id | Elemento | Tipo | Ubicación / nota |
|:--|:--|:--|:--|
| 4.3-01 | Cuatro elementos obligatorios | formato | indicación de estructura: la sección enumera los cuatro elementos |
| 4.3-02 | alcance exacto | localizado | `roles-legal-framework#rules-of-engagement`, `roles-legal-framework#summary` |
| 4.3-03 | IP | localizado | `applied-cryptography#introduction`, `applied-cryptography#symmetric-asymmetric`, `applied-cryptography#ssh-ed25519` (+97) |
| 4.3-04 | dominios y activos incluidos y excluidos | localizado | `attack-lifecycle-incident-response#incident-response`, `attack-lifecycle-incident-response#soc-glossary`, `network-models#protocols-reference` (+8) — dominios; excluidos |
| 4.3-05 | ventana temporal autorizada | localizado | `roles-legal-framework#rules-of-engagement` |
| 4.3-06 | técnicas permitidas y prohibidas | localizado | `roles-legal-framework#rules-of-engagement`, `roles-legal-framework#summary` |
| 4.3-07 | contacto de emergencia | localizado | `roles-legal-framework#introduction`, `roles-legal-framework#rules-of-engagement`, `roles-legal-framework#summary` |
| 4.3-08 | Ejemplos de autorización | localizado | `defense-architecture#zero-trust-authn-authz`, `isolated-lab-opsec#limits`, `pki-tls#mtls` (+4) |
| 4.3-09 | alcance | localizado | `attack-lifecycle-incident-response#attack-anatomy`, `attack-lifecycle-incident-response#incident-response`, `computer-networks#introduction` (+16) |
| 4.3-10 | exclusiones y documentación de auditorías | localizado | `roles-legal-framework#rules-of-engagement` |

## 4.4. Ingeniería social

| Id | Elemento | Tipo | Ubicación / nota |
|:--|:--|:--|:--|
| 4.4-01 | Phishing | localizado | `attack-lifecycle-incident-response#attack-anatomy`, `attack-lifecycle-incident-response#soc-glossary`, `defense-architecture#secure-architecture` (+13) |
| 4.4-02 | Spear Phishing | localizado | `attack-lifecycle-incident-response#attack-anatomy`, `social-engineering-malware#social-engineering`, `social-engineering-malware#summary` |
| 4.4-03 | Smishing | localizado | `social-engineering-malware#social-engineering`, `social-engineering-malware#summary` |
| 4.4-04 | Vishing | localizado | `social-engineering-malware#social-engineering`, `social-engineering-malware#summary` |
| 4.4-05 | Pretexting | localizado | `social-engineering-malware#social-engineering`, `social-engineering-malware#summary` |
| 4.4-06 | MFA Fatigue | localizado | `security-fundamentals#cia-triad`, `social-engineering-malware#social-engineering`, `social-engineering-malware#phishing-analysis` (+1) |
| 4.4-07 | suplantación de identidad | localizado | `social-engineering-malware#introduction`, `social-engineering-malware#social-engineering`, `social-engineering-malware#summary` |
| 4.4-08 | clonación de voz | localizado | `social-engineering-malware#introduction`, `social-engineering-malware#social-engineering`, `social-engineering-malware#summary` |
| 4.4-09 | manipulación psicológica | localizado | `hash-functions#md5-sha256`, `proof-of-work#introduction`, `roles-legal-framework#legal-framework` (+5) — manipulación |
| 4.4-10 | urgencia artificial | localizado | `social-engineering-malware#social-engineering`, `social-engineering-malware#summary` |
| 4.4-11 | autoridad percibida | localizado | `social-engineering-malware#social-engineering`, `social-engineering-malware#summary` |
| 4.4-12 | miedo a sanciones | localizado | `social-engineering-malware#social-engineering`, `social-engineering-malware#summary` |
| 4.4-13 | Defensas | localizado | `attack-lifecycle-incident-response#incident-response`, `defense-architecture#introduction`, `network-models#introduction` (+13) |
| 4.4-14 | verificación por segundo canal | localizado | `security-fundamentals#cia-triad`, `social-engineering-malware#social-engineering` |
| 4.4-15 | FIDO2 | localizado | `applied-cryptography#ssh-ed25519`, `security-fundamentals#cia-triad`, `social-engineering-malware#social-engineering` (+1) |
| 4.4-16 | WebAuthn | localizado | `security-fundamentals#cia-triad`, `social-engineering-malware#social-engineering`, `social-engineering-malware#summary` |
| 4.4-17 | emparejamiento numérico | localizado | `social-engineering-malware#social-engineering`, `social-engineering-malware#summary` — number matching |
| 4.4-18 | MFA resistente al phishing | localizado | `defense-architecture#secure-architecture`, `social-engineering-malware#social-engineering`, `social-engineering-malware#malware-taxonomy` |
| 4.4-19 | Ejemplos de detección y análisis | localizado | `attack-lifecycle-incident-response#incident-response`, `roles-legal-framework#security-teams`, `social-engineering-malware#introduction` (+3) |

## 4.5. Familias de malware

| Id | Elemento | Tipo | Ubicación / nota |
|:--|:--|:--|:--|
| 4.5-01 | Principales | localizado | `ip-addressing#introduction`, `pki-tls#x509-pki`, `pki-tls#post-quantum` (+4) |
| 4.5-02 | ransomware | localizado | `attack-lifecycle-incident-response#attack-anatomy`, `risk-resilience#introduction`, `risk-resilience#risk-management` (+16) |
| 4.5-03 | infostealer | localizado | `security-fundamentals#cia-triad`, `social-engineering-malware#malware-taxonomy`, `social-engineering-malware#malware-comparison` (+1) |
| 4.5-04 | spyware | localizado | `social-engineering-malware#malware-taxonomy`, `social-engineering-malware#malware-comparison`, `social-engineering-malware#summary` |
| 4.5-05 | troyanos | localizado | `social-engineering-malware#malware-taxonomy`, `social-engineering-malware#malware-extended`, `social-engineering-malware#malware-comparison` (+1) |
| 4.5-06 | RAT | localizado | `applied-cryptography#introduction`, `applied-cryptography#digital-signature`, `attack-lifecycle-incident-response#introduction` (+74) |
| 4.5-07 | worm | localizado | `pki-tls#post-quantum`, `risk-resilience#ransomware-resilience`, `risk-resilience#summary` (+8) |
| 4.5-08 | virus | localizado | `security-fundamentals#security-disciplines`, `social-engineering-malware#malware-taxonomy`, `social-engineering-malware#malware-extended` (+2) |
| 4.5-09 | Ampliadas | localizado | `social-engineering-malware#introduction`, `social-engineering-malware#malware-extended` |
| 4.5-10 | rootkits | localizado | `social-engineering-malware#malware-extended`, `social-engineering-malware#malware-comparison`, `social-engineering-malware#summary` |
| 4.5-11 | bootkits | localizado | `social-engineering-malware#malware-extended`, `social-engineering-malware#malware-comparison`, `social-engineering-malware#summary` |
| 4.5-12 | malware de firmware | localizado | `social-engineering-malware#malware-extended`, `social-engineering-malware#malware-comparison` |
| 4.5-13 | fileless malware | localizado | `social-engineering-malware#malware-extended`, `social-engineering-malware#malware-comparison` |
| 4.5-14 | Living off the Land | localizado | `social-engineering-malware#introduction`, `social-engineering-malware#malware-extended`, `social-engineering-malware#malware-comparison` (+1) |
| 4.5-15 | botnets | localizado | `social-engineering-malware#malware-extended`, `social-engineering-malware#malware-comparison`, `social-engineering-malware#summary` |
| 4.5-16 | wipers | localizado | `social-engineering-malware#malware-taxonomy`, `social-engineering-malware#malware-extended`, `social-engineering-malware#malware-comparison` (+1) |
| 4.5-17 | backdoors | localizado | `social-engineering-malware#malware-extended`, `social-engineering-malware#malware-comparison`, `social-engineering-malware#summary` (+2) |
| 4.5-18 | webshells | localizado | `social-engineering-malware#malware-extended` |
| 4.5-19 | cryptojackers | localizado | `social-engineering-malware#malware-extended`, `social-engineering-malware#malware-comparison`, `social-engineering-malware#summary` |
| 4.5-20 | adware | localizado | `social-engineering-malware#malware-extended`, `social-engineering-malware#malware-comparison`, `social-engineering-malware#summary` |
| 4.5-21 | scareware | localizado | `social-engineering-malware#malware-extended`, `social-engineering-malware#malware-comparison`, `social-engineering-malware#summary` |
| 4.5-22 | Por familia | localizado | `attack-lifecycle-incident-response#summary`, `hash-functions#md5-sha256`, `network-diagnostics#interfaces-routes` (+10) |
| 4.5-23 | definición | localizado | `applied-cryptography#summary`, `attack-lifecycle-incident-response#soc-glossary`, `computer-networks#summary` (+19) |
| 4.5-24 | funcionamiento | localizado | `roles-legal-framework#legal-framework`, `social-engineering-malware#introduction`, `social-engineering-malware#malware-taxonomy` (+2) |
| 4.5-25 | características | localizado | `social-engineering-malware#introduction`, `social-engineering-malware#malware-taxonomy`, `social-engineering-malware#malware-extended` (+1) |
| 4.5-26 | persistencia | localizado | `attack-lifecycle-incident-response#attack-anatomy`, `attack-lifecycle-incident-response#incident-response`, `risk-resilience#ransomware-scenarios` (+7) |
| 4.5-27 | impacto | localizado | `attack-lifecycle-incident-response#incident-response`, `attack-lifecycle-incident-response#soc-glossary`, `risk-resilience#introduction` (+14) |
| 4.5-28 | indicadores de compromiso | localizado | `social-engineering-malware#introduction`, `social-engineering-malware#malware-taxonomy`, `social-engineering-malware#malware-comparison` |
| 4.5-29 | detección | localizado | `attack-lifecycle-incident-response#attack-anatomy`, `attack-lifecycle-incident-response#incident-response`, `attack-lifecycle-incident-response#soc-glossary` (+10) |
| 4.5-30 | prevención y respuesta | localizado | `social-engineering-malware#introduction`, `social-engineering-malware#summary` |
| 4.5-31 | Tablas comparativas | localizado | `network-models#layer-by-layer`, `security-fundamentals#introduction`, `security-fundamentals#cia-triad` (+1) |

## 4.6. Gestión de vulnerabilidades

| Id | Elemento | Tipo | Ubicación / nota |
|:--|:--|:--|:--|
| 4.6-01 | **CVE** | localizado | `attack-lifecycle-incident-response#introduction`, `attack-lifecycle-incident-response#soc-glossary`, `attack-lifecycle-incident-response#summary` (+9) |
| 4.6-02 | identificador | localizado | `attack-lifecycle-incident-response#soc-glossary`, `computer-networks#network-types`, `hash-functions#hash-properties` (+8) |
| 4.6-03 | ejemplos | localizado | `defense-architecture#security-controls`, `hash-functions#encoding-hash-encryption`, `hash-functions#hash-properties` (+11) |
| 4.6-04 | NVD | localizado | `vulnerability-management#introduction`, `vulnerability-management#cve-cwe-cvss`, `vulnerability-management#summary` |
| 4.6-05 | INCIBE | localizado | `attack-lifecycle-incident-response#incident-response`, `attack-lifecycle-incident-response#summary`, `risk-resilience#ransomware-scenarios` (+5) |
| 4.6-06 | **CWE** | localizado | `attack-lifecycle-incident-response#introduction`, `attack-lifecycle-incident-response#soc-glossary`, `attack-lifecycle-incident-response#summary` (+4) |
| 4.6-07 | clasificación de debilidades | localizado | `vulnerability-management#cve-cwe-cvss` |
| 4.6-08 | CWE-89 | localizado | `attack-lifecycle-incident-response#soc-glossary`, `vulnerability-management#cve-cwe-cvss`, `vulnerability-management#summary` (+1) |
| 4.6-09 | CWE-78 | localizado | `vulnerability-management#cve-cwe-cvss`, `vulnerability-management#summary`, `lab:vulnerability-prioritization` |
| 4.6-10 | **CVSS** | localizado | `attack-lifecycle-incident-response#introduction`, `attack-lifecycle-incident-response#soc-glossary`, `attack-lifecycle-incident-response#summary` (+6) |
| 4.6-11 | v3.1 | localizado | `vulnerability-management#introduction`, `vulnerability-management#cve-cwe-cvss`, `vulnerability-management#prioritization` |
| 4.6-12 | v4.0 | localizado | `vulnerability-management#introduction`, `vulnerability-management#cve-cwe-cvss`, `vulnerability-management#prioritization` (+1) |
| 4.6-13 | métricas | localizado | `vulnerability-management#cve-cwe-cvss`, `lab:vulnerability-prioritization` |
| 4.6-14 | vectores | localizado | `lab:vulnerability-prioritization` |
| 4.6-15 | severidad | localizado | `vulnerability-management#cve-cwe-cvss`, `vulnerability-management#prioritization`, `lab:vulnerability-prioritization` |
| 4.6-16 | impacto CIA | localizado | `risk-resilience#introduction`, `risk-resilience#technical-report`, `risk-resilience#summary` (+2) |
| 4.6-17 | Ejemplo completo `CVSS | localizado | `attack-lifecycle-incident-response#soc-glossary`, `vulnerability-management#cve-cwe-cvss`, `vulnerability-management#supply-chain-sbom` |
| 4.6-18 | 3.1/AV | localizado | `vulnerability-management#cve-cwe-cvss`, `vulnerability-management#summary` |
| 4.6-19 | N/AC | localizado | `vulnerability-management#cve-cwe-cvss`, `vulnerability-management#summary` |
| 4.6-20 | L/PR | localizado | `vulnerability-management#cve-cwe-cvss`, `vulnerability-management#summary` |
| 4.6-21 | N/UI | localizado | `vulnerability-management#cve-cwe-cvss`, `vulnerability-management#summary` |
| 4.6-22 | N/S | localizado | `social-engineering-malware#malware-extended`, `vulnerability-management#cve-cwe-cvss`, `vulnerability-management#summary` (+1) |
| 4.6-23 | U/C | localizado | `vulnerability-management#cve-cwe-cvss`, `vulnerability-management#summary` |
| 4.6-24 | H/I | localizado | `applied-cryptography#ssh-ed25519`, `vulnerability-management#cve-cwe-cvss`, `vulnerability-management#summary` |
| 4.6-25 | H/A | localizado | `applied-cryptography#ssh-ed25519`, `applied-cryptography#summary`, `social-engineering-malware#malware-taxonomy` (+3) |
| 4.6-26 | H` | localizado | `applied-cryptography#introduction`, `applied-cryptography#symmetric-asymmetric`, `applied-cryptography#digital-signature` (+101) |
| 4.6-27 | componente a componente | localizado | `vulnerability-management#introduction`, `lab:security-assessment-report` |
| 4.6-28 | Comparación entre CVSS 3.1 y 4.0 | localizado | `vulnerability-management#cve-cwe-cvss`, `vulnerability-management#summary` — CVSS 4.0 |

## 4.7. Priorización real de vulnerabilidades

| Id | Elemento | Tipo | Ubicación / nota |
|:--|:--|:--|:--|
| 4.7-01 | CVSS | localizado | `attack-lifecycle-incident-response#introduction`, `attack-lifecycle-incident-response#soc-glossary`, `attack-lifecycle-incident-response#summary` (+6) |
| 4.7-02 | EPSS | localizado | `attack-lifecycle-incident-response#introduction`, `attack-lifecycle-incident-response#soc-glossary`, `attack-lifecycle-incident-response#summary` (+5) |
| 4.7-03 | CISA KEV | localizado | `vulnerability-management#introduction`, `vulnerability-management#cve-cwe-cvss`, `vulnerability-management#prioritization` (+2) |
| 4.7-04 | explotación activa | localizado | `attack-lifecycle-incident-response#soc-glossary`, `vulnerability-management#cve-cwe-cvss` |
| 4.7-05 | exposición del activo | localizado | `vulnerability-management#introduction`, `vulnerability-management#prioritization` |
| 4.7-06 | priorización de parches | localizado | `lab:vulnerability-prioritization` |
| 4.7-07 | Por qué una puntuación elevada no siempre se prioriza sobre una vulnerabilidad con explotación activa confirmada | localizado | `attack-lifecycle-incident-response#soc-glossary` — explotación activa confirmada |

## 4.8. Supply Chain Security y SBOM

| Id | Elemento | Tipo | Ubicación / nota |
|:--|:--|:--|:--|
| 4.8-01 | Ataques a la cadena de suministro | localizado | `vulnerability-management#introduction`, `vulnerability-management#supply-chain-sbom`, `vulnerability-management#summary` |
| 4.8-02 | dependencias | localizado | `attack-lifecycle-incident-response#soc-glossary`, `defense-architecture#secure-architecture`, `roles-legal-framework#security-teams` (+4) |
| 4.8-03 | librerías | localizado | `defense-architecture#secure-architecture`, `network-models#layer-by-layer` |
| 4.8-04 | paquetes npm | localizado | `vulnerability-management#supply-chain-sbom`, `lab:vulnerability-prioritization` |
| 4.8-05 | PyPI | localizado | `vulnerability-management#supply-chain-sbom`, `vulnerability-management#summary`, `lab:vulnerability-prioritization` |
| 4.8-06 | SBOM | localizado | `attack-lifecycle-incident-response#introduction`, `attack-lifecycle-incident-response#soc-glossary`, `attack-lifecycle-incident-response#summary` (+7) |
| 4.8-07 | inventario de componentes | localizado | `attack-lifecycle-incident-response#soc-glossary`, `vulnerability-management#summary` |
| 4.8-08 | vulnerabilidades heredadas | localizado | `vulnerability-management#supply-chain-sbom` |
| 4.8-09 | Caso XZ Utils | localizado | `vulnerability-management#introduction`, `vulnerability-management#supply-chain-sbom` |
| 4.8-10 | CVE-2024-3094 | localizado | `attack-lifecycle-incident-response#soc-glossary`, `social-engineering-malware#malware-extended`, `vulnerability-management#cve-cwe-cvss` (+3) |

## 4.9. Anatomía de un ataque

| Id | Elemento | Tipo | Ubicación / nota |
|:--|:--|:--|:--|
| 4.9-01 | Cyber Kill Chain y su relación con MITRE ATT&CK | localizado | `attack-lifecycle-incident-response#attack-anatomy` |
| 4.9-02 | reconocimiento | localizado | `attack-lifecycle-incident-response#attack-anatomy`, `attack-lifecycle-incident-response#summary`, `network-models#protocols-reference` |
| 4.9-03 | armamentización | localizado | `attack-lifecycle-incident-response#attack-anatomy`, `attack-lifecycle-incident-response#summary` |
| 4.9-04 | entrega | localizado | `attack-lifecycle-incident-response#attack-anatomy`, `attack-lifecycle-incident-response#summary`, `hash-functions#hash-console` (+6) |
| 4.9-05 | explotación | localizado | `attack-lifecycle-incident-response#attack-anatomy`, `attack-lifecycle-incident-response#soc-glossary`, `attack-lifecycle-incident-response#summary` (+4) |
| 4.9-06 | instalación | localizado | `applied-cryptography#ssh-ed25519`, `attack-lifecycle-incident-response#attack-anatomy`, `attack-lifecycle-incident-response#summary` (+7) |
| 4.9-07 | mando y control | localizado | `attack-lifecycle-incident-response#attack-anatomy`, `attack-lifecycle-incident-response#summary`, `roles-legal-framework#security-teams` (+4) |
| 4.9-08 | movimiento lateral | localizado | `attack-lifecycle-incident-response#attack-anatomy`, `attack-lifecycle-incident-response#summary`, `computer-networks#network-types` (+1) |
| 4.9-09 | acciones sobre el objetivo | localizado | `attack-lifecycle-incident-response#attack-anatomy`, `attack-lifecycle-incident-response#summary` |
| 4.9-10 | Tácticas | localizado | `attack-lifecycle-incident-response#introduction`, `attack-lifecycle-incident-response#attack-anatomy`, `attack-lifecycle-incident-response#summary` |
| 4.9-11 | técnicas y procedimientos | localizado | `attack-lifecycle-incident-response#introduction` |
| 4.9-12 | TTP | localizado | `applied-cryptography#hmac`, `attack-lifecycle-incident-response#introduction`, `attack-lifecycle-incident-response#attack-anatomy` (+29) |

## 4.10. Respuesta a incidentes

| Id | Elemento | Tipo | Ubicación / nota |
|:--|:--|:--|:--|
| 4.10-01 | Ciclo | localizado | `attack-lifecycle-incident-response#introduction`, `attack-lifecycle-incident-response#incident-response`, `attack-lifecycle-incident-response#summary` (+7) |
| 4.10-02 | preparación | localizado | `attack-lifecycle-incident-response#incident-response`, `attack-lifecycle-incident-response#summary`, `lab:practical-cryptography` (+6) |
| 4.10-03 | detección y análisis | localizado | `attack-lifecycle-incident-response#incident-response`, `attack-lifecycle-incident-response#summary`, `social-engineering-malware#introduction` (+1) |
| 4.10-04 | contención | localizado | `attack-lifecycle-incident-response#incident-response`, `attack-lifecycle-incident-response#summary`, `risk-resilience#risk-management` (+1) |
| 4.10-05 | erradicación y recuperación | localizado | `attack-lifecycle-incident-response#incident-response`, `attack-lifecycle-incident-response#summary` |
| 4.10-06 | lecciones aprendidas | localizado | `attack-lifecycle-incident-response#incident-response`, `attack-lifecycle-incident-response#summary`, `risk-resilience#ransomware-scenarios` |
| 4.10-07 | IOC | localizado | `attack-lifecycle-incident-response#introduction`, `attack-lifecycle-incident-response#attack-anatomy`, `attack-lifecycle-incident-response#incident-response` (+7) |
| 4.10-08 | evidencias | localizado | `attack-lifecycle-incident-response#introduction`, `attack-lifecycle-incident-response#incident-response`, `attack-lifecycle-incident-response#summary` (+10) |
| 4.10-09 | logs | localizado | `security-fundamentals#cia-triad`, `virtualization#virtualbox-files` |
| 4.10-10 | aislamiento | localizado | `attack-lifecycle-incident-response#introduction`, `attack-lifecycle-incident-response#incident-response`, `attack-lifecycle-incident-response#summary` (+11) |
| 4.10-11 | preservación de evidencias | localizado | `attack-lifecycle-incident-response#introduction`, `attack-lifecycle-incident-response#incident-response`, `attack-lifecycle-incident-response#summary` |
| 4.10-12 | restauración | localizado | `hash-functions#summary`, `isolated-lab-opsec#summary`, `risk-resilience#introduction` (+10) |
| 4.10-13 | informes postincidente | localizado | `attack-lifecycle-incident-response#attack-anatomy`, `attack-lifecycle-incident-response#incident-response`, `attack-lifecycle-incident-response#summary` — informe postincidente |

## 4.11. Glosario SOC

| Id | Elemento | Tipo | Ubicación / nota |
|:--|:--|:--|:--|
| 4.11-01 | SOC | localizado | `applied-cryptography#symmetric-asymmetric`, `attack-lifecycle-incident-response#introduction`, `attack-lifecycle-incident-response#attack-anatomy` (+21) |
| 4.11-02 | SIEM | localizado | `applied-cryptography#digital-signature`, `attack-lifecycle-incident-response#introduction`, `attack-lifecycle-incident-response#incident-response` (+25) |
| 4.11-03 | EDR | localizado | `attack-lifecycle-incident-response#introduction`, `attack-lifecycle-incident-response#attack-anatomy`, `attack-lifecycle-incident-response#incident-response` (+9) |
| 4.11-04 | XDR | localizado | `attack-lifecycle-incident-response#introduction`, `attack-lifecycle-incident-response#soc-glossary`, `attack-lifecycle-incident-response#summary` (+1) |
| 4.11-05 | IOC | localizado | `attack-lifecycle-incident-response#introduction`, `attack-lifecycle-incident-response#attack-anatomy`, `attack-lifecycle-incident-response#incident-response` (+7) |
| 4.11-06 | Zero-Day | localizado | `attack-lifecycle-incident-response#soc-glossary`, `attack-lifecycle-incident-response#summary` |
| 4.11-07 | RoE | localizado | `attack-lifecycle-incident-response#soc-glossary`, `attack-lifecycle-incident-response#summary`, `roles-legal-framework#introduction` (+3) |
| 4.11-08 | RTO | localizado | `applied-cryptography#symmetric-asymmetric`, `applied-cryptography#hmac`, `applied-cryptography#summary` (+45) |
| 4.11-09 | RPO | localizado | `applied-cryptography#hmac`, `attack-lifecycle-incident-response#introduction`, `attack-lifecycle-incident-response#soc-glossary` (+15) |
| 4.11-10 | C2 | localizado | `applied-cryptography#hmac`, `attack-lifecycle-incident-response#introduction`, `attack-lifecycle-incident-response#attack-anatomy` (+8) |
| 4.11-11 | TTP | localizado | `applied-cryptography#hmac`, `attack-lifecycle-incident-response#introduction`, `attack-lifecycle-incident-response#attack-anatomy` (+29) |
| 4.11-12 | CVE | localizado | `attack-lifecycle-incident-response#introduction`, `attack-lifecycle-incident-response#soc-glossary`, `attack-lifecycle-incident-response#summary` (+9) |
| 4.11-13 | CWE | localizado | `attack-lifecycle-incident-response#introduction`, `attack-lifecycle-incident-response#soc-glossary`, `attack-lifecycle-incident-response#summary` (+4) |
| 4.11-14 | CVSS | localizado | `attack-lifecycle-incident-response#introduction`, `attack-lifecycle-incident-response#soc-glossary`, `attack-lifecycle-incident-response#summary` (+6) |
| 4.11-15 | EPSS | localizado | `attack-lifecycle-incident-response#introduction`, `attack-lifecycle-incident-response#soc-glossary`, `attack-lifecycle-incident-response#summary` (+5) |
| 4.11-16 | KEV | localizado | `attack-lifecycle-incident-response#introduction`, `attack-lifecycle-incident-response#soc-glossary`, `attack-lifecycle-incident-response#summary` (+7) |
| 4.11-17 | SBOM | localizado | `attack-lifecycle-incident-response#introduction`, `attack-lifecycle-incident-response#soc-glossary`, `attack-lifecycle-incident-response#summary` (+7) |
| 4.11-18 | definición y explicación operativa | formato | indicación de presentación: cada término del glosario lleva definición y uso operativo |

## 5.1. Codificación, hash y cifrado

| Id | Elemento | Tipo | Ubicación / nota |
|:--|:--|:--|:--|
| 5.1-01 | Diferencias entre codificación | localizado | `proof-of-work#aceleracoin-workshop`, `lab:practical-cryptography` |
| 5.1-02 | hash y cifrado | localizado | `hash-functions#introduction`, `hash-functions#encoding-hash-encryption` |
| 5.1-03 | Base64 | localizado | `hash-functions#encoding-hash-encryption`, `hash-functions#password-storage`, `hash-functions#summary` (+3) |
| 5.1-04 | Hex | localizado | `applied-cryptography#hmac`, `hash-functions#encoding-hash-encryption`, `hash-functions#hash-properties` (+12) |
| 5.1-05 | URL encoding | localizado | `hash-functions#encoding-hash-encryption` |
| 5.1-06 | SHA-256 | localizado | `applied-cryptography#digital-signature`, `applied-cryptography#hmac`, `applied-cryptography#summary` (+27) |
| 5.1-07 | cifrado con clave | localizado | `applied-cryptography#introduction`, `applied-cryptography#symmetric-asymmetric`, `applied-cryptography#hmac` (+18) |
| 5.1-08 | Reversibilidad | localizado | `hash-functions#encoding-hash-encryption`, `hash-functions#summary`, `social-engineering-malware#malware-extended` (+1) — reversible |
| 5.1-09 | finalidad y propiedades | formato | indicación de presentación: tabla comparativa de las tres técnicas |

## 5.2. Funciones hash

| Id | Elemento | Tipo | Ubicación / nota |
|:--|:--|:--|:--|
| 5.2-01 | Cinco propiedades | localizado | `hash-functions#introduction`, `hash-functions#hash-properties` |
| 5.2-02 | determinismo | localizado | `hash-functions#hash-properties`, `hash-functions#summary` |
| 5.2-03 | longitud fija | localizado | `hash-functions#encoding-hash-encryption`, `hash-functions#hash-properties`, `hash-functions#summary` (+1) |
| 5.2-04 | efecto avalancha | localizado | `applied-cryptography#digital-signature`, `hash-functions#hash-properties`, `hash-functions#hash-console` (+7) |
| 5.2-05 | unidireccionalidad | localizado | `hash-functions#hash-properties`, `hash-functions#summary`, `proof-of-work#introduction` (+1) |
| 5.2-06 | resistencia a colisiones | localizado | `hash-functions#hash-properties`, `hash-functions#summary` |
| 5.2-07 | Ejemplos originales | localizado | `attack-lifecycle-incident-response#attack-anatomy`, `hash-functions#encoding-hash-encryption`, `ip-addressing#vlsm` (+9) |
| 5.2-08 | `Ciberseguridad` → `7dc44520181a8c617093d471b8d34cb88890205159fbf258f15eccd0504a2e9d` | localizado | `hash-functions#hash-properties` |
| 5.2-09 | `ciberseguridad` → `99c823f773917cb7bc439d9b75917de996e0c6c4741e676addace75057d1e277` | localizado | `hash-functions#hash-properties` |

## 5.3. MD5 frente a SHA-256

| Id | Elemento | Tipo | Ubicación / nota |
|:--|:--|:--|:--|
| 5.3-01 | Longitud | localizado | `applied-cryptography#hmac`, `applied-cryptography#summary`, `hash-functions#encoding-hash-encryption` (+4) |
| 5.3-02 | bits | localizado | `applied-cryptography#symmetric-asymmetric`, `applied-cryptography#ssh-ed25519`, `computer-networks#network-types` (+21) |
| 5.3-03 | colisiones | localizado | `hash-functions#hash-properties`, `hash-functions#md5-sha256`, `hash-functions#summary` (+1) |
| 5.3-04 | debilidades | localizado | `vulnerability-management#cve-cwe-cvss` |
| 5.3-05 | usos históricos | localizado | `hash-functions#md5-sha256` — Flame |
| 5.3-06 | aplicaciones actuales | localizado | `network-models#osi-tcpip`, `pki-tls#tls13`, `risk-resilience#risk-management` (+2) |
| 5.3-07 | verificación de integridad | localizado | `virtualization#virtualbox-files` |
| 5.3-08 | Checksum accidental frente a seguridad criptográfica | localizado | `hash-functions#md5-sha256` |

## 5.4. Práctica de hashes en consola

| Id | Elemento | Tipo | Ubicación / nota |
|:--|:--|:--|:--|
| 5.4-01 | Linux/Git Bash | localizado | `hash-functions#introduction`, `hash-functions#hash-console` — Git Bash |
| 5.4-02 | `echo -n "AceleradoraCiber2026" \| sha256sum` | localizado | `hash-functions#md5-sha256`, `hash-functions#hash-console` |
| 5.4-03 | `echo -n "AceleradoraCiber2026" \| md5sum` | localizado | `hash-functions#md5-sha256`, `hash-functions#hash-console` |
| 5.4-04 | `sha256sum evidencia.txt > checksums.sha256` | localizado | `hash-functions#hash-console` |
| 5.4-05 | `sha256sum -c checksums.sha256` | localizado | `hash-functions#hash-console`, `hash-functions#summary` |
| 5.4-06 | Windows PowerShell | localizado | `hash-functions#hash-console` |
| 5.4-07 | `Get-FileHash .\evidencia.txt -Algorithm SHA256` | localizado | `hash-functions#hash-console` |
| 5.4-08 | Por qué `echo -n` evita el salto de línea que cambia el hash | localizado | `hash-functions#hash-console`, `hash-functions#summary`, `proof-of-work#introduction` (+3) — echo -n salto de línea |

## 5.5. Salting y Pepper

| Id | Elemento | Tipo | Ubicación / nota |
|:--|:--|:--|:--|
| 5.5-01 | Salt | localizado | `applied-cryptography#symmetric-asymmetric`, `applied-cryptography#ssh-ed25519`, `attack-lifecycle-incident-response#attack-anatomy` (+19) |
| 5.5-02 | pepper | localizado | `hash-functions#introduction`, `hash-functions#password-storage`, `hash-functions#summary` (+1) |
| 5.5-03 | Rainbow Tables | localizado | `hash-functions#password-storage` |
| 5.5-04 | fuerza bruta | localizado | `applied-cryptography#ssh-ed25519`, `hash-functions#password-storage`, `network-models#layer-by-layer` (+4) |
| 5.5-05 | hash rápido frente a KDF | localizado | `hash-functions#password-storage` |
| 5.5-06 | Argon2id | localizado | `applied-cryptography#symmetric-asymmetric`, `hash-functions#introduction`, `hash-functions#password-storage` (+2) |
| 5.5-07 | bcrypt | localizado | `hash-functions#password-storage`, `hash-functions#summary` |
| 5.5-08 | scrypt | localizado | `hash-functions#password-storage`, `hash-functions#summary` |
| 5.5-09 | Ejemplo de dos usuarios con la misma contraseña y distintos salts | localizado | `hash-functions#password-storage` |
| 5.5-10 | Formato PHC `$argon2id$v=19$m=65536 | localizado | `hash-functions#password-storage` |
| 5.5-11 | t=3 | localizado | `hash-functions#password-storage` |
| 5.5-12 | p=4$<salt_aleatorio_base64>$<hash_resultante_base64>` | localizado | `hash-functions#password-storage` |
| 5.5-13 | Parámetros de memoria | localizado | `hash-functions#password-storage`, `social-engineering-malware#malware-extended` |
| 5.5-14 | tiempo y paralelismo | localizado | `hash-functions#password-storage` |
| 5.5-15 | comparación en tiempo constante | localizado | `applied-cryptography#summary`, `hash-functions#password-storage`, `hash-functions#summary` |

## 5.6. Criptografía simétrica y asimétrica

| Id | Elemento | Tipo | Ubicación / nota |
|:--|:--|:--|:--|
| 5.6-01 | Simétrica | localizado | `applied-cryptography#introduction`, `applied-cryptography#symmetric-asymmetric`, `applied-cryptography#summary` (+3) |
| 5.6-02 | misma clave | localizado | `applied-cryptography#symmetric-asymmetric`, `applied-cryptography#digital-signature`, `applied-cryptography#hmac` (+1) |
| 5.6-03 | AES | localizado | `applied-cryptography#introduction`, `applied-cryptography#symmetric-asymmetric`, `applied-cryptography#summary` (+14) |
| 5.6-04 | AES-256-GCM | localizado | `applied-cryptography#introduction`, `applied-cryptography#symmetric-asymmetric`, `applied-cryptography#summary` (+2) |
| 5.6-05 | ChaCha20 | localizado | `applied-cryptography#introduction`, `applied-cryptography#symmetric-asymmetric`, `applied-cryptography#summary` (+4) |
| 5.6-06 | Asimétrica | localizado | `applied-cryptography#introduction`, `applied-cryptography#symmetric-asymmetric`, `applied-cryptography#summary` (+3) |
| 5.6-07 | clave pública | localizado | `applied-cryptography#symmetric-asymmetric`, `applied-cryptography#digital-signature`, `applied-cryptography#ssh-ed25519` (+7) |
| 5.6-08 | clave privada | localizado | `applied-cryptography#symmetric-asymmetric`, `applied-cryptography#digital-signature`, `applied-cryptography#ssh-ed25519` (+8) |
| 5.6-09 | RSA | localizado | `applied-cryptography#introduction`, `applied-cryptography#symmetric-asymmetric`, `applied-cryptography#digital-signature` (+13) |
| 5.6-10 | X25519 | localizado | `applied-cryptography#introduction`, `applied-cryptography#symmetric-asymmetric`, `applied-cryptography#summary` (+3) |
| 5.6-11 | Ed25519 | localizado | `applied-cryptography#introduction`, `applied-cryptography#symmetric-asymmetric`, `applied-cryptography#digital-signature` (+10) |
| 5.6-12 | intercambio de claves | localizado | `applied-cryptography#symmetric-asymmetric`, `applied-cryptography#summary`, `pki-tls#tls13` (+1) |
| 5.6-13 | Cuándo se usa cada mecanismo | localizado | `applied-cryptography#symmetric-asymmetric` |

## 5.7. Firma digital

| Id | Elemento | Tipo | Ubicación / nota |
|:--|:--|:--|:--|
| 5.7-01 | Hash del documento | localizado | `applied-cryptography#digital-signature`, `applied-cryptography#summary` |
| 5.7-02 | firma con clave privada | localizado | `applied-cryptography#introduction`, `applied-cryptography#symmetric-asymmetric`, `applied-cryptography#digital-signature` (+9) |
| 5.7-03 | verificación con clave pública | localizado | `applied-cryptography#digital-signature`, `hash-functions#summary`, `pki-tls#introduction` (+5) |
| 5.7-04 | integridad | localizado | `applied-cryptography#symmetric-asymmetric`, `applied-cryptography#digital-signature`, `applied-cryptography#hmac` (+27) |
| 5.7-05 | autenticidad | localizado | `applied-cryptography#symmetric-asymmetric`, `applied-cryptography#digital-signature`, `applied-cryptography#hmac` (+7) |
| 5.7-06 | no repudio | localizado | `applied-cryptography#digital-signature`, `applied-cryptography#hmac`, `applied-cryptography#summary` (+4) |
| 5.7-07 | Ejemplo práctico de firma y verificación | localizado | `applied-cryptography#digital-signature`, `security-fundamentals#cia-triad` |

## 5.8. Certificados X.509 y PKI

| Id | Elemento | Tipo | Ubicación / nota |
|:--|:--|:--|:--|
| 5.8-01 | Certificados | localizado | `applied-cryptography#digital-signature`, `applied-cryptography#summary`, `defense-architecture#zero-trust-authn-authz` (+16) |
| 5.8-02 | autoridades de certificación | localizado | `applied-cryptography#digital-signature` |
| 5.8-03 | CA raíz | localizado | `pki-tls#introduction`, `pki-tls#x509-pki`, `pki-tls#summary` |
| 5.8-04 | cadena de confianza | localizado | `pki-tls#introduction`, `pki-tls#x509-pki`, `pki-tls#summary` (+1) |
| 5.8-05 | CN | localizado | `attack-lifecycle-incident-response#introduction`, `attack-lifecycle-incident-response#attack-anatomy`, `attack-lifecycle-incident-response#incident-response` (+31) |
| 5.8-06 | SAN | localizado | `applied-cryptography#symmetric-asymmetric`, `applied-cryptography#hmac`, `attack-lifecycle-incident-response#introduction` (+40) |
| 5.8-07 | OCSP | localizado | `pki-tls#x509-pki`, `pki-tls#summary` |
| 5.8-08 | CRL | localizado | `pki-tls#x509-pki`, `pki-tls#summary` |
| 5.8-09 | Let's Encrypt | localizado | `pki-tls#x509-pki`, `pki-tls#summary` |
| 5.8-10 | FNMT | localizado | `applied-cryptography#digital-signature`, `pki-tls#x509-pki`, `pki-tls#summary` (+1) |
| 5.8-11 | Las cuatro verificaciones de un certificado | localizado | `pki-tls#x509-pki` |
| 5.8-12 | coincidencia del dominio con SAN | localizado | `applied-cryptography#symmetric-asymmetric`, `applied-cryptography#hmac`, `attack-lifecycle-incident-response#introduction` (+40) — SAN |
| 5.8-13 | cadena de confianza | localizado | `pki-tls#introduction`, `pki-tls#x509-pki`, `pki-tls#summary` (+1) |
| 5.8-14 | vigencia temporal | localizado | `pki-tls#x509-pki` — notAfter |
| 5.8-15 | estado de revocación | localizado | `defense-architecture#secure-architecture`, `defense-architecture#summary`, `pki-tls#x509-pki` (+1) — revocación |

## 5.9. HTTPS y TLS

| Id | Elemento | Tipo | Ubicación / nota |
|:--|:--|:--|:--|
| 5.9-01 | TLS 1.3 | localizado | `applied-cryptography#symmetric-asymmetric`, `applied-cryptography#summary`, `pki-tls#introduction` (+4) |
| 5.9-02 | ECDHE | localizado | `applied-cryptography#symmetric-asymmetric`, `pki-tls#tls13`, `pki-tls#summary` |
| 5.9-03 | AES-GCM | localizado | `applied-cryptography#summary`, `computer-networks#network-types`, `pki-tls#tls13` (+1) |
| 5.9-04 | ChaCha20 | localizado | `applied-cryptography#introduction`, `applied-cryptography#symmetric-asymmetric`, `applied-cryptography#summary` (+4) |
| 5.9-05 | claves de sesión | localizado | `pki-tls#tls13` |
| 5.9-06 | cifrado híbrido | localizado | `applied-cryptography#symmetric-asymmetric`, `applied-cryptography#summary`, `pki-tls#tls13` |
| 5.9-07 | negociación criptográfica | localizado | `pki-tls#tls13` — ClientHello |
| 5.9-08 | Perfect Forward Secrecy | localizado | `pki-tls#tls13` |

## 5.10. SSH y Ed25519

| Id | Elemento | Tipo | Ubicación / nota |
|:--|:--|:--|:--|
| 5.10-01 | `ssh-keygen -t ed25519` | localizado | `applied-cryptography#ssh-ed25519`, `applied-cryptography#summary`, `lab:practical-cryptography` |
| 5.10-02 | clave privada | localizado | `applied-cryptography#symmetric-asymmetric`, `applied-cryptography#digital-signature`, `applied-cryptography#ssh-ed25519` (+8) |
| 5.10-03 | clave pública | localizado | `applied-cryptography#symmetric-asymmetric`, `applied-cryptography#digital-signature`, `applied-cryptography#ssh-ed25519` (+7) |
| 5.10-04 | archivo `.pub` | localizado | `applied-cryptography#ssh-ed25519`, `applied-cryptography#summary`, `lab:practical-cryptography` (+1) — .pub |
| 5.10-05 | `authorized_keys` | localizado | `applied-cryptography#ssh-ed25519`, `applied-cryptography#summary`, `defense-architecture#secure-architecture` (+4) |
| 5.10-06 | autenticación sin contraseña | localizado | `applied-cryptography#symmetric-asymmetric`, `applied-cryptography#ssh-ed25519`, `applied-cryptography#summary` (+11) |
| 5.10-07 | protección de claves privadas | localizado | `applied-cryptography#symmetric-asymmetric`, `security-fundamentals#information-states`, `security-fundamentals#cia-triad` |

## 5.11. HMAC-SHA256

| Id | Elemento | Tipo | Ubicación / nota |
|:--|:--|:--|:--|
| 5.11-01 | Diferencia frente a SHA-256 | localizado | `proof-of-work#aceleracoin-workshop`, `social-engineering-malware#malware-comparison`, `lab:practical-cryptography` (+3) |
| 5.11-02 | clave secreta compartida | localizado | `applied-cryptography#hmac`, `applied-cryptography#summary` |
| 5.11-03 | integridad | localizado | `applied-cryptography#symmetric-asymmetric`, `applied-cryptography#digital-signature`, `applied-cryptography#hmac` (+27) |
| 5.11-04 | autenticidad | localizado | `applied-cryptography#symmetric-asymmetric`, `applied-cryptography#digital-signature`, `applied-cryptography#hmac` (+7) |
| 5.11-05 | webhooks | localizado | `applied-cryptography#introduction`, `applied-cryptography#hmac`, `applied-cryptography#summary` |
| 5.11-06 | aplicaciones en APIs | localizado | `applied-cryptography#hmac`, `applied-cryptography#summary`, `defense-architecture#secure-architecture` (+7) |

## 5.12. mTLS

| Id | Elemento | Tipo | Ubicación / nota |
|:--|:--|:--|:--|
| 5.12-01 | TLS convencional | localizado | `pki-tls#mtls` |
| 5.12-02 | autenticación del servidor | localizado | `applied-cryptography#ssh-ed25519`, `applied-cryptography#summary`, `computer-networks#network-types` (+11) |
| 5.12-03 | autenticación mutua | localizado | `pki-tls#introduction`, `pki-tls#mtls` — mutuo |
| 5.12-04 | certificados de cliente | localizado | `pki-tls#introduction`, `pki-tls#x509-pki`, `pki-tls#tls13` (+3) |
| 5.12-05 | microservicios | localizado | `pki-tls#mtls`, `pki-tls#summary`, `virtualization#containers` |
| 5.12-06 | Zero Trust | localizado | `defense-architecture#introduction`, `defense-architecture#zero-trust-authn-authz`, `defense-architecture#summary` (+3) |

## 5.13. Criptografía postcuántica

| Id | Elemento | Tipo | Ubicación / nota |
|:--|:--|:--|:--|
| 5.13-01 | Algoritmo de Shor | localizado | `pki-tls#post-quantum` |
| 5.13-02 | algoritmo de Grover | localizado | `pki-tls#post-quantum` |
| 5.13-03 | riesgos para RSA | localizado | `pki-tls#post-quantum`, `pki-tls#summary` |
| 5.13-04 | Diffie-Hellman | localizado | `applied-cryptography#symmetric-asymmetric`, `pki-tls#tls13`, `pki-tls#post-quantum` |
| 5.13-05 | ECDSA | localizado | `applied-cryptography#symmetric-asymmetric`, `pki-tls#x509-pki`, `pki-tls#tls13` (+3) |
| 5.13-06 | Ed25519 | localizado | `applied-cryptography#introduction`, `applied-cryptography#symmetric-asymmetric`, `applied-cryptography#digital-signature` (+10) |
| 5.13-07 | AES-256 | localizado | `applied-cryptography#introduction`, `applied-cryptography#symmetric-asymmetric`, `applied-cryptography#summary` (+4) |
| 5.13-08 | SHA-256 | localizado | `applied-cryptography#digital-signature`, `applied-cryptography#hmac`, `applied-cryptography#summary` (+27) |
| 5.13-09 | SHA-3 | localizado | `hash-functions#encoding-hash-encryption`, `hash-functions#md5-sha256`, `pki-tls#tls13` (+1) |
| 5.13-10 | Harvest Now | localizado | `pki-tls#post-quantum`, `pki-tls#summary` |
| 5.13-11 | Decrypt Later | localizado | `pki-tls#post-quantum`, `pki-tls#summary` |
| 5.13-12 | ML-KEM/Kyber | localizado | `pki-tls#post-quantum`, `pki-tls#summary`, `lab:practical-cryptography` — ML-KEM; Kyber |
| 5.13-13 | ML-DSA/Dilithium | localizado | `pki-tls#post-quantum`, `pki-tls#summary`, `lab:practical-cryptography` — ML-DSA; Dilithium |
| 5.13-14 | intercambio híbrido X25519MLKEM768 | localizado | `pki-tls#summary` |
| 5.13-15 | Transición criptográfica y riesgos futuros | localizado | `pki-tls#introduction`, `pki-tls#post-quantum` — transición postcuántica |

## 5.14. Taller aceleraCOIN

| Id | Elemento | Tipo | Ubicación / nota |
|:--|:--|:--|:--|
| 5.14-01 | Práctica colaborativa de minería SHA-256 | localizado | `proof-of-work#introduction` — taller colaborativo aceleraCOIN |
| 5.14-02 | Proof of Work mediante EtherCalc | localizado | `proof-of-work#introduction` |
| 5.14-03 | hash | localizado | `applied-cryptography#introduction`, `applied-cryptography#digital-signature`, `applied-cryptography#hmac` (+35) |
| 5.14-04 | nonce | localizado | `proof-of-work#introduction`, `proof-of-work#hash-chain`, `proof-of-work#proof-of-work` (+3) |
| 5.14-05 | dificultad | localizado | `attack-lifecycle-incident-response#soc-glossary`, `proof-of-work#introduction`, `proof-of-work#hash-chain` (+6) |
| 5.14-06 | Proof of Work | localizado | `hash-functions#hash-properties`, `hash-functions#summary`, `proof-of-work#introduction` (+1) |
| 5.14-07 | verificación | localizado | `applied-cryptography#digital-signature`, `hash-functions#hash-console`, `hash-functions#summary` (+19) |
| 5.14-08 | competición colaborativa | externo | la competición entre el grupo se hace en la hoja compartida de clase (EtherCalc); la plataforma no tiene un espacio colaborativo. El tema explica el taller y el laboratorio reproduce el minado y la auditoría |

## 6.1. Fundamentos de virtualización

| Id | Elemento | Tipo | Ubicación / nota |
|:--|:--|:--|:--|
| 6.1-01 | Hipervisor | localizado | `isolated-lab-opsec#lab-threats`, `isolated-lab-opsec#limits`, `security-fundamentals#information-states` (+5) |
| 6.1-02 | VMM | localizado | `virtualization#virtualization-fundamentals`, `virtualization#summary` |
| 6.1-03 | Intel VT-x | localizado | `virtualization#virtualization-fundamentals`, `virtualization#summary` |
| 6.1-04 | AMD-V | localizado | `virtualization#virtualization-fundamentals`, `virtualization#summary` |
| 6.1-05 | hipervisores tipo 1 y tipo 2 | localizado | `virtualization#introduction`, `virtualization#virtualization-fundamentals`, `virtualization#containers` (+1) |
| 6.1-06 | VirtualBox | localizado | `computer-networks#introduction`, `computer-networks#virtualbox-network-modes`, `computer-networks#dual-homed` (+21) |
| 6.1-07 | VMware | localizado | `virtualization#virtualization-fundamentals`, `virtualization#virtualbox-files`, `virtualization#summary` |
| 6.1-08 | KVM | localizado | `virtualization#virtualization-fundamentals`, `virtualization#summary` |
| 6.1-09 | Proxmox VE | localizado | `virtualization#virtualization-fundamentals`, `virtualization#summary` |
| 6.1-10 | contenedores | localizado | `isolated-lab-opsec#five-controls`, `security-fundamentals#information-states`, `virtualization#virtualization-fundamentals` (+2) |

## 6.2. LXC, Incus y Docker

| Id | Elemento | Tipo | Ubicación / nota |
|:--|:--|:--|:--|
| 6.2-01 | LXC/Incus | localizado | `virtualization#introduction`, `virtualization#containers`, `virtualization#summary` |
| 6.2-02 | namespaces | localizado | `virtualization#containers`, `virtualization#summary` |
| 6.2-03 | cgroups | localizado | `virtualization#containers`, `virtualization#summary` |
| 6.2-04 | kernel compartido | localizado | `virtualization#containers` |
| 6.2-05 | aislamiento de procesos | localizado | `security-fundamentals#information-states` |
| 6.2-06 | red | localizado | `applied-cryptography#ssh-ed25519`, `applied-cryptography#hmac`, `applied-cryptography#summary` (+85) |
| 6.2-07 | usuarios | localizado | `computer-networks#network-types`, `defense-architecture#security-controls`, `hash-functions#password-storage` (+12) |
| 6.2-08 | sistema de archivos | localizado | `attack-lifecycle-incident-response#incident-response`, `social-engineering-malware#malware-taxonomy`, `lab:ubuntu-server-baseline` (+1) |
| 6.2-09 | systemd | localizado | `attack-lifecycle-incident-response#incident-response`, `network-diagnostics#connectivity`, `network-diagnostics#dns-resolution` (+7) |
| 6.2-10 | servidores Linux persistentes | localizado | `virtualization#containers` |
| 6.2-11 | Docker/OCI | localizado | `virtualization#summary` |
| 6.2-12 | imágenes | localizado | `hash-functions#hash-properties`, `virtualization#containers` |
| 6.2-13 | capas | localizado | `attack-lifecycle-incident-response#soc-glossary`, `defense-architecture#introduction`, `defense-architecture#secure-architecture` (+11) |
| 6.2-14 | Dockerfile | localizado | `virtualization#containers` |
| 6.2-15 | contenedores efímeros | localizado | `virtualization#containers`, `virtualization#summary` |
| 6.2-16 | microservicios | localizado | `pki-tls#mtls`, `pki-tls#summary`, `virtualization#containers` |
| 6.2-17 | portabilidad | localizado | `virtualization#containers` |
| 6.2-18 | Docker Compose | localizado | `virtualization#containers` |
| 6.2-19 | Podman | localizado | `virtualization#containers` |
| 6.2-20 | Comparativa técnica entre hipervisor tipo 1 | localizado | `virtualization#containers` |
| 6.2-21 | tipo 2 | localizado | `virtualization#introduction`, `virtualization#virtualization-fundamentals`, `virtualization#containers` (+1) |
| 6.2-22 | LXC | localizado | `virtualization#introduction`, `virtualization#virtualization-fundamentals`, `virtualization#containers` (+1) |
| 6.2-23 | Docker | localizado | `isolated-lab-opsec#five-controls`, `isolated-lab-opsec#summary`, `virtualization#introduction` (+3) |
| 6.2-24 | diferencias de aislamiento y riesgos de escape | localizado | `isolated-lab-opsec#lab-threats`, `isolated-lab-opsec#limits`, `isolated-lab-opsec#summary` (+14) — escape; aislamiento |
| 6.2-25 | Máquinas vulnerables y muestras desconocidas | localizado | `virtualization#introduction`, `virtualization#containers`, `virtualization#summary` |
| 6.2-26 | aislamiento mediante hipervisor | localizado | `isolated-lab-opsec#limits`, `security-fundamentals#information-states`, `virtualization#virtualization-fundamentals` (+1) |

## 6.3. VirtualBox y estructura de máquinas virtuales

| Id | Elemento | Tipo | Ubicación / nota |
|:--|:--|:--|:--|
| 6.3-01 | Archivos `.vbox` | localizado | `virtualization#virtualbox-files` |
| 6.3-02 | `.ovf` | localizado | `virtualization#introduction`, `virtualization#virtualbox-files`, `virtualization#summary` |
| 6.3-03 | `.ova` | localizado | `virtualization#introduction`, `virtualization#virtualbox-files`, `virtualization#summary` |
| 6.3-04 | discos `.vdi` | localizado | `virtualization#virtualbox-files`, `virtualization#summary` |
| 6.3-05 | XML | localizado | `network-models#layer-by-layer`, `virtualization#virtualbox-files`, `virtualization#summary` |
| 6.3-06 | configuración de hardware virtual | localizado | `virtualization#virtualization-fundamentals`, `virtualization#virtualbox-files` |
| 6.3-07 | adaptadores | localizado | `computer-networks#dual-homed`, `isolated-lab-opsec#five-controls`, `isolated-lab-opsec#pre-power-checklist` (+6) |
| 6.3-08 | direcciones MAC | localizado | `network-models#osi-tcpip`, `network-models#protocols-reference`, `virtualization#introduction` (+3) |

## 6.4. Snapshots

| Id | Elemento | Tipo | Ubicación / nota |
|:--|:--|:--|:--|
| 6.4-01 | Golden Snapshot | localizado | `isolated-lab-opsec#five-controls`, `isolated-lab-opsec#pre-power-checklist`, `isolated-lab-opsec#limits` (+5) |
| 6.4-02 | Copy-on-Write | localizado | `risk-resilience#ransomware-resilience`, `virtualization#snapshots`, `virtualization#summary` |
| 6.4-03 | discos diferenciales | localizado | `virtualization#virtualbox-files` |
| 6.4-04 | restauración | localizado | `hash-functions#summary`, `isolated-lab-opsec#summary`, `risk-resilience#introduction` (+10) |
| 6.4-05 | estados limpios | localizado | `virtualization#snapshots`, `virtualization#summary`, `lab:integrity-backup` |
| 6.4-06 | limitaciones | localizado | `virtualization#snapshots` |
| 6.4-07 | Snapshot frente a Backup | localizado | `virtualization#introduction`, `virtualization#snapshots`, `virtualization#summary` — no es una copia |

## 6.5. Direcciones MAC y problemas de red

| Id | Elemento | Tipo | Ubicación / nota |
|:--|:--|:--|:--|
| 6.5-01 | MAC duplicadas | localizado | `network-models#protocols-reference`, `virtualization#introduction`, `virtualization#summary` |
| 6.5-02 | importación de OVA | localizado | `virtualization#virtualbox-files` |
| 6.5-03 | regeneración de MAC | localizado | `virtualization#mac-network-problems`, `virtualization#summary`, `lab:ubuntu-server-baseline` — MAC nuevas |
| 6.5-04 | MAC Flapping | localizado | `virtualization#mac-network-problems`, `virtualization#summary` |
| 6.5-05 | tablas CAM | localizado | `computer-networks#network-types`, `network-models#layer-by-layer`, `virtualization#mac-network-problems` (+2) |
| 6.5-06 | DHCP | localizado | `computer-networks#virtualbox-network-modes`, `computer-networks#dual-homed`, `ip-addressing#ipv4` (+7) |
| 6.5-07 | colisiones de concesiones | localizado | `virtualization#mac-network-problems` — concesión |
| 6.5-08 | Casos de diagnóstico | localizado | `virtualization#mac-network-problems` |

## 6.6. Modos de red de VirtualBox

| Id | Elemento | Tipo | Ubicación / nota |
|:--|:--|:--|:--|
| 6.6-01 | Adaptador puente | localizado | `computer-networks#virtualbox-network-modes`, `lab:ubuntu-server-baseline` |
| 6.6-02 | NAT | localizado | `applied-cryptography#introduction`, `applied-cryptography#symmetric-asymmetric`, `applied-cryptography#digital-signature` (+73) |
| 6.6-03 | Red NAT | localizado | `computer-networks#virtualbox-network-modes`, `computer-networks#dual-homed`, `computer-networks#summary` (+2) |
| 6.6-04 | Red interna | localizado | `computer-networks#network-types`, `computer-networks#virtualbox-network-modes`, `computer-networks#summary` (+10) |
| 6.6-05 | Solo-anfitrión | localizado | `computer-networks#introduction`, `computer-networks#virtualbox-network-modes`, `computer-networks#dual-homed` (+9) |
| 6.6-06 | Matriz | localizado | `attack-lifecycle-incident-response#attack-anatomy`, `computer-networks#virtualbox-network-modes`, `risk-resilience#introduction` (+2) |
| 6.6-07 | VM → Host | localizado | `ip-addressing#ipv4`, `network-diagnostics#interfaces-routes`, `network-models#protocols-reference` (+3) |
| 6.6-08 | Host → VM | localizado | `ip-addressing#ipv4`, `network-diagnostics#interfaces-routes`, `network-models#protocols-reference` (+3) |
| 6.6-09 | VM ↔ VM | localizado | `computer-networks#virtualbox-network-modes` |
| 6.6-10 | VM → Internet | localizado | `computer-networks#virtualbox-network-modes` |
| 6.6-11 | exposición a LAN | localizado | `computer-networks#virtualbox-network-modes` |
| 6.6-12 | uso recomendado | localizado | `computer-networks#virtualbox-network-modes` |
| 6.6-13 | nivel de aislamiento | localizado | `attack-lifecycle-incident-response#introduction`, `isolated-lab-opsec#introduction` |
| 6.6-14 | Cuándo utilizar cada modo | localizado | `computer-networks#virtualbox-network-modes` — Cuándo usar cada modo |

## 6.7. Redes informáticas

| Id | Elemento | Tipo | Ubicación / nota |
|:--|:--|:--|:--|
| 6.7-01 | PAN | localizado | `applied-cryptography#digital-signature`, `computer-networks#introduction`, `computer-networks#network-types` (+23) |
| 6.7-02 | LAN | localizado | `applied-cryptography#symmetric-asymmetric`, `applied-cryptography#digital-signature`, `attack-lifecycle-incident-response#attack-anatomy` (+65) |
| 6.7-03 | WLAN | localizado | `computer-networks#introduction`, `computer-networks#network-types`, `computer-networks#summary` |
| 6.7-04 | MAN | localizado | `applied-cryptography#symmetric-asymmetric`, `applied-cryptography#digital-signature`, `applied-cryptography#ssh-ed25519` (+65) |
| 6.7-05 | WAN | localizado | `computer-networks#introduction`, `computer-networks#network-types`, `computer-networks#dual-homed` (+4) |
| 6.7-06 | VLAN | localizado | `computer-networks#introduction`, `computer-networks#network-types`, `computer-networks#summary` (+8) |
| 6.7-07 | DMZ | localizado | `computer-networks#introduction`, `computer-networks#network-types`, `computer-networks#summary` (+7) |
| 6.7-08 | VPN | localizado | `applied-cryptography#symmetric-asymmetric`, `applied-cryptography#summary`, `attack-lifecycle-incident-response#soc-glossary` (+18) |
| 6.7-09 | Ethernet | localizado | `computer-networks#introduction`, `computer-networks#network-types`, `computer-networks#virtualbox-network-modes` (+6) |
| 6.7-10 | Wi-Fi | localizado | `computer-networks#introduction`, `computer-networks#network-types`, `computer-networks#summary` (+6) |
| 6.7-11 | IEEE 802.3 | localizado | `computer-networks#network-types`, `computer-networks#summary`, `network-models#layer-by-layer` (+1) |
| 6.7-12 | IEEE 802.11 | localizado | `computer-networks#network-types`, `computer-networks#summary`, `network-models#layer-by-layer` (+1) |
| 6.7-13 | WPA2 | localizado | `computer-networks#introduction`, `computer-networks#network-types`, `computer-networks#summary` (+1) |
| 6.7-14 | WPA3 | localizado | `computer-networks#introduction`, `computer-networks#network-types`, `computer-networks#summary` (+3) |
| 6.7-15 | 802.1Q | localizado | `computer-networks#introduction`, `computer-networks#network-types`, `computer-networks#summary` (+2) |
| 6.7-16 | WireGuard | localizado | `applied-cryptography#symmetric-asymmetric`, `computer-networks#network-types`, `computer-networks#summary` (+3) |
| 6.7-17 | IPsec | localizado | `applied-cryptography#symmetric-asymmetric`, `computer-networks#network-types`, `computer-networks#summary` (+4) |
| 6.7-18 | OpenVPN | localizado | `computer-networks#network-types`, `computer-networks#summary` |

## 6.8. Arquitectura Dual-Homed

| Id | Elemento | Tipo | Ubicación / nota |
|:--|:--|:--|:--|
| 6.8-01 | Adaptador 1 NAT | localizado | `computer-networks#introduction`, `computer-networks#virtualbox-network-modes`, `computer-networks#dual-homed` (+8) |
| 6.8-02 | `eth0` | localizado | `computer-networks#dual-homed`, `computer-networks#summary`, `isolated-lab-opsec#pre-power-checklist` (+4) |
| 6.8-03 | salida a Internet | localizado | `computer-networks#virtualbox-network-modes`, `computer-networks#dual-homed`, `isolated-lab-opsec#limits` (+8) |
| 6.8-04 | gateway `10.0.2.2` | localizado | `computer-networks#dual-homed`, `computer-networks#summary`, `isolated-lab-opsec#pre-power-checklist` (+2) — 10.0.2.2 |
| 6.8-05 | actualización de herramientas | localizado | `hash-functions#md5-sha256`, `social-engineering-malware#malware-extended`, `lab:ubuntu-server-baseline` |
| 6.8-06 | Adaptador 2 Solo-Anfitrión | localizado | `computer-networks#introduction`, `computer-networks#dual-homed`, `isolated-lab-opsec#five-controls` (+3) |
| 6.8-07 | `eth1` | localizado | `computer-networks#dual-homed`, `computer-networks#summary`, `network-diagnostics#interfaces-routes` (+2) |
| 6.8-08 | red privada `192.168.56.0/24` | localizado | `computer-networks#dual-homed` |
| 6.8-09 | comunicación con dianas vulnerables | localizado | `computer-networks#virtualbox-network-modes`, `computer-networks#dual-homed`, `ip-addressing#ipv4` (+3) — dianas |
| 6.8-10 | sin salida WAN | localizado | `computer-networks#dual-homed` |
| 6.8-11 | Comprobar la tabla de rutas | localizado | `computer-networks#dual-homed`, `computer-networks#summary`, `network-diagnostics#interfaces-routes` (+4) |
| 6.8-12 | solo NAT proporciona la ruta por defecto | localizado | `computer-networks#dual-homed`, `computer-networks#summary`, `isolated-lab-opsec#pre-power-checklist` (+1) — ruta por defecto eth0 |

## 6.9. Herramientas de diagnóstico Linux

| Id | Elemento | Tipo | Ubicación / nota |
|:--|:--|:--|:--|
| 6.9-01 | `ip -brief address show` | localizado | `computer-networks#dual-homed`, `ip-addressing#ipv6`, `ip-addressing#summary` (+4) |
| 6.9-02 | `ip neigh` | localizado | `network-diagnostics#interfaces-routes`, `network-diagnostics#connectivity`, `network-diagnostics#summary` (+4) |
| 6.9-03 | `arp-scan --localnet` | localizado | `network-diagnostics#interfaces-routes`, `network-models#layer-by-layer`, `virtualization#mac-network-problems` |
| 6.9-04 | `sudo tcpdump -i eth1 -n` | localizado | `network-diagnostics#interfaces-routes` |
| 6.9-05 | `ip route show` | localizado | `computer-networks#dual-homed`, `computer-networks#summary`, `isolated-lab-opsec#pre-power-checklist` (+3) |
| 6.9-06 | `ping -c 3 8.8.8.8` | localizado | `network-diagnostics#interfaces-routes`, `network-diagnostics#connectivity` |
| 6.9-07 | `ping -c 3 google.com` | localizado | `network-diagnostics#interfaces-routes`, `network-diagnostics#connectivity` |
| 6.9-08 | `traceroute` | localizado | `network-diagnostics#introduction`, `network-diagnostics#connectivity`, `network-models#introduction` (+1) |
| 6.9-09 | `tracepath` | localizado | `network-diagnostics#introduction`, `network-diagnostics#connectivity`, `network-models#layer-by-layer` |
| 6.9-10 | `mtr` | localizado | `network-diagnostics#introduction`, `network-diagnostics#connectivity`, `network-models#layer-by-layer` |
| 6.9-11 | `nmap -sn 192.168.56.0/24` | localizado | `network-diagnostics#connectivity`, `lab:isolated-lab-kali-dc1` |
| 6.9-12 | `sudo ss -tulpn` | localizado | `defense-architecture#secure-architecture`, `network-diagnostics#connectivity` |
| 6.9-13 | `nc -zv IP PUERTO` | localizado | `network-diagnostics#connectivity`, `network-models#layer-by-layer` |
| 6.9-14 | `resolvectl status` | localizado | `network-diagnostics#dns-resolution`, `lab:ubuntu-server-baseline` |
| 6.9-15 | `getent hosts` | localizado | `network-diagnostics#interfaces-routes`, `network-diagnostics#dns-resolution`, `network-diagnostics#summary` (+2) |
| 6.9-16 | `dig` | localizado | `applied-cryptography#introduction`, `applied-cryptography#symmetric-asymmetric`, `applied-cryptography#digital-signature` (+47) |
| 6.9-17 | `host` | localizado | `applied-cryptography#ssh-ed25519`, `attack-lifecycle-incident-response#incident-response`, `computer-networks#virtualbox-network-modes` (+28) |
| 6.9-18 | `nslookup` | localizado | `network-diagnostics#introduction`, `network-diagnostics#dns-resolution`, `network-diagnostics#summary` (+1) |
| 6.9-19 | `curl -I` | localizado | `network-diagnostics#interfaces-routes`, `network-diagnostics#connectivity`, `network-diagnostics#summary` (+3) |
| 6.9-20 | `curl -v https | localizado | `network-diagnostics#connectivity` |
| 6.9-21 | Por comando | localizado | `isolated-lab-opsec#lab-threats` |
| 6.9-22 | finalidad | localizado | `network-diagnostics#interfaces-routes`, `network-diagnostics#connectivity`, `network-diagnostics#dns-resolution` |
| 6.9-23 | sintaxis | localizado | `applied-cryptography#ssh-ed25519`, `network-diagnostics#interfaces-routes`, `network-diagnostics#connectivity` (+1) |
| 6.9-24 | parámetros | localizado | `defense-architecture#security-controls`, `hash-functions#password-storage`, `network-diagnostics#interfaces-routes` (+2) |
| 6.9-25 | ejemplo | localizado | `applied-cryptography#symmetric-asymmetric`, `applied-cryptography#digital-signature`, `applied-cryptography#hmac` (+49) |
| 6.9-26 | resultado esperado | localizado | `isolated-lab-opsec#pre-power-checklist`, `network-diagnostics#interfaces-routes` |
| 6.9-27 | interpretación | localizado | `network-diagnostics#interfaces-routes`, `network-diagnostics#connectivity`, `vulnerability-management#cve-cwe-cvss` |
| 6.9-28 | errores habituales y capa TCP/IP | localizado | `network-diagnostics#interfaces-routes`, `network-diagnostics#connectivity`, `network-diagnostics#dns-resolution` (+1) |
| 6.9-29 | Diferencia entre consultas DNS directas | localizado | `network-diagnostics#introduction`, `network-diagnostics#dns-resolution`, `network-diagnostics#summary` (+1) — getent dig |
| 6.9-30 | dig/host/nslookup | localizado | `applied-cryptography#introduction`, `applied-cryptography#symmetric-asymmetric`, `applied-cryptography#digital-signature` (+47) — dig; nslookup |
| 6.9-31 | resolución del sistema mediante getent | localizado | `network-diagnostics#introduction`, `network-diagnostics#dns-resolution`, `network-diagnostics#summary` (+1) |
| 6.9-32 | tiene en cuenta `/etc/hosts` | localizado | `network-diagnostics#introduction` |

## 6.10. Direccionamiento IPv4

| Id | Elemento | Tipo | Ubicación / nota |
|:--|:--|:--|:--|
| 6.10-01 | 32 bits | localizado | `ip-addressing#ipv4`, `ip-addressing#summary`, `network-models#protocols-reference` (+1) |
| 6.10-02 | octetos | localizado | `ip-addressing#ipv4`, `ip-addressing#summary` |
| 6.10-03 | máscaras | localizado | `ip-addressing#introduction`, `ip-addressing#ipv4`, `ip-addressing#subnetting` (+3) |
| 6.10-04 | CIDR | localizado | `ip-addressing#introduction`, `ip-addressing#ipv4`, `ip-addressing#subnetting` (+1) |
| 6.10-05 | clases históricas A | localizado | `ip-addressing#ipv4` |
| 6.10-06 | B | localizado | `applied-cryptography#introduction`, `applied-cryptography#symmetric-asymmetric`, `applied-cryptography#digital-signature` (+102) |
| 6.10-07 | C | localizado | `applied-cryptography#introduction`, `applied-cryptography#symmetric-asymmetric`, `applied-cryptography#digital-signature` (+102) |
| 6.10-08 | D | localizado | `applied-cryptography#introduction`, `applied-cryptography#symmetric-asymmetric`, `applied-cryptography#digital-signature` (+102) |
| 6.10-09 | E | localizado | `applied-cryptography#introduction`, `applied-cryptography#symmetric-asymmetric`, `applied-cryptography#digital-signature` (+102) |
| 6.10-10 | RFC 1918 | localizado | `ip-addressing#introduction`, `ip-addressing#ipv4`, `ip-addressing#ipv6` (+1) |
| 6.10-11 | direcciones públicas y privadas | localizado | `ip-addressing#ipv4`, `ip-addressing#ipv6`, `pki-tls#x509-pki` (+4) |
| 6.10-12 | loopback 127.0.0.0/8 | localizado | `ip-addressing#ipv4`, `ip-addressing#summary` |
| 6.10-13 | APIPA 169.254.0.0/16 | localizado | `ip-addressing#ipv4`, `ip-addressing#summary` |
| 6.10-14 | CGNAT 100.64.0.0/10 | localizado | `ip-addressing#ipv4`, `ip-addressing#summary` |
| 6.10-15 | multicast | localizado | `ip-addressing#introduction`, `ip-addressing#ipv4`, `ip-addressing#ipv6` (+2) — multidifusión |
| 6.10-16 | broadcast | localizado | `computer-networks#dual-homed`, `ip-addressing#ipv6`, `ip-addressing#subnetting` |
| 6.10-17 | IP pública | localizado | `ip-addressing#ipv4`, `ip-addressing#ipv6`, `isolated-lab-opsec#limits` (+1) |

## 6.11. Direccionamiento IPv6

| Id | Elemento | Tipo | Ubicación / nota |
|:--|:--|:--|:--|
| 6.11-01 | 128 bits | localizado | `applied-cryptography#symmetric-asymmetric`, `hash-functions#md5-sha256`, `hash-functions#summary` (+5) |
| 6.11-02 | representación hexadecimal | localizado | `hash-functions#hash-console` |
| 6.11-03 | compresión de direcciones | localizado | `ip-addressing#ipv6`, `network-models#layer-by-layer` |
| 6.11-04 | `fe80 | localizado | `computer-networks#dual-homed`, `ip-addressing#ipv6`, `ip-addressing#summary` (+1) |
| 6.11-05 | `fc00 | localizado | `ip-addressing#ipv6`, `ip-addressing#summary` |
| 6.11-06 | direcciones ULA | localizado | `ip-addressing#ipv6`, `ip-addressing#summary` |

## 6.12. CIDR y subnetting

| Id | Elemento | Tipo | Ubicación / nota |
|:--|:--|:--|:--|
| 6.12-01 | Prefijos | localizado | `ip-addressing#subnetting` |
| 6.12-02 | máscaras decimales | localizado | `ip-addressing#introduction`, `ip-addressing#ipv4` |
| 6.12-03 | bits de red | localizado | `ip-addressing#ipv4`, `ip-addressing#summary` |
| 6.12-04 | bits de host | localizado | `ip-addressing#subnetting`, `ip-addressing#vlsm` |
| 6.12-05 | direcciones útiles | localizado | `ip-addressing#introduction`, `ip-addressing#subnetting`, `ip-addressing#vlsm` (+1) |
| 6.12-06 | Network Address | localizado | `isolated-lab-opsec#pre-power-checklist`, `lab:isolated-lab-kali-dc1` |
| 6.12-07 | Broadcast | localizado | `computer-networks#dual-homed`, `ip-addressing#ipv6`, `ip-addressing#subnetting` |
| 6.12-08 | Ejercicios resueltos y para el alumnado | localizado | `ip-addressing#subnetting` — Ejercicios resueltos |

## 6.13. VLSM

| Id | Elemento | Tipo | Ubicación / nota |
|:--|:--|:--|:--|
| 6.13-01 | Variable Length Subnet Mask | localizado | `ip-addressing#vlsm` |
| 6.13-02 | diferencia frente a FLSM | localizado | `ip-addressing#vlsm` — FLSM frente a VLSM |
| 6.13-03 | asignación eficiente | localizado | `ip-addressing#introduction` — reparto eficiente |
| 6.13-04 | potencias de dos | localizado | `ip-addressing#vlsm`, `ip-addressing#summary`, `proof-of-work#proof-of-work` (+3) |
| 6.13-05 | ordenación de mayor a menor | localizado | `ip-addressing#vlsm`, `ip-addressing#summary` — de mayor a menor |
| 6.13-06 | prevención de solapamientos | localizado | `ip-addressing#summary` — sin solapes |
| 6.13-07 | Ejemplo original sobre 192.168.56.0/24 | localizado | `ip-addressing#vlsm`, `lab:isolated-lab-kali-dc1` |
| 6.13-08 | Usuarios/Aula 100 hosts → 192.168.56.0/25 | localizado | `ip-addressing#vlsm` — Usuarios / aula 100 192.168.56.0 |
| 6.13-09 | Servidores internos 45 → 192.168.56.128/26 | localizado | `ip-addressing#vlsm` — Servidores internos 45 192.168.56.128 |
| 6.13-10 | DMZ pública 10 → 192.168.56.192/28 | localizado | `ip-addressing#vlsm` — DMZ pública 10 192.168.56.192 |
| 6.13-11 | Enlace Router-FW 2 → 192.168.56.208/30 | localizado | `ip-addressing#vlsm` — Enlace router cortafuegos 192.168.56.208 |
| 6.13-12 | Máscaras | localizado | `ip-addressing#introduction`, `ip-addressing#ipv4`, `ip-addressing#subnetting` (+3) |
| 6.13-13 | rangos útiles y broadcasts | localizado | `ip-addressing#subnetting` |
| 6.13-14 | Recursos externos | localizado | `ip-addressing#vlsm` — visualsubnetcalc.com |
| 6.13-15 | visualsubnetcalc.com | localizado | `ip-addressing#vlsm` |
| 6.13-16 | vlsm-calc.net | localizado | `ip-addressing#vlsm` |

## 6.14. Subredes y configuración de VirtualBox

| Id | Elemento | Tipo | Ubicación / nota |
|:--|:--|:--|:--|
| 6.14-01 | NAT 10.0.2.0/24 | localizado | `computer-networks#virtualbox-network-modes`, `computer-networks#dual-homed`, `ip-addressing#ipv4` (+2) |
| 6.14-02 | gateway 10.0.2.2 | localizado | `computer-networks#dual-homed`, `computer-networks#summary`, `isolated-lab-opsec#pre-power-checklist` (+2) — 10.0.2.2 |
| 6.14-03 | DNS 10.0.2.3 | localizado | `computer-networks#dual-homed`, `network-diagnostics#dns-resolution` |
| 6.14-04 | IP habitual de la VM 10.0.2.15 | localizado | `computer-networks#dual-homed`, `network-diagnostics#interfaces-routes` |
| 6.14-05 | Solo-Anfitrión 192.168.56.0/24 | localizado | `computer-networks#dual-homed` |
| 6.14-06 | host 192.168.56.1 | localizado | `network-diagnostics#interfaces-routes`, `network-diagnostics#connectivity`, `lab:isolated-lab-kali-dc1` |
| 6.14-07 | DHCP 192.168.56.100 | localizado | `computer-networks#dual-homed`, `network-diagnostics#interfaces-routes`, `lab:isolated-lab-kali-dc1` |
| 6.14-08 | VM 192.168.56.101–200 | localizado | `computer-networks#dual-homed` |
| 6.14-09 | red .0 | localizado | `attack-lifecycle-incident-response#soc-glossary`, `computer-networks#network-types`, `computer-networks#dual-homed` (+30) |
| 6.14-10 | broadcast .255 | localizado | `ip-addressing#subnetting` |

## 6.15. Resolución local de nombres

| Id | Elemento | Tipo | Ubicación / nota |
|:--|:--|:--|:--|
| 6.15-01 | `/etc/hosts` | localizado | `network-diagnostics#introduction`, `network-diagnostics#dns-resolution`, `network-diagnostics#summary` (+2) |
| 6.15-02 | `/etc/nsswitch.conf` | localizado | `network-diagnostics#introduction`, `network-diagnostics#dns-resolution`, `network-diagnostics#summary` (+1) |
| 6.15-03 | orden `files dns` | localizado | `network-diagnostics#dns-resolution`, `network-diagnostics#summary` |
| 6.15-04 | `getent` | localizado | `network-diagnostics#introduction`, `network-diagnostics#interfaces-routes`, `network-diagnostics#dns-resolution` (+4) |
| 6.15-05 | `ping` | localizado | `computer-networks#network-types`, `isolated-lab-opsec#pre-power-checklist`, `isolated-lab-opsec#summary` (+16) |
| 6.15-06 | DNS | localizado | `attack-lifecycle-incident-response#attack-anatomy`, `computer-networks#dual-homed`, `isolated-lab-opsec#limits` (+15) |
| 6.15-07 | `srv-fia-nombre` | localizado | `network-diagnostics#dns-resolution` |
| 6.15-08 | `diana.lab.local` | localizado | `isolated-lab-opsec#pre-power-checklist`, `network-diagnostics#introduction`, `network-diagnostics#connectivity` (+2) |

## 6.16. OPSEC: seguridad obligatoria del laboratorio

| Id | Elemento | Tipo | Ubicación / nota |
|:--|:--|:--|:--|
| 6.16-01 | Cinco controles | localizado | `isolated-lab-opsec#introduction`, `isolated-lab-opsec#five-controls`, `isolated-lab-opsec#summary` (+1) |
| 6.16-02 | nunca conectar dianas vulnerables en modo puente | localizado | `isolated-lab-opsec#five-controls` — Nunca conectar una diana vulnerable en modo puente |
| 6.16-03 | `ip_forward` desactivado en el anfitrión Linux e ICS desactivado en Windows | localizado | `isolated-lab-opsec#five-controls`, `isolated-lab-opsec#pre-power-checklist`, `isolated-lab-opsec#summary` (+1) — ip_forward; Conexión compartida a Internet |
| 6.16-04 | modo promiscuo solo en los adaptadores que lo necesiten | localizado | `isolated-lab-opsec#five-controls` |
| 6.16-05 | arrastrar y soltar desactivado y carpetas compartidas restringidas | localizado | `isolated-lab-opsec#five-controls` |
| 6.16-06 | Golden Snapshots antes de las pruebas | localizado | `isolated-lab-opsec#five-controls`, `isolated-lab-opsec#summary` |
| 6.16-07 | VM Escape | localizado | `isolated-lab-opsec#lab-threats`, `isolated-lab-opsec#limits`, `isolated-lab-opsec#summary` (+2) |
| 6.16-08 | carpetas compartidas | localizado | `isolated-lab-opsec#lab-threats`, `isolated-lab-opsec#five-controls`, `isolated-lab-opsec#pre-power-checklist` (+4) |
| 6.16-09 | portapapeles | localizado | `isolated-lab-opsec#lab-threats`, `isolated-lab-opsec#five-controls`, `isolated-lab-opsec#pre-power-checklist` (+3) |
| 6.16-10 | USB | localizado | `isolated-lab-opsec#lab-threats`, `isolated-lab-opsec#pre-power-checklist`, `isolated-lab-opsec#summary` (+2) |
| 6.16-11 | controladores gráficos | localizado | `isolated-lab-opsec#lab-threats` |
| 6.16-12 | enrutamiento accidental | localizado | `isolated-lab-opsec#lab-threats`, `isolated-lab-opsec#summary`, `network-models#layer-by-layer` |
| 6.16-13 | sniffing L2 | localizado | `isolated-lab-opsec#lab-threats`, `isolated-lab-opsec#summary`, `network-diagnostics#summary` (+1) — sniffing |
| 6.16-14 | modo promiscuo | localizado | `computer-networks#summary`, `isolated-lab-opsec#lab-threats`, `isolated-lab-opsec#five-controls` (+5) |
| 6.16-15 | aislamiento de red | localizado | `attack-lifecycle-incident-response#incident-response`, `attack-lifecycle-incident-response#summary`, `computer-networks#virtualbox-network-modes` (+9) |
| 6.16-16 | Procedimientos verificables antes de encender una máquina vulnerable | localizado | `isolated-lab-opsec#introduction`, `isolated-lab-opsec#five-controls`, `isolated-lab-opsec#pre-power-checklist` (+5) — antes de encender |
| 6.16-17 | NAT + Solo-Anfitrión no es protección absoluta frente a malware activo | localizado | `isolated-lab-opsec#limits` |
| 6.16-18 | redes internas y aislamiento adicional | localizado | `isolated-lab-opsec#limits` |

## P1. Dictamen Técnico de CIA, Arquitectura de Defensas y Resiliencia

| Id | Elemento | Tipo | Ubicación / nota |
|:--|:--|:--|:--|
| P1-01 | Identificar activos | localizado | `computer-networks#virtualbox-network-modes`, `isolated-lab-opsec#introduction`, `isolated-lab-opsec#pre-power-checklist` (+21) |
| P1-02 | clasificar amenazas | localizado | `network-models#introduction`, `network-models#layer-by-layer`, `pki-tls#introduction` (+12) |
| P1-03 | identificar vulnerabilidades | localizado | `attack-lifecycle-incident-response#introduction`, `attack-lifecycle-incident-response#incident-response`, `attack-lifecycle-incident-response#soc-glossary` (+22) |
| P1-04 | aplicar CIA+ANT | localizado | `defense-architecture#introduction`, `defense-architecture#summary`, `network-models#introduction` (+3) |
| P1-05 | diseñar medidas preventivas | localizado | `defense-architecture#introduction`, `defense-architecture#security-controls`, `defense-architecture#summary` (+5) |
| P1-06 | detectivas y correctivas | localizado | `defense-architecture#introduction`, `defense-architecture#security-controls`, `risk-resilience#technical-report` (+2) |
| P1-07 | diseñar una arquitectura de defensa | localizado | `defense-architecture#introduction`, `defense-architecture#secure-architecture`, `defense-architecture#summary` (+11) |
| P1-08 | aplicar 3-2-1-1-0 | localizado | `defense-architecture#secure-architecture`, `risk-resilience#introduction`, `risk-resilience#ransomware-resilience` (+7) |
| P1-09 | definir RTO | localizado | `attack-lifecycle-incident-response#introduction`, `attack-lifecycle-incident-response#soc-glossary`, `attack-lifecycle-incident-response#summary` (+7) |
| P1-10 | RPO | localizado | `applied-cryptography#hmac`, `attack-lifecycle-incident-response#introduction`, `attack-lifecycle-incident-response#soc-glossary` (+15) |
| P1-11 | Entregable | localizado | `roles-legal-framework#rules-of-engagement` |
| P1-12 | dictamen técnico de seguridad | localizado | `risk-resilience#introduction`, `risk-resilience#technical-report`, `lab:security-assessment-report` |

## P2. Laboratorio de Criptografía Práctica

| Id | Elemento | Tipo | Ubicación / nota |
|:--|:--|:--|:--|
| P2-01 | Calcular hashes | localizado | `lab:aceleracoin-mining` |
| P2-02 | comparar MD5 | localizado | `hash-functions#introduction`, `hash-functions#encoding-hash-encryption`, `hash-functions#md5-sha256` (+4) |
| P2-03 | SHA-256 | localizado | `applied-cryptography#digital-signature`, `applied-cryptography#hmac`, `applied-cryptography#summary` (+27) |
| P2-04 | verificar integridad | localizado | `applied-cryptography#symmetric-asymmetric`, `applied-cryptography#digital-signature`, `applied-cryptography#hmac` (+27) |
| P2-05 | crear manifiestos de checksums | localizado | `hash-functions#hash-console` |
| P2-06 | comprender salt y pepper | localizado | `hash-functions#password-storage` |
| P2-07 | generar claves SSH | localizado | `applied-cryptography#introduction`, `applied-cryptography#symmetric-asymmetric`, `applied-cryptography#digital-signature` (+12) |
| P2-08 | examinar certificados | localizado | `applied-cryptography#digital-signature`, `applied-cryptography#summary`, `defense-architecture#secure-architecture` (+23) |
| P2-09 | comprender firmas digitales | localizado | `applied-cryptography#introduction`, `applied-cryptography#symmetric-asymmetric`, `applied-cryptography#digital-signature` (+10) |
| P2-10 | procedimientos Linux | localizado | `lab:practical-cryptography`, `lab:ubuntu-server-baseline`, `lab:isolated-lab-kali-dc1` (+1) |
| P2-11 | Windows | localizado | `applied-cryptography#ssh-ed25519`, `computer-networks#virtualbox-network-modes`, `hash-functions#hash-console` (+17) |
| P2-12 | Retos de la práctica | localizado | `hash-functions#introduction`, `hash-functions#hash-console`, `lab:practical-cryptography` |
| P2-13 | efecto avalancha y salto de línea | localizado | `lab:practical-cryptography` |
| P2-14 | `-n` | localizado | `applied-cryptography#hmac`, `attack-lifecycle-incident-response#incident-response`, `hash-functions#introduction` (+35) |
| P2-15 | transformación + MD5 frente a SHA-256 | localizado | `lab:practical-cryptography` — multicapa |
| P2-16 | CyberChef | localizado | `hash-functions#encoding-hash-encryption`, `network-models#layer-by-layer`, `lab:practical-cryptography` |
| P2-17 | From Base64 | localizado | `hash-functions#encoding-hash-encryption` |
| P2-18 | From Hex | localizado | `hash-functions#encoding-hash-encryption` |
| P2-19 | decodificación multicapa Base64 → Hex + SHA-256 | localizado | `lab:practical-cryptography` — multicapa |
| P2-20 | integridad de ficheros locales | localizado | `risk-resilience#ransomware-scenarios`, `vulnerability-management#cve-cwe-cvss`, `lab:integrity-backup` |
| P2-21 | `checksums.sha256` | localizado | `hash-functions#hash-console`, `hash-functions#summary` |
| P2-22 | OK → FAILED tras alterar un carácter | localizado | `hash-functions#hash-console`, `network-diagnostics#interfaces-routes`, `network-diagnostics#connectivity` (+4) — FAILED |
| P2-23 | verificación de la imagen oficial de Kali Linux para VirtualBox | localizado | `hash-functions#hash-console` |
| P2-24 | `.7z` | localizado | `hash-functions#hash-console`, `lab:practical-cryptography` |
| P2-25 | con Bash | localizado | `applied-cryptography#symmetric-asymmetric`, `applied-cryptography#digital-signature`, `applied-cryptography#ssh-ed25519` (+31) |
| P2-26 | PowerShell | localizado | `applied-cryptography#ssh-ed25519`, `attack-lifecycle-incident-response#attack-anatomy`, `attack-lifecycle-incident-response#soc-glossary` (+9) |
| P2-27 | certificado X.509 real | localizado | `lab:practical-cryptography` |
| P2-28 | sujeto CN/SAN | localizado | `pki-tls#x509-pki` — Subject Alternative Name |
| P2-29 | emisor | localizado | `applied-cryptography#symmetric-asymmetric`, `ip-addressing#ipv4`, `pki-tls#x509-pki` (+1) |
| P2-30 | algoritmo de firma | localizado | `pki-tls#x509-pki` |
| P2-31 | clave pública | localizado | `applied-cryptography#symmetric-asymmetric`, `applied-cryptography#digital-signature`, `applied-cryptography#ssh-ed25519` (+7) |
| P2-32 | validez | localizado | `pki-tls#x509-pki` |
| P2-33 | par SSH Ed25519 | localizado | `applied-cryptography#introduction`, `applied-cryptography#symmetric-asymmetric`, `applied-cryptography#digital-signature` (+3) |
| P2-34 | `clave_prueba` | localizado | `lab:practical-cryptography` |
| P2-35 | `clave_prueba.pub` | localizado | `lab:practical-cryptography` |
| P2-36 | `ssh-keygen -lf` | localizado | `applied-cryptography#ssh-ed25519`, `lab:practical-cryptography`, `lab:ubuntu-server-baseline` |
| P2-37 | bonus 6c | localizado | `network-models#protocols-reference`, `pki-tls#tls13`, `pki-tls#summary` — HSTS |
| P2-38 | cabecera HSTS y versión TLS en las DevTools | localizado | `network-models#protocols-reference`, `pki-tls#tls13`, `pki-tls#summary` (+1) — HSTS; herramientas de desarrollo |

## P3. Taller colaborativo aceleraCOIN

| Id | Elemento | Tipo | Ubicación / nota |
|:--|:--|:--|:--|
| P3-01 | Comprender SHA-256 | localizado | `applied-cryptography#digital-signature`, `applied-cryptography#hmac`, `applied-cryptography#summary` (+27) |
| P3-02 | experimentar con Proof of Work | localizado | `hash-functions#hash-properties`, `hash-functions#summary`, `proof-of-work#introduction` (+1) |
| P3-03 | analizar el nonce | localizado | `proof-of-work#introduction`, `proof-of-work#hash-chain`, `proof-of-work#proof-of-work` (+3) |
| P3-04 | comprobar la dificultad | localizado | `attack-lifecycle-incident-response#soc-glossary`, `proof-of-work#introduction`, `proof-of-work#hash-chain` (+6) |
| P3-05 | validar resultados | localizado | `applied-cryptography#symmetric-asymmetric`, `hash-functions#hash-properties`, `hash-functions#hash-console` (+14) |
| P3-06 | actividad colaborativa con EtherCalc | externo | hoja compartida de clase en EtherCalc, fuera de la plataforma; el escenario del laboratorio lo explica |
| P3-07 | Fases | localizado | `attack-lifecycle-incident-response#introduction`, `attack-lifecycle-incident-response#attack-anatomy`, `attack-lifecycle-incident-response#summary` (+3) |
| P3-08 | dirección pública | localizado | `ip-addressing#ipv4`, `proof-of-work#hash-chain`, `proof-of-work#aceleracoin-workshop` (+2) |
| P3-09 | bitaddress.org | localizado | `proof-of-work#aceleracoin-workshop`, `lab:aceleracoin-mining` |
| P3-10 | nunca la privada | localizado | `proof-of-work#aceleracoin-workshop` |
| P3-11 | verificación del bloque génesis y minado manual | localizado | `proof-of-work#introduction`, `proof-of-work#hash-chain`, `proof-of-work#aceleracoin-workshop` (+1) — génesis |
| P3-12 | andersbrownworth.com | localizado | `proof-of-work#aceleracoin-workshop` |
| P3-13 | cadena `NUM_BLOQUE\|HASH_ANTERIOR\|TRANSACCIONES\|NOMBRE\|DIRECCION\|NONCE` | localizado | `proof-of-work#hash-chain`, `proof-of-work#aceleracoin-workshop`, `proof-of-work#summary` (+1) |
| P3-14 | auditoría de inmutabilidad | localizado | `proof-of-work#introduction`, `proof-of-work#immutability-audit`, `proof-of-work#aceleracoin-workshop` (+1) |
| P3-15 | alterar un carácter de una transacción y ver el efecto en el bloque siguiente | localizado | `proof-of-work#introduction`, `proof-of-work#immutability-audit`, `proof-of-work#aceleracoin-workshop` (+1) — auditoría de inmutabilidad |
| P3-16 | minado automatizado en Python con dificultad `000` y `0000` | localizado | `proof-of-work#aceleracoin-workshop`, `lab:aceleracoin-mining` |
| P3-17 | intentos | localizado | `proof-of-work#proof-of-work`, `proof-of-work#immutability-audit`, `proof-of-work#aceleracoin-workshop` (+3) |
| P3-18 | tiempo y reflexión 16^n frente al Proof of Work real | localizado | `proof-of-work#introduction`, `proof-of-work#proof-of-work`, `proof-of-work#aceleracoin-workshop` (+2) — 16^n |

## P4. Laboratorio Base: Ubuntu Server en Red Puente

| Id | Elemento | Tipo | Ubicación / nota |
|:--|:--|:--|:--|
| P4-01 | Crear una VM Ubuntu Server | localizado | `lab:ubuntu-server-baseline` |
| P4-02 | configurar adaptador puente | localizado | `computer-networks#virtualbox-network-modes`, `computer-networks#summary`, `isolated-lab-opsec#five-controls` (+5) |
| P4-03 | configurar SSH | localizado | `applied-cryptography#introduction`, `applied-cryptography#symmetric-asymmetric`, `applied-cryptography#digital-signature` (+21) |
| P4-04 | auditoría inicial | localizado | `defense-architecture#secure-architecture`, `lab:ubuntu-server-baseline` |
| P4-05 | interfaces | localizado | `computer-networks#dual-homed`, `computer-networks#summary`, `defense-architecture#secure-architecture` (+7) |
| P4-06 | rutas | localizado | `computer-networks#dual-homed`, `computer-networks#summary`, `network-diagnostics#introduction` (+6) |
| P4-07 | puertos | localizado | `computer-networks#network-types`, `computer-networks#virtualbox-network-modes`, `defense-architecture#secure-architecture` (+14) |
| P4-08 | servicios | localizado | `attack-lifecycle-incident-response#attack-anatomy`, `computer-networks#network-types`, `computer-networks#virtualbox-network-modes` (+24) |
| P4-09 | configuración inicial segura | localizado | `applied-cryptography#ssh-ed25519`, `lab:ubuntu-server-baseline`, `defense-architecture#secure-architecture` — PermitRootLogin no; cuenta nominal |
| P4-10 | Apartados de la memoria | localizado | `attack-lifecycle-incident-response#incident-response`, `vulnerability-management#cve-cwe-cvss` |
| P4-11 | aprovisionamiento y red puente | localizado | `computer-networks#virtualbox-network-modes`, `lab:ubuntu-server-baseline` — Adaptador puente |
| P4-12 | política MAC al importar la OVA | localizado | `virtualization#mac-network-problems`, `lab:ubuntu-server-baseline` |
| P4-13 | IPv4 | localizado | `ip-addressing#introduction`, `ip-addressing#ipv4`, `ip-addressing#ipv6` (+9) |
| P4-14 | gateway | localizado | `network-models#protocols-reference` |
| P4-15 | DNS | localizado | `attack-lifecycle-incident-response#attack-anatomy`, `computer-networks#dual-homed`, `isolated-lab-opsec#limits` (+15) |
| P4-16 | `ping 8.8.8.8` y `ping google.com` | localizado | `network-diagnostics#interfaces-routes`, `network-diagnostics#connectivity`, `network-diagnostics#summary` (+1) |
| P4-17 | identidad | localizado | `attack-lifecycle-incident-response#soc-glossary`, `defense-architecture#introduction`, `defense-architecture#secure-architecture` (+11) |
| P4-18 | `srv-fia-nombre` | localizado | `network-diagnostics#dns-resolution` |
| P4-19 | cuenta nominal sudo | localizado | `defense-architecture#secure-architecture`, `lab:ubuntu-server-baseline` |
| P4-20 | NTP | localizado | `network-models#protocols-reference`, `proof-of-work#aceleracoin-workshop`, `security-fundamentals#cia-triad` |
| P4-21 | `timedatectl` | localizado | `lab:ubuntu-server-baseline` |
| P4-22 | comprobación cruzada TCP/22 desde el anfitrión | localizado | `network-diagnostics#connectivity`, `lab:ubuntu-server-baseline` — Test-NetConnection |
| P4-23 | `Test-NetConnection` / `nc -zv` | localizado | `network-diagnostics#connectivity` |
| P4-24 | huella SSH | localizado | `applied-cryptography#ssh-ed25519`, `network-diagnostics#dns-resolution`, `virtualization#mac-network-problems` (+2) |
| P4-25 | TOFU | localizado | `lab:ubuntu-server-baseline` |
| P4-26 | evidencias en `/var/log/auth.log` | localizado | `lab:ubuntu-server-baseline` |
| P4-27 | 2 `Failed password` + `Accepted password` | localizado | `lab:ubuntu-server-baseline` |
| P4-28 | `sshd -T` | localizado | `applied-cryptography#ssh-ed25519`, `lab:ubuntu-server-baseline` |
| P4-29 | actualizaciones APT y `/var/run/reboot-required` | localizado | `lab:ubuntu-server-baseline` |
| P4-30 | auditoría de recursos | localizado | `lab:ubuntu-server-baseline` — auditoria_inicial.sh |
| P4-31 | `df -hT /` | localizado | `lab:ubuntu-server-baseline` |
| P4-32 | `df -i /` | localizado | `lab:ubuntu-server-baseline` |
| P4-33 | `lsblk -f` | localizado | `lab:ubuntu-server-baseline` |
| P4-34 | agotamiento de inodos | localizado | `lab:ubuntu-server-baseline` — sin inodos |
| P4-35 | memoria `available` frente a `free` | localizado | `lab:ubuntu-server-baseline` |
| P4-36 | `ulimit -n` | localizado | `lab:ubuntu-server-baseline` |
| P4-37 | cuentas con shell | localizado | `defense-architecture#secure-architecture`, `lab:ubuntu-server-baseline` |
| P4-38 | `sudo ss -tulpn` | localizado | `defense-architecture#secure-architecture`, `network-diagnostics#connectivity` |
| P4-39 | `auditoria_inicial.sh` | localizado | `lab:ubuntu-server-baseline` |
| P4-40 | huellas SHA-256 | localizado | `lab:ubuntu-server-baseline` |
| P4-41 | `informe_inicial.sha256` | localizado | `lab:ubuntu-server-baseline` |
| P4-42 | `/etc/passwd` | localizado | `defense-architecture#secure-architecture`, `vulnerability-management#cve-cwe-cvss`, `lab:ubuntu-server-baseline` |
| P4-43 | `/etc/ssh/sshd_config` | localizado | `applied-cryptography#ssh-ed25519`, `lab:ubuntu-server-baseline` |
| P4-44 | Golden Snapshot | localizado | `isolated-lab-opsec#five-controls`, `isolated-lab-opsec#pre-power-checklist`, `isolated-lab-opsec#limits` (+5) |
| P4-45 | trazabilidad del entorno y uso de IA | localizado | `lab:ubuntu-server-baseline`, `lab:isolated-lab-kali-dc1` |

## P5. Laboratorio Aislado: NAT + Solo-Anfitrión con Kali Linux y DC-1

| Id | Elemento | Tipo | Ubicación / nota |
|:--|:--|:--|:--|
| P5-01 | Crear Kali Linux | localizado | `computer-networks#introduction`, `computer-networks#dual-homed`, `hash-functions#hash-console` (+6) |
| P5-02 | crear o importar DC-1 | localizado | `virtualization#introduction` |
| P5-03 | doble adaptador | localizado | `computer-networks#introduction`, `virtualization#summary` |
| P5-04 | NAT salida a Internet | localizado | `computer-networks#virtualbox-network-modes`, `computer-networks#dual-homed`, `isolated-lab-opsec#five-controls` (+6) |
| P5-05 | Solo-Anfitrión red privada | localizado | `computer-networks#virtualbox-network-modes`, `computer-networks#dual-homed`, `ip-addressing#ipv4` (+2) |
| P5-06 | comprobar IP | localizado | `isolated-lab-opsec#summary` |
| P5-07 | interfaces | localizado | `computer-networks#dual-homed`, `computer-networks#summary`, `defense-architecture#secure-architecture` (+7) |
| P5-08 | rutas | localizado | `computer-networks#dual-homed`, `computer-networks#summary`, `network-diagnostics#introduction` (+6) |
| P5-09 | conectividad | localizado | `computer-networks#summary`, `network-diagnostics#introduction`, `network-diagnostics#connectivity` (+1) |
| P5-10 | resolver nombres locales | localizado | `network-diagnostics#introduction`, `network-diagnostics#interfaces-routes`, `network-diagnostics#dns-resolution` (+3) |
| P5-11 | verificar aislamiento | localizado | `attack-lifecycle-incident-response#introduction`, `attack-lifecycle-incident-response#incident-response`, `attack-lifecycle-incident-response#summary` (+11) |
| P5-12 | snapshots limpios | localizado | `virtualization#snapshots`, `virtualization#summary` |
| P5-13 | La diana nunca expuesta a la LAN física ni a Internet | localizado | `computer-networks#virtualbox-network-modes`, `lab:isolated-lab-kali-dc1` |
| P5-14 | Apartados de la memoria | localizado | `attack-lifecycle-incident-response#incident-response`, `vulnerability-management#cve-cwe-cvss` |
| P5-15 | red Solo-Anfitrión | localizado | `computer-networks#dual-homed`, `isolated-lab-opsec#limits`, `isolated-lab-opsec#summary` (+1) |
| P5-16 | OPSEC en el anfitrión | localizado | `computer-networks#virtualbox-network-modes`, `computer-networks#summary`, `isolated-lab-opsec#introduction` (+5) |
| P5-17 | DHCP .101–.200 | localizado | `computer-networks#dual-homed`, `lab:isolated-lab-kali-dc1` |
| P5-18 | sin reenvío IP | localizado | `computer-networks#virtualbox-network-modes`, `computer-networks#dual-homed`, `computer-networks#summary` (+7) |
| P5-19 | carpetas de solo lectura | localizado | `isolated-lab-opsec#lab-threats`, `isolated-lab-opsec#five-controls`, `isolated-lab-opsec#summary` (+7) |
| P5-20 | Drag & Drop desactivado | localizado | `isolated-lab-opsec#lab-threats`, `isolated-lab-opsec#five-controls`, `isolated-lab-opsec#pre-power-checklist` (+2) — arrastrar y soltar |
| P5-21 | promiscuo solo en el adaptador 2 | localizado | `isolated-lab-opsec#pre-power-checklist`, `lab:isolated-lab-kali-dc1` |
| P5-22 | doble adaptador en Kali | localizado | `computer-networks#introduction` |
| P5-23 | `ip -brief address show` | localizado | `computer-networks#dual-homed`, `ip-addressing#ipv6`, `ip-addressing#summary` (+4) |
| P5-24 | `ip route show` | localizado | `computer-networks#dual-homed`, `computer-networks#summary`, `isolated-lab-opsec#pre-power-checklist` (+3) |
| P5-25 | descubrimiento de la diana | localizado | `network-diagnostics#connectivity`, `lab:isolated-lab-kali-dc1` |
| P5-26 | `arp-scan` / `nmap -sn` | localizado | `network-diagnostics#introduction`, `network-diagnostics#connectivity`, `network-models#layer-by-layer` (+1) |
| P5-27 | línea en `/etc/hosts` y triángulo de pruebas | localizado | `network-diagnostics#dns-resolution`, `lab:isolated-lab-kali-dc1`, `network-diagnostics#connectivity` — diana.lab.local diana; triángulo de pruebas |
| P5-28 | `ping`/`ip neigh` al anfitrión | localizado | `network-diagnostics#interfaces-routes`, `network-diagnostics#connectivity`, `network-diagnostics#summary` (+4) — ip neigh |
| P5-29 | `ping diana.lab.local` | localizado | `network-diagnostics#introduction` |
| P5-30 | `curl -I http | localizado | `network-diagnostics#connectivity` |
| P5-31 | //diana.lab.local` | localizado | `network-diagnostics#connectivity`, `lab:isolated-lab-kali-dc1` |
| P5-32 | `curl` a la WAN | localizado | `network-diagnostics#connectivity` — triángulo de pruebas |
| P5-33 | confinamiento de la diana | localizado | `isolated-lab-opsec#pre-power-checklist`, `isolated-lab-opsec#summary` |
| P5-34 | sin salida a Internet | localizado | `lab:practical-cryptography`, `lab:ubuntu-server-baseline`, `lab:isolated-lab-kali-dc1` (+4) |
| P5-35 | una única NIC Solo-Anfitrión | localizado | `computer-networks#dual-homed`, `computer-networks#summary`, `isolated-lab-opsec#five-controls` (+2) — un único adaptador |
| P5-36 | Golden Snapshots `Base_Red_Aislada` y análisis puente frente a Solo-Anfitrión y efecto de una ruta `default` errónea | localizado | `isolated-lab-opsec#five-controls`, `isolated-lab-opsec#pre-power-checklist`, `virtualization#snapshots` (+2) — Base_Red_Aislada; ruta por defecto errónea |
| P5-37 | trazabilidad del entorno y uso de IA | localizado | `lab:ubuntu-server-baseline`, `lab:isolated-lab-kali-dc1` |
