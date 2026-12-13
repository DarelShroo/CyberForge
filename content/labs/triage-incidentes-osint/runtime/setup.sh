#!/usr/bin/env bash
# Estado inicial del laboratorio «La primera semana del analista» (IC02).
#
#  - /root/caso/eventos.txt: diez eventos notificados al equipo de seguridad
#    para clasificar con la taxonomía de INCIBE-CERT (/root/taxonomia.txt).
#  - /var/log/lab-web/access.log: registro del servidor web con tráfico
#    normal, un rastreador legítimo y un escáner de vulnerabilidades
#    (precursor).
#  - /srv/web/publico/: documentos que la empresa publica en su web, con
#    metadatos que revelan nombres, un usuario y un servidor internos y
#    software sin soporte (OSINT de metadatos, como Metagoofil).
#  - /root/caso/activos.csv y salvaguardas.csv: datos para un cálculo de
#    riesgo simplificado al estilo MAGERIT.
# Todo es ficticio. Huellas: /var/log/lab-ic02.
set -euo pipefail
source /labs/_common/base.sh
cf_reset_base

ESTADO=/var/log/lab-ic02
install -d -m 700 "$ESTADO" /root/caso
install -d -m 755 /var/log/lab-web /srv/web/publico

cat > /root/taxonomia.txt <<'X'
Taxonomía de referencia (INCIBE-CERT / Guía Nacional de Notificación y Gestión de Ciberincidentes)
Clasificación · Tipo de incidente

Contenido abusivo · SPAM | Delito de odio | Pornografía infantil, contenido sexual o violento inadecuado
Contenido dañino · Sistema infectado | Servidor C&C | Distribución de malware | Configuración de malware | Malware dominio DGA
Obtención de información · Escaneo de redes | Análisis de paquetes | Ingeniería social
Intento de intrusión · Explotación de vulnerabilidades conocidas | Intento de acceso con vulneración de credenciales | Ataque desconocido
Intrusión · Compromiso de cuenta con privilegios | Compromiso de cuenta sin privilegios | Compromiso de aplicaciones | Robo
Disponibilidad · DoS | DDoS | Sabotaje | Interrupciones
Compromiso de la información · Acceso no autorizado a información | Modificación no autorizada de información | Pérdida de datos | Fuga de información
Fraude · Uso no autorizado de recursos | Derechos de autor | Suplantación | Phishing
Vulnerabilidad · Criptografía débil | Amplificador DDoS | Servicios con acceso potencial no deseado | Revelación de información | Sistema vulnerable
Otros · Otros | APT | Ciberterrorismo | Daños informáticos PIC
X
cat > /root/caso/eventos.txt <<'X'
E01. 3.200 buzones de la empresa reciben el mismo correo comercial no solicitado de un remitente desconocido.
E02. El IDS alerta de que PC-CONTA-03 conecta cada 60 s con 45.133.1.20:8443, una dirección de una lista de servidores de mando y control.
E03. Un empleado de administración inicia sesión con su cuenta normal en el ERP desde un país donde la empresa no opera; el empleado niega haberlo hecho.
E04. El servidor de ficheros registra 800 intentos fallidos de inicio de sesión SSH en diez minutos desde una dirección externa.
E05. Los ficheros compartidos de contabilidad aparecen cifrados con la extensión .lock y una nota de rescate.
E06. La web corporativa deja de responder por una inundación de paquetes SYN procedente de miles de direcciones.
E07. Varios empleados reciben un correo que imita al banco de la empresa y enlaza a una página que pide usuario y contraseña.
E08. Desaparece un portátil del CPD tras un acceso sin autorizar registrado por la tarjeta de un visitante.
E09. Un escaneo externo muestra que el router de la delegación tiene Telnet accesible desde Internet.
E10. Un servidor de la empresa aparece alojando ejecutables maliciosos que se descargan desde campañas de correo de terceros.
X
python3 - "$ESTADO" <<'PY'
import json, random, sys
from datetime import datetime, timedelta
st = sys.argv[1]
r = random.Random(20261212)
t0 = datetime(2026, 12, 9, 7, 0, 0)
lines = []
paginas = ["/", "/productos", "/contacto", "/blog/ofertas-invierno", "/css/main.css", "/js/app.js", "/img/logo.png", "/servicios", "/empleo"]
uas = ["Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36",
       "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1",
       "Mozilla/5.0 (X11; Linux x86_64; rv:133.0) Gecko/20100101 Firefox/133.0"]
def fmt(t, ip, m, p, code, size, ua):
    return f'{ip} - - [{t.strftime("%d/%b/%Y:%H:%M:%S")} +0100] "{m} {p} HTTP/1.1" {code} {size} "-" "{ua}"'
ev = []
for i in range(420):
    t = t0 + timedelta(seconds=r.randint(0, 36000))
    ip = f"{r.choice([83, 88, 79, 90, 95])}.{r.randint(1, 254)}.{r.randint(1, 254)}.{r.randint(1, 254)}"
    ev.append((t, fmt(t, ip, "GET", r.choice(paginas), 200, r.randint(800, 40000), r.choice(uas))))
for i in range(60):
    t = t0 + timedelta(seconds=r.randint(0, 36000))
    ev.append((t, fmt(t, "66.249.66.%d" % r.choice([1, 12, 80]), "GET", r.choice(paginas), 200, r.randint(800, 40000), "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)")))
scan = ["/admin/", "/phpmyadmin/", "/.git/HEAD", "/wp-login.php", "/backup.zip", "/config.php.bak", "/server-status", "/cgi-bin/test.cgi", "/.env", "/login.jsp", "/manager/html", "/etc/passwd", "/index.php?page=../../etc/passwd", "/shell.php", "/test/", "/old/", "/db.sql"]
ts = t0 + timedelta(hours=3, minutes=12, seconds=5)
n = 0
for i in range(312):
    ts += timedelta(milliseconds=r.randint(150, 900))
    p = scan[i % len(scan)] if i % 3 else f"/{r.choice(['a','b','c','x','old','new','tmp','dev'])}{i}/"
    code = 200 if p == "/server-status" else (403 if p in ("/admin/", "/.git/HEAD") else 404)
    ev.append((ts, fmt(ts, "203.0.113.50", r.choice(["GET", "GET", "HEAD"]), p, code, r.randint(150, 600), "Mozilla/5.00 (Nikto/2.5.0) (Evasions:None) (Test:%06d)" % (i + 1))))
    n += 1
ev.sort(key=lambda x: x[0])
open("/var/log/lab-web/access.log", "w").write("\n".join(l for _, l in ev) + "\n")
json.dump({"ip": "203.0.113.50", "peticiones": n}, open(st + "/escaneo.json", "w"))
PY

# --- Documentos públicos con metadatos ----------------------------------
python3 - <<'PY'
import zipfile
def pdf(path, info):
    objs = ["<< /Type /Catalog /Pages 2 0 R >>", "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
            "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R >>"]
    stream = b"BT /F1 12 Tf 72 770 Td (Documento publico) Tj ET"
    out = bytearray(b"%PDF-1.4\n")
    offs = []
    for i, o in enumerate(objs, 1):
        offs.append(len(out)); out += f"{i} 0 obj\n{o}\nendobj\n".encode()
    offs.append(len(out)); out += b"4 0 obj\n<< /Length %d >>\nstream\n" % len(stream) + stream + b"\nendstream\nendobj\n"
    inf = " ".join(f"/{k} ({v})" for k, v in info.items())
    offs.append(len(out)); out += f"5 0 obj\n<< {inf} >>\nendobj\n".encode("latin-1")
    x = len(out)
    out += b"xref\n0 6\n0000000000 65535 f \n" + b"".join(b"%010d 00000 n \n" % o for o in offs)
    out += b"trailer\n<< /Size 6 /Root 1 0 R /Info 5 0 R >>\nstartxref\n%d\n%%%%EOF\n" % x
    open(path, "wb").write(out)
pdf("/srv/web/publico/memoria-sostenibilidad-2025.pdf", {"Title": "Memoria de sostenibilidad 2025", "Author": "Marta Ib\xe1\xf1ez", "Creator": "Microsoft\xae Word 2013", "Producer": "Microsoft\xae Word 2013", "CreationDate": "D:20250312094512+01'00'"})
pdf("/srv/web/publico/catalogo-2026.pdf", {"Title": "\\\\\\\\SRV-FICH01\\\\comercial\\\\catalogo-2026.odt", "Author": "admin", "Creator": "Writer", "Producer": "LibreOffice 6.4", "CreationDate": "D:20251104120011+01'00'"})
core = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
<dc:title>Condiciones generales de venta</dc:title><dc:creator>jgarcia</dc:creator><cp:lastModifiedBy>Javier García</cp:lastModifiedBy>
<dcterms:created xsi:type="dcterms:W3CDTF">2025-09-01T08:15:00Z</dcterms:created><dcterms:modified xsi:type="dcterms:W3CDTF">2025-10-20T11:40:00Z</dcterms:modified>
</cp:coreProperties>"""
app = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties"><Application>Microsoft Office Word</Application><AppVersion>16.0000</AppVersion><Company>Comercial Ebro S.L.</Company></Properties>"""
ct = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/><Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/></Types>"""
rels = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/><Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/></Relationships>"""
doc = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:t>Condiciones generales de venta</w:t></w:r></w:p></w:body></w:document>"""
with zipfile.ZipFile("/srv/web/publico/condiciones-venta.docx", "w", zipfile.ZIP_DEFLATED) as z:
    for n, c in (("[Content_Types].xml", ct), ("_rels/.rels", rels), ("word/document.xml", doc), ("docProps/core.xml", core), ("docProps/app.xml", app)):
        zi = zipfile.ZipInfo(n, (2025, 10, 20, 11, 40, 0)); zi.compress_type = zipfile.ZIP_DEFLATED
        z.writestr(zi, c)
PY
chmod 444 /srv/web/publico/*

# --- Datos para el cálculo de riesgo -------------------------------------
cat > /root/caso/activos.csv <<'X'
activo;valor;amenaza;degradacion;frecuencia
Base de datos de clientes;9;Fuga de información;60;0.5
Base de datos de clientes;9;Ransomware;100;0.2
Servidor web;6;Denegación de servicio;80;2
Servidor web;6;Explotación de vulnerabilidad;50;1
Correo electrónico;7;Phishing con robo de credenciales;40;4
Portátiles comerciales;5;Robo o pérdida;100;0.5
Red de la delegación;4;Acceso por Telnet expuesto;70;1
X
cat > /root/caso/salvaguardas.csv <<'X'
activo;amenaza;salvaguarda;nueva_degradacion;nueva_frecuencia
Correo electrónico;Phishing con robo de credenciales;Doble factor y formación antiphishing;10;2
Servidor web;Denegación de servicio;Servicio anti-DDoS del proveedor;20;2
Red de la delegación;Acceso por Telnet expuesto;Deshabilitar Telnet y usar SSH con claves;70;0.05
X
sha256sum /var/log/lab-web/access.log /srv/web/publico/* /root/caso/activos.csv /root/caso/salvaguardas.csv /root/caso/eventos.txt > "$ESTADO/originales.sha256"

cat > /root/LEEME.txt <<'X'
PRIMERA SEMANA EN EL EQUIPO DE SEGURIDAD DE COMERCIAL EBRO

1. Clasifica los eventos de /root/caso/eventos.txt con la taxonomía de
   /root/taxonomia.txt.
2. Revisa el registro del servidor web: /var/log/lab-web/access.log.
3. Antes de una auditoría externa, comprueba qué revelan los documentos que
   publicamos en la web: /srv/web/publico/ (exiftool, unzip, strings).
4. Calcula el riesgo de los activos de /root/caso/activos.csv con el modelo
   simplificado (MAGERIT cuantitativo):
       impacto = valor × degradación / 100
       riesgo  = impacto × frecuencia (veces al año)
   y el riesgo residual tras las salvaguardas de salvaguardas.csv.

Escribe los hallazgos en /root/caso/informe.txt, una línea «CLAVE: valor».
X
