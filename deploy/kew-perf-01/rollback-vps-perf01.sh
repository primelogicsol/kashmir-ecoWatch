#!/usr/bin/env bash
# ==============================================================================
# KEW-PERF-01 / KEW-PERF-02 — Full-State Scoped Production Rollback Script
# ==============================================================================
# Restores:
#   1. Exact pre-deployment git branch & commit (from pre-perf01-commit.txt)
#      plus any pre-deployment working-tree patch if non-empty.
#   2. Lossless hd-anie-store.json archive if backed up before compaction.
#   3. Exact pre-deployment KEW Nginx virtual host (/etc/nginx/sites-available/kashmir-ecowatch.conf).
#   4. Exact pre-deployment KEW cron entry (from pre-perf01-kew-cron.txt) while
#      leaving all non-KEW cron jobs untouched.
#   5. Production Next.js build, PM2 'kashmir-ecoWatch' process reload + save,
#      and live telemetry cache warm-up on http://127.0.0.1:3001.
# ==============================================================================
set -euo pipefail

export PATH="/opt/plesk/node/25/bin:/usr/local/bin:${PATH}"

APP_DIR="${APP_DIR:-/var/www/kashmir-ecoWatch}"
NODE_BIN="${NODE_BIN:-$(command -v node)}"
PM2_BIN="${PM2_BIN:-$(command -v pm2 || echo /root/.npm/_npx/5f7878ce38f1eb13/node_modules/pm2/bin/pm2)}"
PM2_APP_NAME="${KEW_PM2_APP_NAME:-kashmir-ecoWatch}"
INTERNAL_ORIGIN="${KEW_INTERNAL_ORIGIN:-http://127.0.0.1:3001}"
KEW_NGINX_VHOST="${KEW_NGINX_VHOST:-/etc/nginx/sites-available/kashmir-ecowatch.conf}"
ROLLBACK_DIR="${APP_DIR}/.cache/kew-perf-01-rollback"
KEW_WORKER_HEAP_MB="${KEW_WORKER_HEAP_MB:-3584}"
TARGET_COMMIT="${1:-}"

cd "${APP_DIR}"

if [ -z "${TARGET_COMMIT}" ] && [ -f "${ROLLBACK_DIR}/pre-perf01-commit.txt" ]; then
  TARGET_COMMIT="$(tr -d '[:space:]' < "${ROLLBACK_DIR}/pre-perf01-commit.txt")"
fi
TARGET_COMMIT="${TARGET_COMMIT:-60e7d5bc19423b1587de20d20f0faa9ac1cf8533}"

TARGET_BRANCH="master"
if [ -f "${ROLLBACK_DIR}/pre-perf01-branch.txt" ]; then
  SAVED_BRANCH="$(tr -d '[:space:]' < "${ROLLBACK_DIR}/pre-perf01-branch.txt")"
  if [ -n "${SAVED_BRANCH}" ] && [ "${SAVED_BRANCH}" != "HEAD" ]; then
    TARGET_BRANCH="${SAVED_BRANCH}"
  fi
fi

echo "==> [1/6] Restoring git branch '${TARGET_BRANCH}' at pre-deployment commit ${TARGET_COMMIT}..."
git checkout "${TARGET_BRANCH}" 2>/dev/null || true
git reset --hard "${TARGET_COMMIT}"

if [ -s "${ROLLBACK_DIR}/pre-perf01-working-tree.patch" ]; then
  echo "    Re-applying pre-deployment working-tree patch..."
  git apply "${ROLLBACK_DIR}/pre-perf01-working-tree.patch" || true
fi

if [ -f "${ROLLBACK_DIR}/hd-anie-store.pre-perf02.json.gz" ]; then
  echo "==> [2/6] Restoring backed-up data/hd-anie-store.json..."
  gzip -dc "${ROLLBACK_DIR}/hd-anie-store.pre-perf02.json.gz" > "${APP_DIR}/data/hd-anie-store.json"
fi

echo "==> [3/6] Restoring pre-deployment KEW Nginx configuration..."
if [ -f /etc/nginx/conf.d/kew-perf01-compression.conf ] && [ "$(id -u)" = "0" ]; then
  rm -f /etc/nginx/conf.d/kew-perf01-compression.conf
fi
if [ -f "${ROLLBACK_DIR}/kashmir-ecowatch.conf.pre-perf01.bak" ] && [ "$(id -u)" = "0" ]; then
  cp -a "${ROLLBACK_DIR}/kashmir-ecowatch.conf.pre-perf01.bak" "${KEW_NGINX_VHOST}"
  if nginx -t >/dev/null 2>&1; then
    systemctl reload nginx
    echo "    Restored ${KEW_NGINX_VHOST} and reloaded Nginx."
  fi
fi

echo "==> [4/6] Restoring pre-deployment KEW cron entry (preserving all non-KEW crons)..."
if [ -f "${ROLLBACK_DIR}/pre-perf01-kew-cron.txt" ]; then
  (
    crontab -l 2>/dev/null | grep -v "warm-kew-telemetry.mjs" || true
    cat "${ROLLBACK_DIR}/pre-perf01-kew-cron.txt"
  ) | sed '/^[[:space:]]*$/d' | crontab -
fi

echo "==> [5/6] Rebuilding pre-deployment Next.js release and reloading PM2 '${PM2_APP_NAME}'..."
KEW_WORKER_HEAP_MB="${KEW_WORKER_HEAP_MB}" \
  NODE_OPTIONS="--max-old-space-size=${KEW_WORKER_HEAP_MB} --require ${APP_DIR}/scripts/vps-worker-heap.cjs" \
  KEW_VPS_BUILD=1 \
  KEW_VPS_CPUS=1 \
  npm run build

if [ -x "${PM2_BIN}" ]; then
  "${PM2_BIN}" reload "${PM2_APP_NAME}" || "${PM2_BIN}" restart "${PM2_APP_NAME}"
  "${PM2_BIN}" save >/dev/null 2>&1 || true
fi

echo "==> [6/6] Warming pre-deployment telemetry endpoints on ${INTERNAL_ORIGIN}..."
sleep 4
if [ -f "${APP_DIR}/scripts/warm-kew-telemetry.mjs" ]; then
  KEW_INTERNAL_ORIGIN="${INTERNAL_ORIGIN}" "${NODE_BIN}" "${APP_DIR}/scripts/warm-kew-telemetry.mjs" || true
fi

echo "✅ Full-state rollback to ${TARGET_BRANCH} @ ${TARGET_COMMIT} completed."
