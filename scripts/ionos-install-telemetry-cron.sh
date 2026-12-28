#!/usr/bin/env bash
# ==============================================================================
# Kashmir EcoWatch — IONOS VPS Production Build, PM2 Restart & Cron Installer
# ==============================================================================
# Safely targets ONLY Kashmir EcoWatch (/var/www/kashmir-ecoWatch, port 3001,
# PM2 process "kashmir-ecoWatch") without touching any other VPS apps or crons.
# Uses KEW_VPS_BUILD=1 KEW_VPS_CPUS=1 + scripts/vps-worker-heap.cjs so Next.js
# 16's isolatedMemory static worker receives a 3584 MB V8 heap (~2.15 GB peak)
# while keeping total VPS RAM usage ~2.4 GB (well below 5.5 GB free RAM).
# ==============================================================================

set -euo pipefail

export PATH="/opt/plesk/node/25/bin:/usr/local/bin:${PATH}"

APP_DIR="${APP_DIR:-$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)}"
NODE_BIN="${NODE_BIN:-$(command -v node)}"
PM2_BIN="${PM2_BIN:-$(command -v pm2 || echo /root/.npm/_npx/5f7878ce38f1eb13/node_modules/pm2/bin/pm2)}"
PM2_APP_NAME="${KEW_PM2_APP_NAME:-kashmir-ecoWatch}"
INTERNAL_ORIGIN="${KEW_INTERNAL_ORIGIN:-http://127.0.0.1:3001}"
LOG_FILE="${KEW_CRON_LOG:-/var/log/kew-telemetry-warmer.log}"

KEW_WORKER_HEAP_MB="${KEW_WORKER_HEAP_MB:-3584}"

echo "==> [1/4] Building Next.js production bundle in ${APP_DIR} (1 worker, ${KEW_WORKER_HEAP_MB}MB V8 heap)..."
cd "${APP_DIR}"
KEW_WORKER_HEAP_MB="${KEW_WORKER_HEAP_MB}" \
  NODE_OPTIONS="--max-old-space-size=${KEW_WORKER_HEAP_MB} --require ${APP_DIR}/scripts/vps-worker-heap.cjs" \
  KEW_VPS_BUILD=1 \
  KEW_VPS_CPUS=1 \
  npm run build

echo "==> [2/4] Restarting ONLY PM2 process '${PM2_APP_NAME}'..."
if [ -x "${PM2_BIN}" ]; then
  "${PM2_BIN}" restart "${PM2_APP_NAME}"
else
  echo "    [NOTE] pm2 binary not found at ${PM2_BIN}; restart '${PM2_APP_NAME}' manually."
fi

echo "==> [3/4] Running initial telemetry cache warm-up against ${INTERNAL_ORIGIN}..."
sleep 5
KEW_INTERNAL_ORIGIN="${INTERNAL_ORIGIN}" "${NODE_BIN}" "${APP_DIR}/scripts/warm-kew-telemetry.mjs" || true

echo "==> [4/4] Registering idempotent 10-minute crontab entry for KEW..."
CRON_CMD="*/10 * * * * KEW_INTERNAL_ORIGIN=${INTERNAL_ORIGIN} ${NODE_BIN} ${APP_DIR}/scripts/warm-kew-telemetry.mjs >> ${LOG_FILE} 2>&1"
(crontab -l 2>/dev/null | grep -v "warm-kew-telemetry.mjs" || true; echo "${CRON_CMD}") | crontab -

echo "✅ IONOS Telemetry SSR + 10-Minute Cache Warmer installed for ${PM2_APP_NAME}!"
echo "   Check status anytime: cat ${APP_DIR}/.cache/kew-telemetry/warmer-status.json"
