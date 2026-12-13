#!/usr/bin/env bash
# Pruebas de extremo a extremo de CyberForge.
#
# Levanta una copia AISLADA de la aplicación (proyecto Docker "cyberforge-e2e",
# puerto 18080; ver scripts/lib/test-stack.sh), ejecuta las pruebas y la destruye
# al terminar. Nunca toca la instancia normal ("cyberforge") ni su progreso.
#
#   scripts/test-e2e.sh            # todas las pruebas e2e
#   KEEP=1 scripts/test-e2e.sh     # no destruir la pila al terminar
set -euo pipefail
cd "$(dirname "$0")/.."
source scripts/lib/test-stack.sh
start_stack

if [[ $# -gt 0 ]]; then files=("$@"); else files=(tests/e2e/*.test.js); fi
node --test --test-concurrency=1 "${files[@]}"
