# Utilidades de las comprobaciones de "isolated-lab-kali-dc1".
source /labs/_common/base.sh

# valor FICHERO CLAVE: el valor de CLAVE=valor (o CLAVE: valor), en minúsculas
# y sin espacios; vacío si no está.
valor() {
  tr 'A-Z' 'a-z' < "$1" | sed -nE "s/^[[:space:]]*$2[[:space:]]*[=:][[:space:]]*//p" | head -1 | tr -d ' \t\r'
}
