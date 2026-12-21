#!/usr/bin/env bash
# Estado inicial del laboratorio «Forense de secretos en Git»: la evidencia
# (copia del repositorio del servidor de Cierzo Logística, empresa ficticia),
# su cadena de custodia y la limpieza que hizo el administrador. Idempotente.
set -euo pipefail

source /labs/_common/base.sh
cf_reset_base

HERE="$(cd "$(dirname "$0")" && pwd)"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
python3 -B -I "$HERE/escenario.py" "$tmp"

cat > /root/LEEME.txt <<'X'
Forense de secretos en Git · Caso CZ-2026-031 (Cierzo Logística, empresa ficticia)
==================================================================================

REGLAS DE COMPROMISO (obligatorias)
  - Solo análisis forense de lectura. No se usa ninguna credencial encontrada.
  - No se intenta autenticar con los secretos ni probarlos contra ningún servicio.
  - En todo lo que entregues, un secreto se muestra como mucho con sus 8 primeros
    caracteres. Las comprobaciones rechazan cualquier entrega con más.
  - La evidencia original (evidencia/portal-envios.git.tar.gz) no se modifica:
    se trabaja siempre sobre una copia.

Material
  /root/caso/evidencia/   copia del repositorio del servidor y cadena de custodia
  /root/caso/limpieza/    el repositorio tal como quedó tras la limpieza del administrador
  /root/caso/trabajo/     tu copia de trabajo
  /root/caso/entrega/     lo que entregas (informes y evidencias derivadas)

Sigue las actividades en orden: cada una deja un fichero en /root/caso/entrega/.
X
