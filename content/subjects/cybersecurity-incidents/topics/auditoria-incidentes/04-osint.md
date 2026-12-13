## OSINT: detección a través de fuentes abiertas

La **inteligencia de fuentes abiertas** (OSINT, *Open Source
Intelligence*) es el conocimiento obtenido de fuentes de acceso público:
- medios de comunicación;
- información de las Administraciones;
- foros, redes sociales, blogs y wikis;
- congresos y artículos;
- registros técnicos públicos (DNS, certificados, whois).

### Para qué se usa

- Conocer la **reputación** en línea de una persona o de una empresa.
- **Auditar** a una organización para evaluar su nivel de privacidad y de
  seguridad. Es lo primero que haría un atacante, y lo primero que debe
  hacer la propia organización.
- **Detectar incidentes** desde fuera: credenciales filtradas, menciones en
  foros, dominios parecidos registrados para hacer *phishing*.
- Estudios de mercado, sociológicos y de seguridad nacional.
- En el lado negativo, los delincuentes la usan para preparar **APT** y
  ***spear phishing***.

### El proceso OSINT

1. **Requisitos**: qué se quiere saber y para qué.
2. **Identificar las fuentes relevantes**: la información disponible es
   inabarcable, así que hay que acotarla.
3. **Adquisición** de la información.
4. **Procesamiento**: darle un formato que permita analizarla.
5. **Análisis**: relacionar datos de varios orígenes y buscar patrones para
   generar **inteligencia**.
6. **Presentación**: comunicarla de forma útil y comprensible.

Hay dos problemas principales:
- **demasiada información**: elegir mal las fuentes encarece y ralentiza el
  proceso;
- la **fiabilidad de las fuentes**: una mala fuente produce conclusiones
  erróneas o desinformación.

### Herramientas

| Tipo | Ejemplos | Qué aportan |
|---|---|---|
| **Buscadores** con operadores avanzados (*Google hacking* o *dorks*) | Google, Bing | `site:empresa.es filetype:pdf` y búsquedas de ficheros expuestos, paneles o errores |
| **Buscadores de dispositivos** | Shodan, Censys | Servicios expuestos con su versión: cámaras, PLC, Telnet, RDP |
| **Nombres de usuario** | NameCHK, Knowem (y hoy Sherlock, WhatsMyName) | En qué servicios existe un alias |
| **Imágenes** | TinEye, búsqueda inversa de Google | Dónde más aparece una imagen |
| **Metadatos** | Metagoofil, libextractor, exiftool, FOCA | Autores, usuarios, rutas internas, servidores y software de los documentos publicados |
| **Dominios** | DomainTools, Robtex, whois, DNS, certificados (crt.sh) | Subdominios, correo, proveedores, dominios en el mismo servidor |
| **Recolección automática** | theHarvester, recon-ng, SpiderFoot | Correos, subdominios y empleados desde muchas fuentes |
| **Análisis de relaciones** | Maltego, Palantir | Grafos de personas, empresas, dominios y documentos. Palantir trabaja para agencias de EE. UU. contra el terrorismo y el fraude |

GooScan, SiteDigger, OsintStalker y Cree.py, que cita el material, están
abandonados. theHarvester, recon-ng, SpiderFoot y Sherlock son sus
sustitutos habituales.

### OSINT de metadatos

Los documentos que una empresa publica suelen llevar en sus metadatos:
- **nombres** de empleados, útiles para dirigir un *phishing*;
- **usuarios** del dominio;
- **rutas UNC** que delatan servidores internos (`\\SRV-FICH01\…`);
- **versiones de software**, quizá sin soporte.

Se revisan con `exiftool`, o abriendo el DOCX, que es un ZIP, para leer
`docProps/core.xml`. Antes de publicar, se **limpian**: `exiftool -all=`, o
el inspector de documentos de la suite ofimática.

### Límites legales

Recoger información pública no lo permite todo. Tratar datos personales
está sometido al **RGPD**, con base jurídica, minimización y finalidad, y
acceder a sistemas aunque estén expuestos puede ser delito (art. 197 bis CP).
