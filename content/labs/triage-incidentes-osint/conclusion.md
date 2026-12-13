Has hecho las tareas de preparación y primera respuesta de un equipo de
seguridad.

- **Taxonomía.** Clasificar con la taxonomía común permite comparar,
  notificar (a INCIBE-CERT o a CCN-CERT) y responder igual en todas las
  organizaciones. Hay que fijarse en qué ha pasado de verdad:
  - un correo que imita al banco es **fraude/phishing**;
  - si alguien usa ya una cuenta robada, es **intrusión** (compromiso de
    cuenta sin privilegios);
  - 800 intentos fallidos son un **intento de intrusión**;
  - el ransomware es **compromiso de la información** (modificación no
    autorizada);
  - Telnet expuesto no es todavía un incidente sino una **vulnerabilidad**
    (servicio con acceso potencial no deseado);
  - un servidor propio que sirve malware a terceros es **contenido dañino**
    (distribución de malware).
- **Precursor.** El escaneo con **Nikto** (312 peticiones en unos minutos,
  casi todas 404) anuncia un posible ataque: es **obtención de
  información** y un **precursor**. Hay que:
  - bloquear el origen;
  - comprobar que lo que encontró, como `/server-status` con respuesta 200,
    no sea explotable;
  - vigilar si vuelve.
- **OSINT de metadatos.** Los documentos públicos revelaban:
  - dos **nombres** de empleados (para *spear phishing*);
  - un **usuario** del dominio (`jgarcia`);
  - un **servidor de ficheros** interno (`\\SRV-FICH01`);
  - **Word 2013** y **LibreOffice 6.4**, ambos sin soporte.

  Antes de publicar hay que **limpiar los metadatos**, por ejemplo con
  `exiftool -all=` o con la opción de inspección de la suite ofimática, y
  recogerlo en la política de publicación.
- **Riesgo.** Con el modelo simplificado (impacto = valor × degradación;
  riesgo = impacto × frecuencia):
  - el mayor riesgo era el **phishing contra el correo** (11,2), por
    encima de la denegación de servicio de la web (9,6);
  - el doble factor y la formación lo bajan a **1,4**.

  MAGERIT y PILAR (CCN) hacen esto con escalas cualitativas, dependencias
  entre activos, dimensiones de seguridad (D-I-C-A-T) y madurez de las
  salvaguardas, pero la lógica es la misma: valor, degradación, frecuencia y
  salvaguarda.
