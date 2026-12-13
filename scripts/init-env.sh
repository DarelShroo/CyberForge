#!/usr/bin/env bash
# Crea en .env los secretos que falten, con valores aleatorios. Lo que ya está
# no se toca, y los valores no se muestran. Repetirlo es inofensivo.
#
#   scripts/init-env.sh [fichero]      # por defecto, .env
#
# Guarda una copia de ese fichero en lugar seguro: sin él no se puede entrar en
# la base de datos, aunque el volumen siga ahí.
set -euo pipefail
cd "$(dirname "$0")/.."
file="${1:-.env}"

umask 077
touch "$file"
chmod 600 "$file"
# Si la última línea no termina en salto, lo añade para no pegarle la siguiente.
[[ ! -s "$file" || -z "$(tail -c1 "$file")" ]] || echo >> "$file"

added=0
for name in APP_SECRET DB_OWNER_PASSWORD DB_APP_PASSWORD REDIS_PASSWORD METRICS_TOKEN LAB_MANAGER_TOKEN; do
  if ! grep -q "^CYBERFORGE_$name=." "$file"; then
    printf 'CYBERFORGE_%s=%s\n' "$name" "$(openssl rand -hex 32)" >> "$file"
    echo "  + CYBERFORGE_$name"
    added=$((added + 1))
  fi
done
echo "$file: $added secreto(s) nuevos."
if grep -qE '^CYBERFORGE_TRUST_PROXY=("?)([0-9]+|true)\1$' "$file"; then
  echo "Aviso: CYBERFORGE_TRUST_PROXY ya no admite un número de saltos. Pon la IP del proxy (p. ej. 192.168.1.3)." >&2
fi
