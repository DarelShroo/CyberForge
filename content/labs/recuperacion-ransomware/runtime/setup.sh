#!/usr/bin/env bash
# Estado inicial del laboratorio «Después del ransomware» (IC04).
#
# FS-COMERCIAL (este contenedor) es el servidor de ficheros del área
# comercial. Cronología ficticia:
#  - 2026-12-05 01:47–01:52: fuerza bruta por SSH contra comercial2 desde
#    203.0.113.77; entra con contraseña (servicio legítimo), descarga
#    clientes.csv por SFTP, usa sudo (comercial2 estaba en el grupo sudo),
#    crea el usuario «soporte» con UID 0, añade su clave SSH a root y a
#    comercial2, instala /usr/local/bin/sysupdate con un cron y deja una
#    copia dormida en /srv/datos/.cache/thumbs.db;
#  - las copias de las 23:30 del 5 y del 6 recogen esa copia dormida;
#  - 2026-12-07 06:00: el cron lanza el cifrado; a las 08:00 se descubre.
# El «ransomware» es un script inerte: el cifrado ya está hecho por este
# setup (XOR) y el script no hace nada si se ejecuta. Huellas: /var/log/lab-ic04.
set -euo pipefail
source /labs/_common/base.sh
cf_reset_base

ESTADO=/var/log/lab-ic04
install -d -m 700 "$ESTADO" /root/caso
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

for i in 1 2 3 4; do id "comercial$i" >/dev/null 2>&1 || useradd -m -s /bin/bash "comercial$i"; done
id soporte >/dev/null 2>&1 && userdel soporte 2>/dev/null || true
printf 'comercial1:Prima-Verde-2026!\ncomercial2:Comercial2024\ncomercial3:Lluvia#Norte88\ncomercial4:Faro.Sur.4410\n' | chpasswd 2>/dev/null
usermod -aG sudo comercial2

# --- La muestra (inerte) ----------------------------------------------------
cat > "$TMP/sysupdate" <<'SH'
#!/bin/sh
# sysupdate 2.3 — "actualizador del sistema"
# MUESTRA SIMULADA DEL LABORATORIO CYBERFORGE (IC04): no cifra nada.
# En el incidente real este binario cifraba /srv/datos y dejaba
# LEEME-RESCATE.txt. Aquí solo existe para tener una huella (SHA-256).
K="c2b1-77-lock"; T=/srv/datos; N=LEEME-RESCATE.txt
exit 0
SH
install -m 755 "$TMP/sysupdate" /usr/local/bin/sysupdate
install -m 400 "$TMP/sysupdate" "$ESTADO/muestra"
MUESTRA="$(sha256sum < "$TMP/sysupdate" | cut -d' ' -f1)"
cat > /etc/cron.d/sysupdate <<'C'
# actualizaciones automáticas
0 6 7 12 * root /usr/local/bin/sysupdate
@reboot root /usr/local/bin/sysupdate
C

# Copia diaria legítima (no se toca).
cat > /usr/local/sbin/copia-diaria <<'SH'
#!/bin/sh
# Copia diaria de /srv/datos (23:30).
tar -czf /srv/copias/datos-$(date +%F).tar.gz -C /srv datos
SH
chmod 755 /usr/local/sbin/copia-diaria
printf '# copia diaria del área comercial\n30 23 * * * root /usr/local/sbin/copia-diaria\n' > /etc/cron.d/copias

# --- Claves SSH -------------------------------------------------------------
LEGIT='ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIHk3c2Vydmlkb3ItY29tZXJjaWFsLWxlZ2l0aW1h comercial2@portatil-c2'
ATAC='ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIGF0YWNhbnRlLXB1ZXJ0YS10cmFzZXJhLWxhYg kali@kali'
install -d -m 700 -o comercial2 -g comercial2 /home/comercial2/.ssh
printf '%s\n%s\n' "$LEGIT" "$ATAC" > /home/comercial2/.ssh/authorized_keys
chown comercial2:comercial2 /home/comercial2/.ssh/authorized_keys; chmod 600 /home/comercial2/.ssh/authorized_keys
install -d -m 700 /root/.ssh
printf '%s\n' "$ATAC" >> /root/.ssh/authorized_keys; chmod 600 /root/.ssh/authorized_keys

# Usuario con UID 0 creado por el atacante.
useradd -o -u 0 -g 0 -M -d /root -s /bin/bash soporte 2>/dev/null
echo 'soporte:Sup0rt3!' | chpasswd 2>/dev/null

# --- Datos y copias ---------------------------------------------------------
python3 - "$TMP" "$TMP/sysupdate" <<'PY'
import io, os, sys, tarfile, hashlib, json
tmp, muestra = sys.argv[1], open(sys.argv[2], "rb").read()
clientes = "id;nombre;email;telefono\n" + "".join(
    f"{i};Cliente ficticio {i:03d};cliente{i:03d}@ejemplo.test;600{i:06d}\n" for i in range(1, 121))
base = {
 "clientes.csv": clientes,
 "tarifas-2027.txt": "Tarifas 2027 (borrador)\nPlan Básico: 19 €/mes\nPlan Pro: 49 €/mes\n",
 "ofertas/oferta-hospital-norte.txt": "Oferta 2026-118 — Hospital Norte\nImporte: 48.200 €\n",
 "ofertas/oferta-ayto-sur.txt": "Oferta 2026-121 — Ayuntamiento Sur\nImporte: 22.750 €\n",
 "plantillas/carta-presentacion.txt": "Estimado/a cliente:\nLe presentamos nuestros servicios...\n",
}
dias = {}
estado = dict(base)
for d in range(1, 7):
    estado[f"diario/informe-2026-12-{d:02d}.txt"] = f"Informe comercial del 2026-12-{d:02d}\nVisitas: {3 + d}\n"
    if d == 3:
        estado["ofertas/oferta-colegio-este.txt"] = "Oferta 2026-125 — Colegio Este\nImporte: 9.800 €\n"
    if d == 5:
        estado["ofertas/oferta-hospital-norte.txt"] = "Oferta 2026-118 — Hospital Norte (rev. 2)\nImporte: 46.900 €\n"
        estado[".cache/thumbs.db"] = muestra
    if d == 6:
        estado["ofertas/oferta-clinica-oeste.txt"] = "Oferta 2026-130 — Clínica Oeste\nImporte: 31.400 €\n"
    dias[d] = dict(estado)
os.makedirs("/srv/copias", exist_ok=True)
manif = {}
for d, files in dias.items():
    p = f"/srv/copias/datos-2026-12-{d:02d}.tar.gz"
    mt = int(__import__("datetime").datetime(2026, 12, d, 23, 30).timestamp())
    with tarfile.open(p, "w:gz", format=tarfile.GNU_FORMAT) as t:
        dirs = sorted({os.path.dirname(f"datos/{n}") for n in files} | {"datos"})
        for dn in dirs:
            ti = tarfile.TarInfo(dn); ti.type = tarfile.DIRTYPE; ti.mode = 0o755; ti.mtime = mt; t.addfile(ti)
        for n in sorted(files):
            b = files[n] if isinstance(files[n], bytes) else files[n].encode()
            ti = tarfile.TarInfo(f"datos/{n}"); ti.size = len(b); ti.mode = 0o644; ti.mtime = mt
            t.addfile(ti, io.BytesIO(b))
    os.utime(p, (mt, mt))
    manif[d] = {n: hashlib.sha256(files[n] if isinstance(files[n], bytes) else files[n].encode()).hexdigest() for n in files}
# Estado actual: lo del día 6 cifrado (XOR), salvo la copia dormida, y la nota.
os.makedirs("/srv/datos", exist_ok=True)
for n, c in dias[6].items():
    b = c if isinstance(c, bytes) else c.encode()
    if n == ".cache/thumbs.db":
        dst = f"/srv/datos/{n}"; out = b
    else:
        dst = f"/srv/datos/{n}.lock"; out = bytes(x ^ 0x5A for x in b)
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    open(dst, "wb").write(out)
open("/srv/datos/LEEME-RESCATE.txt", "w").write(
    "Tus ficheros están cifrados. Paga 2 BTC antes de 72 horas o publicaremos clientes.csv.\n"
    "(Nota de rescate ficticia del laboratorio CyberForge.)\n")
json.dump(manif, open(os.path.join(tmp, "manif.json"), "w"))
PY
python3 - "$TMP/manif.json" "$ESTADO/estado.json" "$MUESTRA" <<'PY'
import json, sys
m = json.load(open(sys.argv[1]))
json.dump({"muestra": sys.argv[3], "limpia": m["4"], "dia6": m["6"], "dia3": m["3"]}, open(sys.argv[2], "w"))
PY
chmod 444 /srv/copias/*.tar.gz

# --- Registros ----------------------------------------------------------------
{
  printf 'Dec  4 09:02:11 fs-comercial sshd[811]: Accepted publickey for comercial1 from 10.20.0.11 port 50412 ssh2: ED25519 SHA256:pVt1c0mercial1\n'
  printf 'Dec  4 09:15:40 fs-comercial sshd[830]: Accepted publickey for comercial3 from 10.20.0.13 port 50998 ssh2: ED25519 SHA256:pVt3c0mercial3\n'
  s=0
  for u in admin admin test oracle comercial2 comercial2 comercial2 user comercial2 comercial2; do
    for k in 1 2 3; do
      s=$((s+3)); m=$((47 + s/60)); sec=$((s%60))
      if [[ $u == comercial2 ]]; then
        printf 'Dec  5 01:%02d:%02d fs-comercial sshd[%d]: Failed password for comercial2 from 203.0.113.77 port %d ssh2\n' $m $sec $((2000+s)) $((40000+s))
      else
        printf 'Dec  5 01:%02d:%02d fs-comercial sshd[%d]: Failed password for invalid user %s from 203.0.113.77 port %d ssh2\n' $m $sec $((2000+s)) "$u" $((40000+s))
      fi
    done
  done
  printf 'Dec  5 01:52:31 fs-comercial sshd[2141]: Accepted password for comercial2 from 203.0.113.77 port 51122 ssh2\n'
  printf 'Dec  5 01:52:31 fs-comercial sshd[2141]: pam_unix(sshd:session): session opened for user comercial2(uid=1001) by (uid=0)\n'
  printf 'Dec  5 01:53:02 fs-comercial sftp-server[2150]: open "/srv/datos/clientes.csv" flags READ mode 0666\n'
  printf 'Dec  5 01:53:03 fs-comercial sftp-server[2150]: close "/srv/datos/clientes.csv" bytes read 4972 written 0\n'
  printf 'Dec  5 01:55:10 fs-comercial sudo: comercial2 : TTY=pts/0 ; PWD=/home/comercial2 ; USER=root ; COMMAND=/usr/bin/bash\n'
  printf 'Dec  5 01:56:44 fs-comercial useradd[2203]: new user: name=soporte, UID=0, GID=0, home=/root, shell=/bin/bash, from=/dev/pts/0\n'
  printf 'Dec  5 02:04:19 fs-comercial sshd[2141]: pam_unix(sshd:session): session closed for user comercial2\n'
  printf 'Dec  6 09:01:55 fs-comercial sshd[3102]: Accepted publickey for comercial1 from 10.20.0.11 port 51210 ssh2: ED25519 SHA256:pVt1c0mercial1\n'
  printf 'Dec  7 08:03:12 fs-comercial sshd[4410]: Accepted publickey for comercial3 from 10.20.0.13 port 52004 ssh2: ED25519 SHA256:pVt3c0mercial3\n'
} > /var/log/auth.log

cat > /root/caso/ioc.txt <<EOF2
# Indicadores del CSIRT (INCIBE-CERT) para la familia «sysupdate»
sha256  $MUESTRA  sysupdate (cifrador)
ip      203.0.113.77  origen de la fuerza bruta
EOF2
cat > /root/caso/datos-coste.txt <<'EOF2'
Datos para estimar el coste del incidente (FS-COMERCIAL)
- Área comercial parada: 9 horas; coste de la parada: 1500 €/hora.
- Respuesta: 3 técnicos, 12 horas cada uno, a 40 €/hora.
- Trabajo que se rehace: 2 días de 4 comerciales, 8 horas al día, a 30 €/hora.
EOF2
cat > /root/LEEME.txt <<'EOF2'
FS-COMERCIAL — 2026-12-07 08:00. Los ficheros del área comercial aparecen
como *.lock y hay una nota de rescate en /srv/datos. El CISO te encarga la
respuesta: causa, erradicación, restauración, vigilancia en cuarentena,
escalado y lecciones aprendidas. Todo lo que escribas va en /root/caso.
Indicadores recibidos: /root/caso/ioc.txt. Copias: /srv/copias (23:30 diarias).
EOF2
(cd / && sha256sum srv/copias/*.tar.gz root/caso/ioc.txt root/caso/datos-coste.txt var/log/auth.log | sed 's|  |  /|') > "$ESTADO/originales.sha256"
