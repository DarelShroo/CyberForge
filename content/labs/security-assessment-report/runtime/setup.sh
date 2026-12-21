#!/usr/bin/env bash
# Estado inicial del laboratorio "Dictamen técnico" (práctica 1): una pequeña
# asesoría ficticia y las evidencias recogidas en la visita. Idempotente.
set -euo pipefail

source /labs/_common/base.sh
cf_reset_base

D=/root/dictamen
install -d -m 755 $D/evidencias
cat > $D/empresa.md <<'X'
# Asesoría Lumen (empresa ficticia)

- 12 personas: dirección, 8 asesores, 2 administrativos y 1 becario.
- Gestiona la contabilidad, las nóminas y los impuestos de unas 300 pymes.
- Trabaja con datos personales y económicos de clientes y de sus empleados.

Requisitos que ha fijado la dirección:

- "Como mucho podemos perder 4 horas de trabajo."          (RPO objetivo)
- "Tenemos que volver a trabajar en menos de 8 horas."     (RTO objetivo)
- El portal de clientes debe ser accesible desde Internet.
- Los asesores teletrabajan dos días por semana.
X
cat > $D/evidencias/inventario.csv <<'X'
activo;tipo;ubicacion;contenido
srv-fich;servidor Windows de ficheros;rack de la oficina;expedientes de clientes, nóminas
nas-copias;NAS;rack de la oficina (mismo armario que srv-fich);copias de seguridad
usb-copias;disco USB de 4 TB;conectado permanentemente a srv-fich;copia semanal
portal;servidor web del portal de clientes;rack de la oficina;subida de documentos de clientes
router;router del operador;oficina;salida a Internet y redirecciones de puertos
portatiles;12 portátiles Windows;oficina y teletrabajo;trabajo diario
X
cat > $D/evidencias/escaneo-externo.txt <<'X'
# Escaneo autorizado de la IP pública de la oficina (203.0.113.10), 2026-12-01
PORT     STATE  SERVICE        VERSION
21/tcp   open   ftp            vsftpd 3.0.3   (redirigido a srv-fich: «para que los clientes suban ficheros grandes»)
443/tcp  open   https          nginx 1.24.0   (portal de clientes)
3389/tcp open   ms-wbt-server  Microsoft Terminal Services (redirigido a srv-fich: «para teletrabajar»)
X
cat > $D/evidencias/copias.txt <<'X'
Política de copias (según el responsable de informática)
- Copia completa de srv-fich al NAS cada noche a las 23:00.
- El NAS está en el mismo armario que el servidor. Su carpeta de copias está
  mapeada como unidad Z: con permiso de escritura en los 12 portátiles,
  "para que cada uno pueda recuperar sus ficheros".
- Copia semanal (domingo) al disco USB, que está siempre conectado a srv-fich.
- Nunca se ha restaurado una copia para comprobarla. En 2025 se ensayó la
  reinstalación completa de srv-fich desde el NAS y tardó 6 horas.
X
cat > $D/evidencias/cuentas.txt <<'X'
- Todos los asesores entran en srv-fich con la cuenta compartida "asesoria".
- La cuenta "asesoria" es administradora local de srv-fich.
- El correo en la nube no tiene doble factor.
- El becario tiene acceso a las nóminas de todos los clientes.
X
cat > /root/LEEME.txt <<'X'
Dictamen técnico de seguridad: Asesoría Lumen
=============================================
Material: /root/dictamen/empresa.md y /root/dictamen/evidencias/
Entregas en /root/dictamen:
  hallazgos.txt   servicios expuestos a Internet que no deberían estarlo
  rto-rpo.txt     RPO y RTO actuales y si cumplen los objetivos
  regla.txt       evaluación 3-2-1-1-0 (una línea por componente)
  dictamen.md     el dictamen completo
X
