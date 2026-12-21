# Utilidades de las comprobaciones de "security-assessment-report". Convención:
# la última línea impresa es el mensaje para el alumno; 0 = superada, 1 = no.
pass() { echo "$1"; exit 0; }
fail() { echo "$1"; exit 1; }
D=/root/dictamen
