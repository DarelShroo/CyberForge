# Utilidades de las comprobaciones de "integrity-backup". Convención: la
# última línea impresa es el mensaje para el alumno; 0 = superada, 1 = no.
pass() { echo "$1"; exit 0; }
fail() { echo "$1"; exit 1; }

DATOS=/srv/datos
COMPARTIDO=/srv/compartido
REF=/opt/lab/ref/compartido-bueno.sha256

# Comprueba que un directorio contiene exactamente los ficheros de la copia
# buena (día 8), con el mismo contenido. Imprime el primer problema.
same_as_good_copy() {
  local dir="$1" expected actual
  [[ -d "$dir" ]] || { echo "no existe $dir"; return 1; }
  expected="$(awk '{print $2}' "$REF")"
  actual="$(cd "$dir" && find . -type f | sort)"
  if [[ "$expected" != "$actual" ]]; then
    local missing extra
    missing="$(comm -23 <(echo "$expected") <(echo "$actual") | head -3 | xargs)"
    extra="$(comm -13 <(echo "$expected") <(echo "$actual") | head -3 | xargs)"
    [[ -n "$missing" ]] && echo "faltan: $missing"
    [[ -n "$extra" ]] && echo "sobran: $extra"
    return 1
  fi
  (cd "$dir" && sha256sum --quiet -c "$REF" >/dev/null 2>&1) || { echo "el contenido no coincide con la copia buena"; return 1; }
}
