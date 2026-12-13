#!/usr/bin/env bash
# Pruebas de interfaz (Playwright) de CyberForge.
#
# Igual que scripts/test-e2e.sh: levanta una copia AISLADA (proyecto Docker
# "cyberforge-e2e", puerto 18080), ejecuta Playwright y la destruye. Nunca
# toca la instancia normal ("cyberforge", puerto 8080) ni su progreso.
#
#   scripts/test-ui.sh                       # todas las pruebas de interfaz
#   scripts/test-ui.sh tests/playwright/library.spec.ts
#   KEEP=1 scripts/test-ui.sh                # no destruir la pila al terminar
#   REUSE=1 scripts/test-ui.sh               # usar la pila ya levantada (sin reconstruir)
set -euo pipefail
cd "$(dirname "$0")/.."
source scripts/lib/test-stack.sh
[[ -n "${REUSE:-}" ]] || start_stack

npx playwright test "$@"
