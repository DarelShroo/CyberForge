#!/usr/bin/env bash
# Estado inicial del laboratorio «Auditoría interna del decálogo» (IC01).
#
# PC-ADMIN-03 (este contenedor) es el equipo del departamento de
# administración de Recambios Ficticios S.L., una PYME que fabrica repuestos
# de automóvil. La política interna traduce el decálogo básico del CCN en seis
# controles verificables (C1–C6, /root/auditoria/politica.txt). En cada
# reinicio fallan cuatro: C3 y C6 siempre, uno AL AZAR de {C1, C2} y otro de
# {C4, C5} (así cada actividad empieza en rojo), y la forma en que fallan C1
# y C6 también varía. El alumno debe auditar el equipo de verdad, no repetir
# un intento anterior. Huellas: /var/log/lab-ic01 (solo root).
set -euo pipefail
source /labs/_common/base.sh
cf_reset_base

ESTADO=/var/log/lab-ic01
AUD=/root/auditoria
COMP=/srv/compartido
ADM=$COMP/administracion
NOM=nominas-2026-11.csv
CLAVE_ID="auditoria@recambios.example"
install -d -m 700 "$ESTADO" "$AUD"

# --- Controles que fallan en este intento ------------------------------------
# LAB_IC01_FALLOS permite fijarlos en las pruebas (p. ej. "C1 C3 C4 C6").
FALLOS="${LAB_IC01_FALLOS:-$(shuf -n1 -e C1 C2) C3 $(shuf -n1 -e C4 C5) C6}"
MODO=$(shuf -n1 -e a b)
falla() { [[ " $FALLOS " == *" $1 "* ]]; }

# --- Cuentas -----------------------------------------------------------------
groupadd -f administracion
for u in ana luis becario; do
  id "$u" >/dev/null 2>&1 || useradd -m -s /bin/bash -G administracion "$u"
done
printf 'ana:Olivo-Rojo-7731!\nluis:Puente.Gris.2290\nbecario:Marea#Alta-5150\n' | chpasswd 2>/dev/null

# --- Datos del departamento ---------------------------------------------------
install -d -m 755 "$COMP"
install -d -m 750 -o root -g administracion "$ADM"
python3 - "$ADM/$NOM" <<'PY'
import random, sys
r = random.Random()
nombres = ["Lucía Pardo", "Mario Ibarra", "Sara Quiles", "Hugo Bermejo", "Noelia Cano",
           "Iván Recio", "Elena Varela", "Óscar Mena", "Pilar Soto", "Raúl Gil"]
with open(sys.argv[1], "w") as f:
    f.write("empleado;dni;iban;bruto_mensual\n")
    for n in nombres:
        dni = f"{r.randint(10000000, 99999999)}{r.choice('TRWAGMYFPDXBNJZSQVHLCKE')}"
        iban = "ES00 0000 " + " ".join(f"{r.randint(0, 9999):04d}" for _ in range(4))
        f.write(f"{n};{dni};{iban};{r.randint(1500, 3900)}\n")
PY
cat > "$ADM/proveedores.txt" <<'EOF'
Proveedores homologados 2026: Aceros del Norte, Gomas Levante, Electro-Arnés Sur.
EOF
sha256sum "$ADM/$NOM" | cut -d' ' -f1 > "$ESTADO/nominas.sha256"
chown root:administracion "$ADM"/*
chmod 640 "$ADM"/*

# --- Clave pública de auditoría (cifrado asimétrico) --------------------------
# La privada se queda en las huellas: solo la comprobación descifra.
export GNUPGHOME="$ESTADO/gnupg"
install -d -m 700 "$GNUPGHOME"
gpg --batch --quiet --passphrase '' --pinentry-mode loopback \
    --quick-gen-key "Auditoría Recambios Ficticios <$CLAVE_ID>" ed25519 sign never 2>/dev/null
FPR="$(gpg --batch --with-colons --list-keys "$CLAVE_ID" 2>/dev/null | awk -F: '/^fpr/{print $10; exit}')"
gpg --batch --quiet --passphrase '' --pinentry-mode loopback --quick-add-key "$FPR" cv25519 encr never 2>/dev/null
gpg --batch --armor --export "$CLAVE_ID" 2>/dev/null > "$AUD/clave-auditoria.asc"
echo "$FPR" > "$ESTADO/fpr"

# --- C1: cortafuegos con política de denegación --------------------------------
if falla C1 && [[ $MODO == a ]]; then
  # Un cortafuegos «instalado» que no filtra nada: política accept.
  nft add table inet filtro
  nft add chain inet filtro entrada '{ type filter hook input priority 0; policy accept; }'
  nft add rule inet filtro entrada ip saddr 172.16.10.0/24 tcp dport 22 accept
elif ! falla C1; then
  nft -f - <<'NFT'
table inet filtro {
  chain entrada {
    type filter hook input priority 0; policy drop;
    iif lo accept
    ct state established,related accept
    tcp dport 7070 accept comment "agente CyberForge"
    ip saddr 172.16.10.0/24 tcp dport 22 accept
    ip protocol icmp accept
  }
}
NFT
fi

# --- C2: superficie de exposición ---------------------------------------------
if falla C2; then
  cat > /etc/cron.d/compartir-ficheros <<EOF
# Compartir la carpeta con los portátiles de teletrabajo (provisional, 2025)
@reboot root python3 -m http.server 8000 --directory $COMP
EOF
  setsid python3 -m http.server 8000 --directory "$COMP" >/dev/null 2>&1 < /dev/null &
  cf_wait_port 8000 || { echo "el servicio de compartición no ha arrancado"; exit 1; }
fi

# --- C3: información sensible cifrada ----------------------------------------
if ! falla C3; then
  gpg --batch --quiet --trust-model always -r "$CLAVE_ID" -o "$ADM/$NOM.gpg" -e "$ADM/$NOM" 2>/dev/null
  shred -u "$ADM/$NOM"
  chown root:administracion "$ADM/$NOM.gpg"; chmod 640 "$ADM/$NOM.gpg"
fi
gpgconf --kill gpg-agent 2>/dev/null || true
unset GNUPGHOME

# --- C4: contraseñas -----------------------------------------------------------
if falla C4; then
  passwd -d becario >/dev/null
else
  sed -i -E 's/^PASS_MAX_DAYS.*/PASS_MAX_DAYS\t90/; s/^PASS_MIN_DAYS.*/PASS_MIN_DAYS\t1/' /etc/login.defs
  for u in ana luis becario; do chage -M 90 -m 1 "$u"; done
  sed -i -E 's/^#? *minlen *=.*/minlen = 12/' /etc/security/pwquality.conf
  grep -qE '^minlen *= *12' /etc/security/pwquality.conf || echo 'minlen = 12' >> /etc/security/pwquality.conf
fi

# --- C5: permisos ---------------------------------------------------------------
if falla C5; then
  chmod 777 "$ADM"
  chmod 666 "$ADM"/*
  install -m 4755 /bin/bash /usr/local/bin/ayuda-impresora
fi

# --- C6: copias de seguridad ---------------------------------------------------
install -d -m 700 /srv/copias
ORIGEN="$COMP"
# C6 falla de una de dos formas: la copia apunta a una carpeta que no existe
# (el cron sigue activo y nadie se entera) o el cron está desactivado.
falla C6 && [[ $MODO == a ]] && ORIGEN=/srv/compartida
cat > /usr/local/sbin/copia-admin <<EOF
#!/bin/sh
# Copia diaria de la carpeta de administración.
set -e
tar -czf /srv/copias/admin-\$(date +%Y%m%d-%H%M%S).tar.gz -C $ORIGEN administracion
EOF
chmod 755 /usr/local/sbin/copia-admin
if falla C6 && [[ $MODO == b ]]; then
  echo '#30 23 * * * root /usr/local/sbin/copia-admin   # desactivada «temporalmente» (2025-06)' > /etc/cron.d/copia-admin
else
  echo '30 23 * * * root /usr/local/sbin/copia-admin' > /etc/cron.d/copia-admin
fi

# --- Política y encargo ------------------------------------------------------
cat > "$AUD/politica.txt" <<'EOF'
RECAMBIOS FICTICIOS S.L. — Política de protección del puesto de trabajo (extracto)
Basada en el Decálogo básico de ciberseguridad del CCN. Revisión: 2026-01.

C1 (principio 3, software de seguridad). Cortafuegos personal activo: la
   cadena de entrada de nftables deniega por defecto (policy drop).
C2 (principio 4, superficie de exposición). El puesto no ofrece servicios de
   red salvo SSH (22) para soporte; nada se arranca solo para compartir
   carpetas (revisar /etc/cron.d).
C3 (principios 5 y 7, cifrado y borrado seguro). La información sensible
   (nóminas, datos bancarios) se guarda cifrada con la clave pública de
   auditoría (clave-auditoria.asc); el original en claro se borra de forma
   segura.
C4 (principio 6, contraseñas). Ninguna cuenta sin contraseña; caducidad
   máxima de 90 días (login.defs y cada cuenta de persona) y mínimo de 1 día;
   longitud mínima 12 en /etc/security/pwquality.conf.
C5 (principio 10, permisos). /srv/compartido/administracion solo accesible
   por root y el grupo administracion (nada escribible ni legible por
   «otros»); ningún binario SUID fuera de los del sistema en /usr/local.
C6 (principio 8, copias). Copia diaria activa en /etc/cron.d/copia-admin que
   genera en /srv/copias un .tar.gz con la carpeta administracion.
EOF
cat > /root/LEEME.txt <<'EOF'
PC-ADMIN-03 — Auditoría interna de cumplimiento (encargo del CISO)

Audita este puesto frente a la política /root/auditoria/politica.txt, deja
tus conclusiones en /root/auditoria/informe.txt y corrige lo que no cumpla.
Las actividades del laboratorio indican el formato de cada entrega.

No bloquees el puerto 7070: es el agente de CyberForge (si lo cortas, el
cortafuegos vuelve solo al estado anterior en unos 20 segundos).
EOF

python3 - "$ESTADO/esperado.json" $FALLOS <<'PY'
import json, sys
fallos = sys.argv[2:]
json.dump({"fallos": fallos, "cumple": [c for c in ("C1","C2","C3","C4","C5","C6") if c not in fallos]},
          open(sys.argv[1], "w"))
PY
chmod 600 "$ESTADO/esperado.json"
echo "Escenario preparado: PC-ADMIN-03 con 4 de 6 controles sin cumplir."
