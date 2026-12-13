#!/usr/bin/env bash
# Estado inicial del laboratorio «La cuenta de AWS comprometida» (AFI03).
#
# En /evidencias/cloud están los registros de AWS CloudTrail que el
# proveedor entregó para el caso (una copia del bucket de registros, con su
# estructura real AWSLogs/<cuenta>/CloudTrail/<región>/AAAA/MM/DD/ y ficheros
# .json.gz con el formato de CloudTrail), más el fichero de resumen
# (CloudTrail-Digest) con el SHA-256 de cada fichero de registro.
#
# El atacante:
#  - entra en la consola como dev.marcos, sin MFA, desde 185.220.101.47;
#  - crea el usuario svc-backup-sync con AdministratorAccess y una clave;
#  - descarga con esa clave las nóminas del bucket acme-rrhh-nominas;
#  - detiene el registro (StopLogging);
#  - y retoca uno de los ficheros para cambiar su IP por la de la oficina:
#    el resumen ya no coincide con ese fichero.
# Huellas para las comprobaciones: /var/log/lab-afi03.
set -euo pipefail
source /labs/_common/base.sh
cf_reset_base

ESTADO=/var/log/lab-afi03
install -d -m 700 "$ESTADO"
install -d -m 755 /evidencias
python3 - "$ESTADO" <<'PY'
import gzip, hashlib, json, os, sys, io
estado = sys.argv[1]
ACC, REG = "111122223333", "eu-west-1"
BASE = "/evidencias/cloud/AWSLogs/" + ACC
OFICINA, ATK = "80.58.61.250", "185.220.101.47"
n = [0]
def ev(t, name, src, user, ip, ua="Mozilla/5.0 (X11; Linux x86_64) Firefox/131.0", req=None, resp=None, err=None, extra=None, tipo="IAMUser", key=None):
    n[0] += 1
    e = {"eventVersion": "1.10", "userIdentity": {"type": tipo, "principalId": "AIDA" + hashlib.md5(user.encode()).hexdigest()[:16].upper(),
         "arn": f"arn:aws:iam::{ACC}:user/{user}", "accountId": ACC, "userName": user},
         "eventTime": t, "eventSource": src, "eventName": name, "awsRegion": REG if src != "signin.amazonaws.com" else "us-east-1",
         "sourceIPAddress": ip, "userAgent": ua, "requestParameters": req, "responseElements": resp,
         "requestID": hashlib.md5(f"r{n[0]}".encode()).hexdigest(), "eventID": hashlib.md5(f"e{n[0]}".encode()).hexdigest(),
         "readOnly": name.startswith(("Get", "List", "Describe")), "eventType": "AwsConsoleSignIn" if name == "ConsoleLogin" else "AwsApiCall",
         "recipientAccountId": ACC}
    if key: e["userIdentity"]["accessKeyId"] = key
    if err: e["errorMessage"] = err
    if extra: e["additionalEventData"] = extra
    return e
login = lambda t, u, ip, ok, mfa: ev(t, "ConsoleLogin", "signin.amazonaws.com", u, ip, req=None,
        resp={"ConsoleLogin": "Success" if ok else "Failure"}, err=None if ok else "Failed authentication",
        extra={"LoginTo": "https://console.aws.amazon.com/console/home", "MobileVersion": "No", "MFAUsed": "Yes" if mfa else "No"})
F = {}
F["20261206T2100Z"] = [
  login("2026-12-06T21:02:10Z", "ana.ruiz", OFICINA, True, True),
  ev("2026-12-06T21:03:44Z", "DescribeInstances", "ec2.amazonaws.com", "ana.ruiz", OFICINA),
  ev("2026-12-06T21:20:01Z", "GetBucketAcl", "s3.amazonaws.com", "ana.ruiz", OFICINA, req={"bucketName": "acme-web-estaticos"}),
  ev("2026-12-06T21:48:30Z", "ListUsers", "iam.amazonaws.com", "ana.ruiz", OFICINA)]
F["20261206T2200Z"] = [
  ev("2026-12-06T22:15:12Z", "PutObject", "s3.amazonaws.com", "ana.ruiz", OFICINA, req={"bucketName": "acme-web-estaticos", "key": "img/portada.webp"}),
  ev("2026-12-06T22:40:00Z", "DescribeInstances", "ec2.amazonaws.com", "ana.ruiz", OFICINA)]
nuevo = "svc-backup-sync"
KEY = "AKIA4QWX7ZK2EXAMPLE9"
F["20261206T2300Z"] = [
  login("2026-12-06T23:38:02Z", "dev.marcos", ATK, False, False),
  login("2026-12-06T23:39:27Z", "dev.marcos", ATK, False, False),
  login("2026-12-06T23:40:51Z", "dev.marcos", ATK, False, False),
  login("2026-12-06T23:41:12Z", "dev.marcos", ATK, True, False),
  ev("2026-12-06T23:44:05Z", "ListBuckets", "s3.amazonaws.com", "dev.marcos", ATK),
  ev("2026-12-06T23:46:30Z", "CreateUser", "iam.amazonaws.com", "dev.marcos", ATK, req={"userName": nuevo},
     resp={"user": {"userName": nuevo, "arn": f"arn:aws:iam::{ACC}:user/{nuevo}", "createDate": "Dec 6, 2026 11:46:30 PM"}}),
  ev("2026-12-06T23:46:58Z", "AttachUserPolicy", "iam.amazonaws.com", "dev.marcos", ATK,
     req={"userName": nuevo, "policyArn": "arn:aws:iam::aws:policy/AdministratorAccess"}),
  ev("2026-12-06T23:47:20Z", "CreateAccessKey", "iam.amazonaws.com", "dev.marcos", ATK, req={"userName": nuevo},
     resp={"accessKey": {"accessKeyId": KEY, "status": "Active", "userName": nuevo}})]
objs = [f"nominas/2026/nomina-2026-{m:02d}.pdf" for m in range(1, 13)]
F["20261207T0000Z"] = [ev(f"2026-12-07T00:{5 + 2 * i:02d}:{(17 * i) % 60:02d}Z", "GetObject", "s3.amazonaws.com", nuevo, ATK,
     ua="aws-cli/2.17.4 Python/3.11.8 Linux/6.1", req={"bucketName": "acme-rrhh-nominas", "key": k}, key=KEY) for i, k in enumerate(objs)]
F["20261207T0000Z"].insert(6, ev("2026-12-07T00:15:40Z", "GetObject", "s3.amazonaws.com", "ana.ruiz", OFICINA, req={"bucketName": "acme-web-estaticos", "key": "css/main.css"}))
F["20261207T0000Z"].append(ev("2026-12-07T00:31:44Z", "StopLogging", "cloudtrail.amazonaws.com", nuevo, ATK, ua="aws-cli/2.17.4 Python/3.11.8 Linux/6.1",
     req={"name": f"arn:aws:cloudtrail:{REG}:{ACC}:trail/acme-trail-principal"}, key=KEY))
def gz(data):
    b = io.BytesIO()
    with gzip.GzipFile(fileobj=b, mode="wb", mtime=0) as g: g.write(data)
    return b.getvalue()
logs = []
for stamp, recs in sorted(F.items()):
    day = stamp[:8]
    d = f"{BASE}/CloudTrail/{REG}/{day[:4]}/{day[4:6]}/{day[6:]}"
    os.makedirs(d, exist_ok=True)
    name = f"{ACC}_CloudTrail_{REG}_{stamp}_{hashlib.md5(stamp.encode()).hexdigest()[:16]}.json.gz"
    raw = gz(json.dumps({"Records": recs}).encode())
    logs.append({"s3Bucket": "acme-cloudtrail-logs", "s3Object": f"AWSLogs/{ACC}/CloudTrail/{REG}/{day[:4]}/{day[4:6]}/{day[6:]}/{name}",
                 "hashValue": hashlib.sha256(raw).hexdigest(), "hashAlgorithm": "SHA-256",
                 "newestEventTime": recs[-1]["eventTime"], "oldestEventTime": recs[0]["eventTime"]})
    if stamp == "20261206T2300Z":
        for r in recs:
            if r["eventSource"] == "iam.amazonaws.com": r["sourceIPAddress"] = OFICINA
        raw = gz(json.dumps({"Records": recs}).encode())
        open(f"{estado}/manipulado", "w").write(name)
    open(f"{d}/{name}", "wb").write(raw)
dd = f"{BASE}/CloudTrail-Digest/{REG}/2026/12/07"
os.makedirs(dd, exist_ok=True)
digest = {"awsAccountId": ACC, "digestStartTime": "2026-12-06T21:00:00Z", "digestEndTime": "2026-12-07T01:00:00Z",
          "digestS3Bucket": "acme-cloudtrail-logs", "digestPublicKeyFingerprint": "a3f1c2e4b5d6978812345678abcdef01",
          "digestSignatureAlgorithm": "SHA256withRSA", "logFiles": logs}
open(f"{dd}/{ACC}_CloudTrail-Digest_{REG}_acme-trail-principal_{REG}_20261207T010000Z.json.gz", "wb").write(gz(json.dumps(digest, indent=1).encode()))
open(f"{estado}/objetos.json", "w").write(json.dumps(objs))
h = {}
for root, _, files in os.walk("/evidencias/cloud"):
    for f in files:
        p = os.path.join(root, f); h[p] = hashlib.sha256(open(p, "rb").read()).hexdigest()
open(f"{estado}/hashes.json", "w").write(json.dumps(h))
PY
find /evidencias/cloud -type d -exec chmod 555 {} +
find /evidencias/cloud -type f -exec chmod 444 {} +

install -d -m 700 /root/caso
cat > /root/LEEME.txt <<'X'
CASO 2026-140 · ACME · cuenta de AWS 111122223333

El 7 de diciembre se descubrió que el registro de auditoría (CloudTrail) de
la cuenta de AWS estaba detenido. El proveedor ha entregado, por la vía
acordada en el contrato, una copia del bucket de registros:

  /evidencias/cloud/AWSLogs/111122223333/CloudTrail/eu-west-1/…   registros (.json.gz)
  /evidencias/cloud/AWSLogs/111122223333/CloudTrail-Digest/…      resumen con el SHA-256 de cada registro

Herramientas: zcat, jq, sha256sum, grep, sort.
Escribe los hallazgos en /root/caso/informe.txt, una línea «CLAVE: valor».
Las fechas, como las da CloudTrail (UTC, AAAA-MM-DDTHH:MM:SSZ).
X
