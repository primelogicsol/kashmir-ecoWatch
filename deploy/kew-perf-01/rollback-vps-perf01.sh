#!/usr/bin/env bash
# ==============================================================================
# KEW-PERF-01 — Instant Tested Production Rollback Script
# ==============================================================================
set -euo pipefail

export PATH="/opt/plesk/node/25/bin:/usr/local/bin:${PATH}"

APP_DIR="${APP_DIR:-$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)}"
PM2_BIN="${PM2_BIN:-$(command -v pm2 || echo /root/.npm/_npx/5f7878ce38f1eb13/node_modules/pm2/bin/pm2)}"
PM2_APP_NAME="${KEW_PM2_APP_NAME:-kashmir-ecoWatch}"
ROLLBACK_DIR="${APP_DIR}/.cache/kew-perf-01-rollback"
KEW_WORKER_HEAP_MB="${KEW_WORKER_HEAP_MB:-3584}"
TARGET_COMMIT="${1:-}"

cd "${APP_DIR}"

if [ -z "${TARGET_COMMIT}" ] && [ -f "${ROLLBACK_DIR}/pre-perf01-commit.txt" ]; then
  TARGET_COMMIT="$(cat "${ROLLBACK_DIR}/pre-perf01-commit.txt" | tr -d '[:space:]')"
fi
TARGET_COMMIT="${TARGET_COMMIT:-60e7d5bc19423b1587de20d20f0faa9ac1cf8533}"

echo "==> Rolling back ${APP_DIR} to ${TARGET_COMMIT}..."
git checkout "${TARGET_COMMIT}"

if [ -f /etc/nginx/conf.d/kew-perf01-compression.conf ] && [ "$(id -u)" = "0" ]; then
  rm -f /etc/nginx/conf.d/kew-perf01-compression.conf
  nginx -t && systemctl reload nginx
fi

KEW_WORKER_HEAP_MB="${KEW_WORKER_HEAP_MB}" \
  NODE_OPTIONS="--max-old-space-size=${KEW_WORKER_HEAP_MB} --require ${APP_DIR}/scripts/vps-worker-heap.cjs" \
  KEW_VPS_BUILD=1 \
  KEW_VPS_CPUS=1 \
  npm run build

if [ -x "${PM2_BIN}" ]; then
  "${PM2_BIN}" restart "${PM2_APP_NAME}"
fi

echo "✅ Rollback to ${TARGET_COMMIT} completed."
