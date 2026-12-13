# G. Biblioteca transversal de conceptos

Fecha: 2026-12-11. Datos: `datos/conceptos-propuestos.json` (lista depurada de 144 términos con
apariciones por unidad en el texto de CETI), `datos/conceptos-candidatos.json` (887 candidatos
brutos), `datos/glosario-incibe.json` (290 términos del glosario de INCIBE incluido en
`Materiales/`). Generadores: `scripts/auditoria/conceptos_candidatos.py` y
`conceptos_propuestos.py`.

## 1. Estado actual

- **205 fichas en 15 categorías** (`content/concepts/*.json` + `library.json`). Cada ficha tiene:
  `id`, `name`, `level`, `definition`, `explanation`, `importance`, `related`, `tags`,
  `origin` (apartados de la clase) y `topics` (temas que lo tratan).
- Vista `/conceptos` con buscador, filtros por categoría y nivel, y fichas enlazadas a los temas.
  Las pruebas `tests/concepts.test.js`, `tests/e2e/06-concepts.test.js` y Playwright
  (`08-visual`, captura `concept-cve`) cubren la biblioteca.
- **Limitación estructural**: el test de procedencia exige que **todas** las fichas procedan
  de la clase del 2026-12-10 (`origin` ∈ apartados de la clase, `topics` ∈ los 7 temas de la
  clase) y prohíbe términos fuera de su alcance (RSA, ECC, Diffie-Hellman, PKI, curvas
  elípticas, modos de AES). Por eso, desde BRS07 en adelante, las unidades nuevas **no han
  podido añadir fichas**: términos como PKI, ASVS u OWASP Top 10 se explican en los temas
  pero no tienen ficha. Antes de ampliar la biblioteca hay que generalizar la procedencia:
  `origin` debe aceptar también referencias a unidades CETI (`ceti:BRS08#seccion`) y a temas
  de cualquier asignatura, y la lista de términos prohibidos debe aplicarse solo a las
  fichas que proceden de la clase.

## 2. Cobertura respecto a CETI

De los 144 términos depurados (los que de verdad aparecen como conceptos en los materiales y
sirven en varias unidades):

| Estado | Nº | Detalle |
|:--|--:|:--|
| Ya tienen ficha | 21 | phishing, ransomware, RAT, WAF, XSS, ARP spoofing, contenedor, MITRE ATT&CK, Cyber Kill Chain, CVSS, CVE, CWE, cadena de custodia, RGPD, ENS, XDR, IoC, CCN-CERT, IPsec, VPN, WPA3 |
| Aparecen en CETI y no tienen ficha | 113 | ver tabla 3 |
| Útiles pero no aparecen en CETI | 10 | llm, honeypot, aide, adb, selenium, suricata, dora, apktool/jadx, fail2ban, lynis |

Además, de los **290 términos del glosario de INCIBE** (2020) que está en los materiales, **74**
ya tienen ficha. El glosario es una fuente secundaria útil para redactar definiciones, pero no
determina qué entra: entra lo que usan las unidades.

## 3. Fichas que faltan (aparecen en CETI)

Entre paréntesis, apariciones en el texto de CETI (orientativo: cuenta menciones, incluidas
repeticiones).

| Categoría | Términos |
|:--|:--|
| Normativa y cumplimiento | eipd (484), nis2 (415), compliance-penal (180), lopdgdd (134), dpd (107), compliance-officer (72), ley-pic (63), privacidad-diseno (19), lssi (6) |
| Estándares y marcos | asvs (215), iso-27001 (201), sgsi (65), owasp-top-10 (57), une-19601 (40), iso-37301 / 19600 (34), iso-31000 (33), iso-37001 (26), iso-27002 (23), magerit (15), iso-22301 (14), rfc-3227 (9) |
| Organizaciones | owasp (426), csirt (101), cnpic (26), enisa (5) |
| Herramientas | elk-elastic (397), metasploit (259), snort (192), nmap (161), pilar (102), volatility (102), aircrack-ng (83), burp-suite (65), docker (52), john-the-ripper (47), nessus/openvas (32), hydra (30), hashcat (29), sqlmap (20), owasp-zap (18), wireshark (15), shodan (15), autopsy/sleuthkit (14), dvwa (13), yara (9), mobsf (8), ftk (7), splunk (6), wazuh/ossec (6), maltego (6), cellebrite (5), tcpdump (4), theharvester (4), frida (4), tor (2), jenkins (2), ansible (2) |
| Arquitectura | iot (90), ot-ics-scada (73), casb (40), cloud-modelos (39), nac (34), byod (19), mdm (18), dlp (17), ngfw (11), shadow-it (7) |
| Ataques | fuerza-bruta (80), pivoting (53), mitm (18), escalada-privilegios (15), ssrf (14), tablas-rainbow (12), csrf (9) |
| Forense | orden-volatilidad (34), informe-pericial (31), linea-temporal (25), imagen-forense (21), adquisicion-logica-fisica (13), jtag-chip-off (12), dfir (5), bloqueador-escritura (1) |
| Identidad | radius (43), otp (37), kerberos (19), sso (11), tacacs (10), oauth (9), ntlm (8) |
| Despliegue | control-versiones (33), devops (19), ci-cd (13), devsecops (9), kubernetes (6), chaos-engineering (3) |
| Aplicaciones | sandbox (38), csp (28), captcha (16), hsts (7) |
| Redes | snmp (21), ldap (17), nat (15), smb (11), rdp (6) |
| Operaciones | osint (24), hids (17), nids (7), soar (2), misp (1) |
| Criptografía | pki (30) |
| Amenazas | apt (6) |
| Fundamentos | deep-dark-web (9), ia (6) |

**Sobre LLM e IA**: CETI solo menciona la inteligencia artificial de pasada (6 apariciones,
ninguna sobre LLM). No se propone una ficha «LLM» hasta que haya un tema que la necesite
(por ejemplo, riesgos de los asistentes de código en PPS05 o el uso de LLM en el SOC);
«ia» puede entrar como ficha de fundamentos si un tema la explica.

## 4. Criterios para cada ficha nueva

1. Solo entra si al menos un tema publicado la usa y la enlaza (`topics`), y si su
   `origin` cita una unidad CETI o una sección real del tema.
2. Nivel coherente con el primer tema que la usa (Inicial / Intermedio / Avanzado).
3. Las herramientas se describen por su función (qué problema resuelven, cuándo usarlas, qué
   alternativa hay en el laboratorio si no está disponible: por ejemplo, Snort/Suricata no
   están en Debian 12 y el laboratorio de IDS deberá usar otra imagen).
4. Las ofensivas (Metasploit, Hydra, sqlmap…) se describen con su uso en auditorías
   autorizadas y con la contramedida correspondiente.
5. Se completa la relación `related` en ambos sentidos y se comprueba que el buscador las
   encuentra (ampliar `tests/concepts.test.js` con un inventario por unidad, igual que el de
   la clase).

## 5. Orden propuesto

1. Generalizar la procedencia en la plataforma (requisito previo; bloque 3 del plan).
2. Fichas de las unidades ya publicadas sin ficha (BRS07-09, PPS01-02): pki, radius, tacacs,
   kerberos, ldap, nac, otp, sso, ngfw, nids/hids, asvs, owasp, owasp-top-10, sandbox, csp,
   hsts, captcha, devops/devsecops, ci-cd, control-versiones, docker, sqlmap, fuerza-bruta,
   tablas-rainbow, iot, ot-ics-scada.
3. Con cada asignatura nueva, las de su bloque (forense con AFI, normativa con NDC, herramientas
   ofensivas con HE, CSIRT/ENISA/CNPIC/SOAR/MISP con IC).
