#!/usr/bin/env bash
# Actualiza el panel a la última versión de la rama principal y reinicia el servicio.
# Uso: sudo ./deploy/update.sh
set -euo pipefail
cd "$(dirname "$0")/.."

git pull --ff-only
npm ci
npm run build
npm run build:server
systemctl restart panel

echo "Panel actualizado y reiniciado."
