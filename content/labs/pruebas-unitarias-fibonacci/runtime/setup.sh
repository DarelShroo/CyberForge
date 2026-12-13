#!/usr/bin/env bash
# Estado inicial del laboratorio "Pruebas unitarias y credenciales en el código" (PPS01).
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source /labs/_common/base.sh
cf_reset_base

P=/root/proyecto
install -d -m 755 "$P"
install -m 644 "$HERE/files/ejemplo.py" "$HERE/files/test_ejemplo.py" "$HERE/files/conexion.py" "$HERE/files/bd.py" "$P/"
install -m 755 "$HERE/files/revisar-secretos.py" /usr/local/bin/revisar-secretos
install -d -m 750 /etc/pedidos
printf 'usuario=app_pedidos\ncontrasena=Pedidos.2024!\n' > /etc/pedidos/credenciales
chmod 600 /etc/pedidos/credenciales

cat > /root/LEEME.txt <<'TXT'
Proyecto del equipo de Julián (/root/proyecto). Python 3 con unittest
(el equivalente de PHPUnit). Tareas:
 1. elementos.txt: en qué línea de test_ejemplo.py aparece cada elemento
    (preprocesamiento, comentario, variable, funcion, sentencia), con el
    formato «elemento: número».
 2. fibo.py: función fibonacci(n) que devuelve los n primeros números de la
    sucesión (0, 1, 1, 2, 3, 5, …), con comentarios y control de errores.
 3. test_fibo.py: pruebas unitarias; como mínimo, que el quinto número es 3.
 4. Las pruebas deben detectar implementaciones erróneas, no solo aprobar.
 5. conexion.py: el análisis estático (revisar-secretos) avisa de
    credenciales escritas en el código. Corrígelo sin romper la conexión.
Ejecutar las pruebas: cd /root/proyecto && python3 -m unittest -v
TXT
echo "Escenario preparado: /root/proyecto"
