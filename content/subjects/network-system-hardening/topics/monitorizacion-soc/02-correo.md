## Seguridad del correo electrónico

El correo es uno de los **principales vectores de entrada**: con ingeniería
social, el usuario abre un adjunto, pulsa un enlace o entrega sus
credenciales. Las amenazas principales llegan por:

- **Enlaces maliciosos** en el cuerpo del mensaje.
- **Adjuntos** maliciosos: documentos ofimáticos con **macros**, ejecutables
  disfrazados (`factura.pdf.exe`), **comprimidos con contraseña**.
- **Remitentes suplantados** o de dominios maliciosos y campañas de
  desinformación.

Mecanismos de protección: filtrado de **enlaces** y de **ficheros** en el
servidor de correo, **limitar el reenvío automático** (fuga de información)
y **concienciación** de los usuarios.

### Protocolos y puertos

| Protocolo | Función | Puerto en claro | Puerto cifrado |
|:--|:--|:--|:--|
| **SMTP** | Envío y transferencia entre servidores | 25 (servidor a servidor) | 465 (**SMTPS**, TLS implícito) · 587 (envío del cliente con **STARTTLS**) |
| **POP3** | El cliente **descarga** los mensajes y por defecto se **borran** del servidor | 110 | **995** (POP3S) |
| **IMAP** | Los mensajes **permanecen en el servidor** y se sincronizan en varios dispositivos | 143 | **993** (IMAPS) |
| Webmail | Acceso por navegador | 80 | **443** (HTTPS) |

La información debe ir **cifrada en tránsito**: POP3S/IMAPS, envío por 465 o
587 con STARTTLS y webmail solo por HTTPS.

### Reglas de filtrado: las cabeceras

Para escribir reglas hay que conocer los **campos** de un correo. Las
**cabeceras** son lo más útil para diseñar filtros (remitente, servidores por
los que ha pasado, resultado de las comprobaciones de autenticación…), mucho
más que la firma del mensaje o el idioma.

```
Return-Path: <bounce@envios.ejemplo.net>          ← remitente del sobre (lo que mira SPF)
Received: from mx1.ejemplo.net (203.0.113.25) …     ← un salto por servidor, de abajo arriba
Authentication-Results: mx.acme.example;
    spf=fail smtp.mailfrom=envios.ejemplo.net;
    dkim=none; dmarc=fail header.from=banco.example
From: "Banco" <avisos@banco.example>               ← lo que ve el usuario (lo que protege DMARC)
Reply-To: soporte@otro-dominio.example
Subject: Su cuenta ha sido bloqueada
```

Señales de alarma: `From` y `Return-Path`/`Reply-To` de dominios distintos,
resultados `fail` en `Authentication-Results`, cadena `Received` que no
encaja con el dominio que dice ser.

**Reglas del caso de la unidad («correo seguro»):**

- **Listas blancas** de dominios confiables.
- **No** permitir adjuntos **ejecutables**.
- **No** permitir **comprimidos con contraseña**: el contenido cifrado **no
  puede ser analizado** por el antimalware del correo, y hay campañas que lo
  usan precisamente para evadirlo.
- Seguir los avisos de **campañas de phishing** (p. ej. los de la OSI/INCIBE)
  y crear **reglas temporales** asociadas a cada campaña (asunto, remitente,
  dominio de los enlaces).
- Otras habituales: marcar los correos **externos** con una etiqueta en el
  asunto, bloquear documentos con macros de origen externo, reescribir y
  analizar los enlaces en el momento del clic.

### SPF, DKIM y DMARC

Los tres se publican en el **DNS**: es el protocolo en el que se apoya la
autenticación del correo.

| Mecanismo | Qué comprueba | Dónde se publica |
|:--|:--|:--|
| **SPF** (*Sender Policy Framework*) | Que la **IP** del servidor que entrega el correo esté **autorizada** por el dominio del remitente del sobre | Registro TXT del dominio: `v=spf1 ip4:203.0.113.25 include:_spf.proveedor.example -all` |
| **DKIM** (*DomainKeys Identified Mail*) | Una **firma** con la clave **privada** del dominio que el destino valida con la clave **pública**: **autenticidad e integridad** del mensaje | TXT en `selector._domainkey.dominio` con la clave pública |
| **DMARC** | **Suma SPF y DKIM**: exige que al menos uno pase **y esté alineado** con el dominio del `From` visible, indica qué hacer si falla y pide **informes** | TXT en `_dmarc.dominio`: `v=DMARC1; p=quarantine; rua=mailto:dmarc@acme.example` |

- SPF: `-all` (rechazar lo no autorizado), `~all` (*softfail*: aceptar
  marcándolo), `?all` (neutral). Su punto débil es el **reenvío**: el
  mensaje reenviado llega desde una IP que el dominio original no autorizó.
- DKIM sobrevive al reenvío (la firma viaja con el mensaje) mientras no se
  modifique el contenido firmado.
- DMARC: política `p=none` (solo **monitorizar** y recibir informes),
  `quarantine` (a cuarentena) o `reject` (rechazar).

> **Matiz al material.** El material dice que «se debería configurar el SPF
> en modo monitor». SPF no tiene un modo monitor como tal: lo más parecido es
> `~all`. El despliegue gradual se hace con **DMARC**: primero `p=none` con
> informes (`rua`) para descubrir quién envía en nombre del dominio, después
> `quarantine` y por último `reject`.

```
$ dig +short TXT acme.example
"v=spf1 mx ip4:203.0.113.25 -all"
$ dig +short TXT _dmarc.acme.example
"v=DMARC1; p=reject; rua=mailto:dmarc@acme.example"
```

Ninguno de estos mecanismos es suficiente por sí solo: el usuario sigue
siendo decisivo, y la técnica tiene que ir **alineada con la concienciación**.

### Errores frecuentes

- Creer que SPF protege el `From` que ve el usuario: protege el remitente
  del **sobre**; quien lo relaciona con el `From` es DMARC.
- Publicar DMARC directamente en `reject` sin conocer todos los servicios
  legítimos que envían en nombre del dominio (CRM, boletines…).
- Permitir comprimidos cifrados «porque los usa un cliente».

> **Resumen.** Las amenazas llegan por enlaces, adjuntos y suplantación. Se
> cifra el tránsito (465/587, 993, 995, HTTPS), se filtra con reglas basadas
> en cabeceras y adjuntos, y se autentica el dominio con SPF, DKIM y DMARC,
> publicados en el DNS.
