#!/usr/bin/env bash
# Restaura el estado inicial del laboratorio "Integridad, permisos y copias"
# (servidor de una gestoría tras un incidente). Idempotente: se ejecuta al
# iniciar y al reiniciar la práctica.
set -euo pipefail

source /labs/_common/base.sh
cf_reset_base

# 1. Cuentas: bases de datos originales + las del escenario.
cp -p /opt/cyberforge/baseline/{passwd,shadow,group,gshadow} /etc/
rm -rf /home/*
groupadd rrhh
useradd -m -s /bin/bash -c "Ana Etxeberria (RR. HH.)" -G rrhh ana
useradd -m -s /bin/bash -c "Luis Arana (Comercial)" luis
useradd -m -s /bin/bash -c "Pedro Zabala (RR. HH., baja el 30/11)" -G rrhh pedro
useradd -m -s /bin/bash -c "Cuenta compartida de la oficina" oficina
for u in ana luis pedro oficina; do echo "$u:Gestoria2026" | chpasswd 2>/dev/null; done
# Pedro entraba por SSH con clave: sigue autorizada.
install -d -m 700 -o pedro -g pedro /home/pedro/.ssh
ssh-keygen -q -t ed25519 -N '' -C 'pedro@portatil-casa' -f /tmp/pedro-key
install -m 600 -o pedro -g pedro /tmp/pedro-key.pub /home/pedro/.ssh/authorized_keys
rm -f /tmp/pedro-key /tmp/pedro-key.pub

# 2. Datos de la gestoría (contenido ficticio y determinista).
D=/srv/datos
mkdir -p $D/clientes $D/contratos $D/nominas
cat > $D/clientes/cartera-2026.csv <<'X'
nif;cliente;servicio;cuota
B00000001;Talleres Iturbe SL;contabilidad;180
B00000002;Viajes Arrasate SL;laboral;240
B00000003;Panaderia Goiko;fiscal;95
X
cat > $D/clientes/contactos.csv <<'X'
cliente;contacto;telefono
Talleres Iturbe SL;Miren;600000101
Viajes Arrasate SL;Iker;600000102
X
cat > $D/contratos/alquiler-local.txt <<'X'
Contrato de arrendamiento del local de la calle Mayor 12.
Renta mensual: 1.200 euros. Duracion: 5 anos.
X
cat > $D/contratos/mantenimiento-informatico.txt <<'X'
Contrato de mantenimiento informatico con Soporte Ficticio SL.
Incluye copias de seguridad y actualizaciones mensuales.
X
cat > $D/contratos/proteccion-datos.txt <<'X'
Contrato de encargado del tratamiento (RGPD, art. 28) con la asesoria laboral.
X
for m in enero febrero marzo; do
  printf 'Nomina de %s 2026 (datos ficticios)\nEmpleada: Ana Etxeberria\nBruto: 2.100 euros\n' "$m" > $D/nominas/$m.txt
done
# Manifiesto de referencia, calculado cuando los datos estaban bien.
install -d -m 700 /root/integridad
(cd $D && find . -type f | sort | xargs sha256sum) > /root/integridad/manifiesto-2026-12-01.sha256
# Lo que ha pasado desde entonces: un cambio no autorizado y un borrado.
sed -i 's/;240$/;24/' $D/clientes/cartera-2026.csv
rm -f $D/contratos/proteccion-datos.txt
# Permisos heredados: todo el mundo puede leer (y escribir) las nominas.
chmod 777 $D/nominas
chmod 666 $D/nominas/*.txt

# 3. Carpeta compartida afectada por un ransomware simulado (inofensivo:
#    solo se renombran ficheros y se sustituye su contenido por texto).
C=/srv/compartido
mkdir -p $C/presupuestos $C/plantillas
mk_shared() {
  local root="$1" day="$2"
  mkdir -p "$root/presupuestos" "$root/plantillas"
  printf 'Presupuesto reforma oficina\nTotal: 8.400 euros\n' > "$root/presupuestos/reforma-oficina.txt"
  printf 'Presupuesto auditoria anual\nTotal: 3.150 euros\n' > "$root/presupuestos/auditoria-anual.txt"
  printf 'Plantilla de factura de la gestoria\n' > "$root/plantillas/factura.txt"
  printf 'Plantilla de carta a clientes\n' > "$root/plantillas/carta-clientes.txt"
  # Fichero creado el 8 de diciembre: solo esta en las copias desde ese dia.
  if [[ "$day" -ge 8 ]]; then
    printf 'Presupuestos de diciembre\nCliente Goiko: 640 euros\n' > "$root/presupuestos/presupuestos-diciembre.txt"
  fi
}
mk_shared $C 8
# Referencia para la comprobacion: estado bueno de la carpeta (copia del dia 8).
install -d -m 700 /opt/lab/ref
(cd $C && find . -type f | sort | xargs sha256sum) > /opt/lab/ref/compartido-bueno.sha256
# El "cifrado": cada fichero se sustituye por basura con extension .cifrado.
cifrar() {
  local f
  find "$1" -type f ! -name '*.cifrado' | while read -r f; do
    head -c 64 /dev/urandom | base64 > "$f.cifrado"
    rm -f "$f"
  done
  printf 'Tus ficheros estan cifrados. Paga 2 BTC (SIMULACION DE CYBERFORGE).\n' > "$1/LEEME-RESCATE.txt"
}
cifrar $C
# La sincronizacion con la nube replico el desastre.
mkdir -p /srv/nube-sincronizada
cp -a $C /srv/nube-sincronizada/compartido

# 4. Copias nocturnas (23:00) con su suma SHA-256. La del dia 9 se hizo
#    despues del cifrado, que ocurrio el 9 por la tarde.
B=/srv/copias
mkdir -p $B
tmp=$(mktemp -d)
for day in 07 08; do
  rm -rf "$tmp/compartido"; mk_shared "$tmp/compartido" "$((10#$day))"
  tar -C "$tmp" -czf "$B/compartido-2026-12-$day.tar.gz" compartido
done
rm -rf "$tmp/compartido"; cp -a $C "$tmp/compartido"
tar -C "$tmp" -czf "$B/compartido-2026-12-09.tar.gz" compartido
rm -rf "$tmp"
(cd $B && for f in *.tar.gz; do sha256sum "$f" > "${f%.tar.gz}.sha256"; done)
# Disco externo de la gestoria (vacio).
mkdir -p /srv/externo

# 5. Nota para el alumno.
cat > /root/LEEME.txt <<'X'
srv-gestoria (gestoria Ribera) - situacion tras el incidente del 9 de diciembre

/srv/datos            datos de la gestoria (clientes, contratos, nominas)
/root/integridad/     manifiesto SHA-256 calculado el 1 de diciembre
/srv/compartido       carpeta de trabajo: ¡cifrada por un ransomware!
/srv/nube-sincronizada/compartido   copia sincronizada con la nube
/srv/copias           copias nocturnas (23:00) con su .sha256
/srv/externo          disco externo de la gestoria

Personal: ana (RR. HH.), luis (comercial), pedro (RR. HH., baja el 30/11),
cuenta compartida "oficina". Grupo de RR. HH.: rrhh.
X

# 6. Verificar el estado inicial.
[[ "$(find $C -name '*.cifrado' | wc -l)" -eq 5 ]] || { echo "el escenario de cifrado no se ha creado"; exit 1; }
[[ "$(stat -c %a $D/nominas)" == 777 ]] || { echo "permisos iniciales incorrectos"; exit 1; }
echo "Escenario preparado: gestoria con datos alterados, permisos abiertos y carpeta cifrada"
