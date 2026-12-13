#!/usr/bin/env bash
# Estado inicial del laboratorio «El iPhone del empleado» (AFI02).
#
# En /evidencias/movil hay una extracción lógica (copia de seguridad cifrada
# ya descifrada, con las rutas reales del sistema) del iPhone de un empleado
# sospechoso de vender planos a la competencia. Se genera aquí con sqlite3 de
# Python, con los esquemas reales simplificados de iOS:
#  - Info.plist de la copia: número de teléfono, IMEI, modelo, versión;
#  - sms.db (message/handle/chat_message_join): fechas Mac en nanosegundos;
#    un mensaje BORRADO cuyo texto sigue en las páginas libres del fichero;
#  - CallHistory.storedata (ZCALLRECORD, fechas Mac en segundos);
#  - AddressBook.sqlitedb (ABPerson/ABMultiValue);
#  - TCC.db (access: servicio, app, auth_value 2 = permitido, 0 = denegado).
# Las huellas que usan las comprobaciones van a /var/log/lab-afi02.
set -euo pipefail
source /labs/_common/base.sh
cf_reset_base

ESTADO=/var/log/lab-afi02
install -d -m 700 "$ESTADO"
BASE=/evidencias/movil
install -d -m 755 /evidencias "$BASE"

python3 - "$BASE" "$ESTADO" <<'PY'
import os, sqlite3, sys, datetime as dt, hashlib, json
base, estado = sys.argv[1], sys.argv[2]
MAC = dt.datetime(2001, 1, 1, tzinfo=dt.timezone.utc)
def mac_s(s): return (dt.datetime.fromisoformat(s).replace(tzinfo=dt.timezone.utc) - MAC).total_seconds()
def mac_ns(s): return int(mac_s(s)) * 1_000_000_000
def db(rel):
    p = os.path.join(base, rel); os.makedirs(os.path.dirname(p), exist_ok=True)
    c = sqlite3.connect(p); c.execute("PRAGMA journal_mode=DELETE"); c.execute("PRAGMA secure_delete=OFF"); return c

open(os.path.join(base, "Info.plist"), "w").write("""<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
\t<key>Build Version</key><string>21B80</string>
\t<key>Device Name</key><string>iPhone de Raúl</string>
\t<key>Display Name</key><string>iPhone de Raúl</string>
\t<key>IMEI</key><string>356938035643809</string>
\t<key>ICCID</key><string>8934071100285731942</string>
\t<key>Last Backup Date</key><date>2026-12-10T09:02:11Z</date>
\t<key>Phone Number</key><string>+34 612 34 56 78</string>
\t<key>Product Name</key><string>iPhone 11</string>
\t<key>Product Type</key><string>iPhone12,1</string>
\t<key>Product Version</key><string>17.1</string>
\t<key>Serial Number</key><string>F2LZK8XYN72J</string>
</dict>
</plist>
""")

c = db("HomeDomain/Library/SMS/sms.db")
c.executescript("""
CREATE TABLE handle (ROWID INTEGER PRIMARY KEY AUTOINCREMENT, id TEXT, service TEXT);
CREATE TABLE chat (ROWID INTEGER PRIMARY KEY AUTOINCREMENT, chat_identifier TEXT, service_name TEXT);
CREATE TABLE message (ROWID INTEGER PRIMARY KEY AUTOINCREMENT, guid TEXT, text TEXT, handle_id INTEGER, service TEXT,
  date INTEGER, date_read INTEGER, is_from_me INTEGER, cache_has_attachments INTEGER);
CREATE TABLE chat_message_join (chat_id INTEGER, message_id INTEGER);
CREATE TABLE attachment (ROWID INTEGER PRIMARY KEY AUTOINCREMENT, filename TEXT, transfer_name TEXT, total_bytes INTEGER);
CREATE TABLE message_attachment_join (message_id INTEGER, attachment_id INTEGER);
""")
H = {"+34655120987": 1, "+34699001122": 2, "+34611223344": 3}
for h, i in H.items():
    c.execute("INSERT INTO handle VALUES (?,?,?)", (i, h, "iMessage" if i != 3 else "SMS"))
    c.execute("INSERT INTO chat VALUES (?,?,?)", (i, h, "iMessage" if i != 3 else "SMS"))
msgs = [
 (1, "2026-12-01 08:12:40", 0, "¿Llegas a la reunión de las 9?"),
 (1, "2026-12-01 08:13:05", 1, "Sí, voy en el metro"),
 (3, "2026-12-02 19:40:00", 0, "Movistar: tu factura de noviembre ya está disponible"),
 (2, "2026-12-03 20:58:31", 0, "¿Lo tienes ya? Necesitamos los planos antes del lunes"),
 (2, "2026-12-03 21:14:09", 1, "Te paso los planos del nuevo modelo. Que no salga de ahí"),
 (2, "2026-12-03 21:15:47", 0, "Recibido. Lo hablamos en persona"),
 (2, "2026-12-03 21:16:30", 0, "BORRADO: Borra esto cuando lo leas. 3000 € el viernes, como acordamos"),
 (1, "2026-12-04 07:50:02", 0, "Hoy teletrabajo, avisa si hay algo"),
]
for n, (h, t, me, txt) in enumerate(msgs, 1):
    borrado = txt.startswith("BORRADO: ")
    txt = txt.removeprefix("BORRADO: ")
    c.execute("INSERT INTO message (ROWID,guid,text,handle_id,service,date,date_read,is_from_me,cache_has_attachments) VALUES (?,?,?,?,?,?,?,?,?)",
              (n, f"A1B2C3D4-{n:04d}", txt, h, "SMS" if h == 3 else "iMessage", mac_ns(t), mac_ns(t) + 60_000_000_000, me, 1 if n == 5 else 0))
    c.execute("INSERT INTO chat_message_join VALUES (?,?)", (h, n))
c.execute("INSERT INTO attachment VALUES (1,'~/Library/SMS/Attachments/4f/15/planos-v3.zip','planos-v3.zip',48211933)")
c.execute("INSERT INTO message_attachment_join VALUES (5,1)")
c.commit()
c.execute("DELETE FROM message WHERE ROWID=7"); c.execute("DELETE FROM chat_message_join WHERE message_id=7"); c.commit(); c.close()

c = db("HomeDomain/Library/CallHistoryDB/CallHistory.storedata")
c.executescript("CREATE TABLE ZCALLRECORD (Z_PK INTEGER PRIMARY KEY, ZADDRESS TEXT, ZDATE TIMESTAMP, ZDURATION FLOAT, ZORIGINATED INTEGER, ZANSWERED INTEGER, ZSERVICE_PROVIDER TEXT);")
for i, (a, t, d, o) in enumerate([("+34655120987", "2026-11-30 18:02:11", 64.0, 1), ("+34699001122", "2026-12-02 22:31:05", 412.0, 0),
                                   ("+34699001122", "2026-12-03 20:41:50", 187.0, 1), ("+34911234567", "2026-12-04 10:15:00", 0.0, 0)], 1):
    c.execute("INSERT INTO ZCALLRECORD VALUES (?,?,?,?,?,?,?)", (i, a, mac_s(t), d, o, 1 if d else 0, "com.apple.Telephony"))
c.commit(); c.close()

c = db("HomeDomain/Library/AddressBook/AddressBook.sqlitedb")
c.executescript("""CREATE TABLE ABPerson (ROWID INTEGER PRIMARY KEY, First TEXT, Last TEXT, Organization TEXT);
CREATE TABLE ABMultiValue (UID INTEGER PRIMARY KEY, record_id INTEGER, property INTEGER, label TEXT, value TEXT);""")
for i, (f, l, o, tel) in enumerate([("Lucía", "Marín", "ACME Ingeniería", "+34 655 12 09 87"), ("Javier", "Soto", "Rivalia Motors", "+34 699 00 11 22"),
                                    ("Mamá", None, None, "+34 611 22 33 44")], 1):
    c.execute("INSERT INTO ABPerson VALUES (?,?,?,?)", (i, f, l, o))
    c.execute("INSERT INTO ABMultiValue (record_id,property,label,value) VALUES (?,3,'_$!<Mobile>!$_',?)", (i, tel))
c.commit(); c.close()

c = db("HomeDomain/Library/TCC/TCC.db")
c.execute("CREATE TABLE access (service TEXT, client TEXT, client_type INTEGER, auth_value INTEGER, auth_reason INTEGER, last_modified INTEGER, PRIMARY KEY (service, client))")
perm = [("kTCCServiceCamera", "net.whatsapp.WhatsApp", 2), ("kTCCServiceMicrophone", "net.whatsapp.WhatsApp", 2),
        ("kTCCServiceAddressBook", "net.whatsapp.WhatsApp", 2), ("kTCCServicePhotos", "net.whatsapp.WhatsApp", 2),
        ("kTCCServiceCamera", "com.burbn.instagram", 2), ("kTCCServiceMicrophone", "com.burbn.instagram", 0),
        ("kTCCServiceMicrophone", "com.linternapro.flashlight", 2), ("kTCCServiceAddressBook", "com.linternapro.flashlight", 2),
        ("kTCCServiceCamera", "com.linternapro.flashlight", 2), ("kTCCServicePhotos", "com.google.Drive", 2),
        ("kTCCServiceAddressBook", "com.linkedin.LinkedIn", 0)]
for s, cl, v in perm:
    c.execute("INSERT INTO access VALUES (?,?,0,?,2,?)", (s, cl, v, int(mac_s("2026-10-15 12:00:00"))))
c.commit(); c.close()
open(os.path.join(estado, "permisos.json"), "w").write(json.dumps(sorted([f"{s},{cl}" for s, cl, v in perm if v == 2])))

h = {}
for root, _, files in os.walk(base):
    for f in files:
        p = os.path.join(root, f); h[p] = hashlib.sha256(open(p, "rb").read()).hexdigest()
open(os.path.join(estado, "hashes.json"), "w").write(json.dumps(h))
PY
find "$BASE" -type d -exec chmod 555 {} +
find "$BASE" -type f -exec chmod 444 {} +

install -d -m 700 /root/caso
cat > /root/LEEME.txt <<'X'
CASO 2026-131 · ACME Ingeniería · fuga de planos

El empleado Raúl Gómez es sospechoso de haber enviado los planos del nuevo
modelo a la competencia. Ha entregado voluntariamente su iPhone y el código
de desbloqueo (consentimiento firmado). Se hizo una copia de seguridad
cifrada con Finder; aquí está ya descifrada, con las rutas de iOS:

  /evidencias/movil/Info.plist                                       datos de la copia
  /evidencias/movil/HomeDomain/Library/SMS/sms.db                    mensajes
  /evidencias/movil/HomeDomain/Library/CallHistoryDB/CallHistory.storedata  llamadas
  /evidencias/movil/HomeDomain/Library/AddressBook/AddressBook.sqlitedb     contactos
  /evidencias/movil/HomeDomain/Library/TCC/TCC.db                    permisos de las apps

No modifiques la extracción (abre las bases con sqlite3 -readonly o sobre
una copia). Trabaja en /root/caso y escribe tus hallazgos en
/root/caso/informe.txt, una línea «CLAVE: valor» por hallazgo.
X
