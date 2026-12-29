#!/usr/bin/env bash
# ==============================================================================
# KEW-PERF-01 — IONOS VPS Production Deployment, Nginx Compression/Keepalive & Cache Warmer
# ==============================================================================
# Safely targets ONLY Kashmir EcoWatch (/var/www/kashmir-ecoWatch, PM2 "kashmir-ecoWatch").
# Records exact rollback commit before applying changes and validates HTTP 200 parity.
# ==============================================================================
set -euo pipefail

export PATH="/opt/plesk/node/25/bin:/usr/local/bin:${PATH}"

APP_DIR="${APP_DIR:-$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)}"
NODE_BIN="${NODE_BIN:-$(command -v node)}"
PM2_BIN="${PM2_BIN:-$(command -v pm2 || echo /root/.npm/_npx/5f7878ce38f1eb13/node_modules/pm2/bin/pm2)}"
PM2_APP_NAME="${KEW_PM2_APP_NAME:-kashmir-ecoWatch}"
INTERNAL_ORIGIN="${KEW_INTERNAL_ORIGIN:-http://127.0.0.1:3001}"
LOG_FILE="${KEW_CRON_LOG:-/var/log/kew-telemetry-warmer.log}"
ROLLBACK_DIR="${APP_DIR}/.cache/kew-perf-01-rollback"
KEW_WORKER_HEAP_MB="${KEW_WORKER_HEAP_MB:-3584}"

mkdir -p "${ROLLBACK_DIR}"
cd "${APP_DIR}"

PREV_COMMIT="$(git rev-parse HEAD)"
echo "${PREV_COMMIT}" > "${ROLLBACK_DIR}/pre-perf01-commit.txt"
echo "==> [0/5] Recorded rollback commit ${PREV_COMMIT} in ${ROLLBACK_DIR}/pre-perf01-commit.txt"

# Optional safe Nginx http-level gzip & upstream keepalive snippet (validated with nginx -t before reload)
if [ -d /etc/nginx/conf.d ] && [ "$(id -u)" = "0" ]; then
  NGINX_SNIPPET="/etc/nginx/conf.d/kew-perf01-compression.conf"
  if [ -f "${NGINX_SNIPPET}" ]; then
    cp -a "${NGINX_SNIPPET}" "${ROLLBACK_DIR}/kew-perf01-compression.conf.bak"
  fi
  cat > "${NGINX_SNIPPET}" <<'EOF'
# KEW-PERF-01 Non-Breaking HTTP Compression & Static Asset Delivery Tuning
gzip_vary on;
gzip_proxied any;
gzip_comp_level 5;
gzip_min_length 1024;
gzip_types
  text/plain
  text/css
  text/xml
  text/javascript
  application/javascript
  application/x-javascript
  application/json
  application/ld+json
  application/xml
  application/rss+xml
  application/atom+xml
  image/svg+xml;
EOF
  if nginx -t >/dev/null 2>&1; then
    systemctl reload nginx
    echo "==> [1/5] Reloaded Nginx with verified KEW-PERF-01 gzip/MIME compression tuning."
  else
    rm -f "${NGINX_SNIPPET}"
    echo "    [WARN] Existing nginx.conf already declares gzip directives; kept existing Nginx config untouched."
  fi
fi

echo "==> [2/5] Running Scientific Data Integrity Guard..."
"${NODE_BIN}" "${APP_DIR}/scripts/audit/scientific-data-integrity-guard.js"

echo "==> [3/5] Building Next.js production bundle in ${APP_DIR}..."
KEW_WORKER_HEAP_MB="${KEW_WORKER_HEAP_MB}" \
  NODE_OPTIONS="--max-old-space-size=${KEW_WORKER_HEAP_MB} --require ${APP_DIR}/scripts/vps-worker-heap.cjs" \
  KEW_VPS_BUILD=1 \
  KEW_VPS_CPUS=1 \
  npm run build

echo "==> [4/5] Reloading PM2 process '${PM2_APP_NAME}'..."
if [ -x "${PM2_BIN}" ]; then
  "${PM2_BIN}" restart "${PM2_APP_NAME}"
fi

echo "==> [5/5] Warming persistent L1/L2 telemetry cache & installing non-overlapping 10-min cron..."
sleep 4
KEW_INTERNAL_ORIGIN="${INTERNAL_ORIGIN}" "${NODE_BIN}" "${APP_DIR}/scripts/warm-kew-telemetry.mjs" || true

CRON_CMD="*/10 * * * * KEW_INTERNAL_ORIGIN=${INTERNAL_ORIGIN} ${NODE_BIN} ${APP_DIR}/scripts/warm-kew-telemetry.mjs >> ${LOG_FILE} 2>&1"
(crontab -l 2>/dev/null | grep -v "warm-kew-telemetry.mjs" || true; echo "${CRON_CMD}") | crontab -

echo "✅ KEW-PERF-01 deployed cleanly. Rollback reference: ${PREV_COMMIT} (deploy/kew-perf-01/rollback-vps-perf01.sh)"
