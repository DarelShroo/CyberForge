## Herramientas por fase

Casi todas son de código abierto y cambian con los años. Importa saber
**qué tipo** de herramienta se usa en cada fase y qué aporta, más que la
lista de nombres.

### Reconocimiento pasivo

Se reúne información de **fuentes públicas**, **sin comunicarse** con el
objetivo.

| Fuente | Qué se obtiene | Herramientas |
|---|---|---|
| Redes sociales | Contactos, intereses, tecnologías de la empresa | twitterscrapper, ultimate facebook scrapper, scrapedin |
| Aplicaciones colaborativas | Tecnologías, fragmentos de código, credenciales o API keys filtradas | pastehunter (Pastebin), githubscrapper |
| Buscadores | Búsquedas con operadores; sistemas expuestos | Google, Bing (búsqueda por IP), **Shodan** (servicios y versiones), Censys (certificados) |
| Whois | Titular de una IP o dominio, rangos de la empresa | whois, whois.domaintools.com |
| Email harvesting | Direcciones del personal | theHarvester |

Buscar en Pastebin o en Shodan es pasivo: se consulta a un tercero, no al
objetivo.

### Reconocimiento activo

Se **interactúa** con el objetivo, así que puede detectarse.

| Técnica | Qué da | Herramientas |
|---|---|---|
| Enumeración **DNS** | IP de hosts, servidores NS, MX y SOA; con una transferencia de zona mal configurada, todos los registros | dig, nslookup, **dnsrecon**, dnsenum (fuerza bruta de subdominios) |
| Enumeración **SMTP** | Cuentas de usuario con VRFY, EXPN y RCPT | smtp-user-enum |
| Enumeración **SNMP** | Configuración de dispositivos (y su modificación) con las comunidades por defecto public y private | onesixtyone, snmpwalk |
| Enumeración **SMB/NetBIOS** | Políticas de contraseñas, usuarios, grupos, equipos e ID | nbtscan, enum4linux, scripts de nmap |

dnsrecon es **activo**: consulta los servidores DNS del objetivo. Las
redes sociales son pasivas.

### Escaneo

| Tipo | Busca | Herramientas |
|---|---|---|
| **De red** | Direccionamiento y arquitectura | Wireshark y tcpdump (capturan, no escanean), arp-scan y netdiscover, nmap |
| **De servicios** | Puertos, servicios y versiones | nc (`-z` como escáner de puertos), **nmap**, Zenmap (interfaz gráfica) |
| **De vulnerabilidades** | Vulnerabilidades conocidas por producto y versión | nmap con scripts de la categoría `vuln` o vulscan, **Nessus**, **OpenVAS** |

> **Corrección al material.** Una autoevaluación de la unidad dice que
> arp-scan enumera equipos «sin interactuar». arp-scan **envía**
> peticiones ARP a cada dirección: es activo, aunque se quede en el
> segmento local. netdiscover sí tiene un modo pasivo (`-p`) que solo
> escucha.

nmap sirve para los tres tipos de escaneo:

```
nmap -sn 10.20.0.0/27 --exclude 10.20.0.4   # hosts vivos, sin tocar el excluido
nmap -sV -p- -iL hosts.txt -oX serv.xml     # todos los puertos TCP y sus versiones
nmap --script vuln -p 21,25 10.20.0.10      # scripts de detección de vulnerabilidades
```

Sin `-p-`, nmap solo mira los **1000 puertos** más habituales.

### Explotación

El objetivo es demostrar el riesgo **real** sobre la confidencialidad, la
integridad y la disponibilidad.

| Vector | Herramientas |
|---|---|
| Programa malintencionado (siempre con ingeniería social) | **msfvenom** (genera y ofusca payloads), shellter (los camufla en programas legítimos), **goPhish** (campañas de phishing) |
| Credenciales por defecto o débiles | **Patator**, **Medusa**, **Hydra** (fuerza bruta de login; Hydra también para comunidades SNMP) |
| Proxies de interceptación | **Burp**, **ZAP** (OWASP), Echo Mirage (Windows, cualquier protocolo) |
| Exploits públicos y pruebas de concepto | **Exploit-DB**, GitHub, **searchsploit** (copia local de Exploit-DB) |
| Frameworks | **Metasploit** (libre y comercial), **Cobalt Strike** (C2 comercial con payload «beacon») |

Wireshark no es una herramienta de fuerza bruta, ni goPhish (es de
phishing).

### Postexplotación

Usa los mismos vectores que la explotación, pero desde un primer sistema
comprometido: elevar privilegios, **pivotar** a la red interna y mantener
el acceso.

| Función | Herramientas |
|---|---|
| Shellcodes y payloads | msfvenom; **Meterpreter** (en memoria, extensible con DLL, se inyecta en procesos); **Beacon** de Cobalt Strike (configurable, se camufla en tráfico legítimo) |
| Elevación de privilegios | **PrivescCheck** (Windows, deja muchas trazas), **WinPEAS** (Windows), **LinPEAS** (Linux) |
| Extracción de información | **Mimikatz** (hashes, credenciales en claro y tickets de la RAM de Windows; pass the hash, golden ticket), **keyloggers** (pulsaciones de teclado) |

LinPEAS puede encontrar credenciales en scripts de configuración, pero no
en la memoria. Para eso está Mimikatz.

> En este curso las herramientas de explotación solo se usan en
> laboratorios propios o con autorización por escrito. Los laboratorios de
> CyberForge están aislados y no tienen salida a Internet.
