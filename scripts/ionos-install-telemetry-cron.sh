#!/usr/bin/env bash
# ==============================================================================
# Kashmir EcoWatch — IONOS VPS Production Build, PM2 Reload & Cron Installer
# ==============================================================================
# Usage on IONOS VPS (via SSH):
#   cd /var/www/kashmir-ecowatch
#   git pull
#   bash scripts/ionos-install-telemetry-cron.sh
# ==============================================================================

set -euo pipefail

APP_DIR="${APP_DIR:-$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)}"
NODE_BIN="${NODE_BIN:-$(command -v node)}"
INTERNAL_ORIGIN="${KEW_INTERNAL_ORIGIN:-http://127.0.0.1:3000}"
LOG_FILE="${KEW_CRON_LOG:-/var/log/kew-telemetry-warmer.log}"

echo "==> [1/4] Building Next.js production bundle in ${APP_DIR}..."
cd "${APP_DIR}"
KEW_VPS_BUILD="${KEW_VPS_BUILD:-1}" npm run build

echo "==> [2/4] Reloading PM2 process(es)..."
if command -v pm2 >/dev/null 2>&1; then
  pm2 reload all --update-env || pm2 restart all
else
  echo "    [NOTE] pm2 not found in PATH; restart your Node/systemd service manually if needed."
fi

echo "==> [3/4] Running initial telemetry cache warm-up against ${INTERNAL_ORIGIN}..."
sleep 3
KEW_INTERNAL_ORIGIN="${INTERNAL_ORIGIN}" "${NODE_BIN}" "${APP_DIR}/scripts/warm-kew-telemetry.mjs" || true

echo "==> [4/4] Registering idempotent 10-minute crontab entry..."
CRON_CMD="*/10 * * * * KEW_INTERNAL_ORIGIN=${INTERNAL_ORIGIN} ${NODE_BIN} ${APP_DIR}/scripts/warm-kew-telemetry.mjs >> ${LOG_FILE} 2>&1"
(crontab -l 2>/dev/null | grep -v "warm-kew-telemetry.mjs" || true; echo "${CRON_CMD}") | crontab -

echo "✅ IONOS Telemetry SSR + 10-Minute Cache Warmer installed!"
echo "   Check status anytime: cat ${APP_DIR}/.cache/kew-telemetry/warmer-status.json"
