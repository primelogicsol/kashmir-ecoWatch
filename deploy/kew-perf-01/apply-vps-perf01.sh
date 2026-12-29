#!/usr/bin/env bash
# ==============================================================================
# KEW-PERF-01 — Kashmir EcoWatch Scoped Production Deployment Script
# ==============================================================================
# Strictly scoped to Kashmir EcoWatch (/var/www/kashmir-ecoWatch, PM2 process
# "kashmir-ecoWatch" on 127.0.0.1:3001, and /etc/nginx/sites-available/kashmir-ecowatch.conf).
#
# ORDER OF OPERATIONS:
#   1. Snapshot pre-deployment commit, branch, working-tree diff, PM2 state,
#      KEW-only Nginx vhost, and KEW-only cron BEFORE changing git branches.
#   2. Fetch and checkout the certified release ref (origin/perf/kew-perf-01).
#   3. Apply KEW-only gzip directives inside server_name kashmir-ecowatch.com
#      (zero global /etc/nginx/conf.d changes affecting other hosted sites).
#   4. Run 15-check Scientific Data Integrity Guard + production Next.js build.
#   5. Reload ONLY PM2 "kashmir-ecoWatch", warm all 15 L1/L2 telemetry endpoints,
#      and ensure the idempotent KEW 10-minute cron entry is active.
# ==============================================================================
set -euo pipefail

export PATH="/opt/plesk/node/25/bin:/usr/local/bin:${PATH}"

APP_DIR="${APP_DIR:-/var/www/kashmir-ecoWatch}"
TARGET_BRANCH="${KEW_TARGET_BRANCH:-perf/kew-perf-01}"
TARGET_REMOTE_REF="${KEW_TARGET_REMOTE_REF:-origin/perf/kew-perf-01}"
NODE_BIN="${NODE_BIN:-$(command -v node)}"
PM2_BIN="${PM2_BIN:-$(command -v pm2 || echo /root/.npm/_npx/5f7878ce38f1eb13/node_modules/pm2/bin/pm2)}"
PM2_APP_NAME="${KEW_PM2_APP_NAME:-kashmir-ecoWatch}"
INTERNAL_ORIGIN="${KEW_INTERNAL_ORIGIN:-http://127.0.0.1:3001}"
LOG_FILE="${KEW_CRON_LOG:-/var/log/kew-telemetry-warmer.log}"
KEW_NGINX_VHOST="${KEW_NGINX_VHOST:-/etc/nginx/sites-available/kashmir-ecowatch.conf}"
ROLLBACK_DIR="${APP_DIR}/.cache/kew-perf-01-rollback"
KEW_WORKER_HEAP_MB="${KEW_WORKER_HEAP_MB:-3584}"

mkdir -p "${ROLLBACK_DIR}"
cd "${APP_DIR}"

# ── [1/7] Snapshot Actual Running Pre-Deployment State BEFORE Branch Checkout ─
CURRENT_COMMIT="$(git rev-parse HEAD)"
CURRENT_BRANCH="$(git rev-parse --abbrev-ref HEAD)"

if [ "${CURRENT_BRANCH}" != "${TARGET_BRANCH}" ]; then
  echo "${CURRENT_COMMIT}" > "${ROLLBACK_DIR}/pre-perf01-commit.txt"
  echo "${CURRENT_BRANCH}" > "${ROLLBACK_DIR}/pre-perf01-branch.txt"
  git status --short > "${ROLLBACK_DIR}/pre-perf01-status.txt"
  git diff > "${ROLLBACK_DIR}/pre-perf01-working-tree.patch"
  echo "==> [1/7] Recorded pre-deployment commit ${CURRENT_COMMIT} (branch: ${CURRENT_BRANCH})"
elif [ ! -f "${ROLLBACK_DIR}/pre-perf01-commit.txt" ]; then
  if [ -n "${PRE_DEPLOY_COMMIT:-}" ]; then
    echo "${PRE_DEPLOY_COMMIT}" > "${ROLLBACK_DIR}/pre-perf01-commit.txt"
    echo "${PRE_DEPLOY_BRANCH:-master}" > "${ROLLBACK_DIR}/pre-perf01-branch.txt"
    echo "==> [1/7] Recorded explicit PRE_DEPLOY_COMMIT ${PRE_DEPLOY_COMMIT}"
  else
    echo "ERROR: Working directory is already on ${TARGET_BRANCH} and no pre-perf01-commit.txt exists." >&2
    echo "       Pass PRE_DEPLOY_COMMIT=<running-prod-sha> to preserve a valid rollback target." >&2
    exit 1
  fi
else
  echo "==> [1/7] Preserving existing pre-deployment rollback commit $(cat "${ROLLBACK_DIR}/pre-perf01-commit.txt")"
fi

# Abort safely if uncommitted tracked modifications exist on VPS (never clobber work)
if [ -n "$(git status --porcelain --untracked-files=no)" ]; then
  echo "ERROR: Uncommitted tracked changes detected in ${APP_DIR}. Saved patch to ${ROLLBACK_DIR}/pre-perf01-working-tree.patch; aborting checkout to prevent data loss." >&2
  exit 1
fi

# Snapshot PM2 configuration (only read/copy, never mutating other processes)
if [ -x "${PM2_BIN}" ]; then
  "${PM2_BIN}" describe "${PM2_APP_NAME}" > "${ROLLBACK_DIR}/pre-perf01-pm2-describe.txt" 2>&1 || true
  if [ -f /root/.pm2/dump.pm2 ]; then
    cp -a /root/.pm2/dump.pm2 "${ROLLBACK_DIR}/pre-perf01-dump.pm2"
  fi
fi

# Snapshot KEW-only Nginx vhost (only once so re-runs never overwrite the clean pre-perf01 backup)
if [ -f "${KEW_NGINX_VHOST}" ] && [ ! -f "${ROLLBACK_DIR}/kashmir-ecowatch.conf.pre-perf01.bak" ]; then
  cp -a "${KEW_NGINX_VHOST}" "${ROLLBACK_DIR}/kashmir-ecowatch.conf.pre-perf01.bak"
fi

# Snapshot KEW-only cron line(s) and full crontab reference (only once before deploy)
if [ ! -f "${ROLLBACK_DIR}/pre-perf01-crontab-full.bak" ]; then
  (crontab -l 2>/dev/null || true) > "${ROLLBACK_DIR}/pre-perf01-crontab-full.bak"
  (crontab -l 2>/dev/null | grep "warm-kew-telemetry.mjs" || true) > "${ROLLBACK_DIR}/pre-perf01-kew-cron.txt"
fi

# ── [2/7] Fetch & Checkout Certified Release Branch perf/kew-perf-01 ──────────
echo "==> [2/7] Fetching ${TARGET_REMOTE_REF} and checking out ${TARGET_BRANCH}..."
git fetch origin "${TARGET_BRANCH}"
git checkout -B "${TARGET_BRANCH}" "${TARGET_REMOTE_REF}"
DEPLOYED_COMMIT="$(git rev-parse HEAD)"
echo "${DEPLOYED_COMMIT}" > "${ROLLBACK_DIR}/deployed-perf01-commit.txt"
echo "    Checked out certified commit: ${DEPLOYED_COMMIT}"

# ── [3/7] Apply KEW-Only Vhost Gzip Compression (Zero Global Nginx Changes) ──
# Ensure no global /etc/nginx/conf.d/kew-perf01-compression.conf ever exists
if [ -f /etc/nginx/conf.d/kew-perf01-compression.conf ]; then
  rm -f /etc/nginx/conf.d/kew-perf01-compression.conf
fi

if [ -f "${KEW_NGINX_VHOST}" ] && [ "$(id -u)" = "0" ]; then
  if ! grep -q "BEGIN KEW-PERF-01 VHOST COMPRESSION" "${KEW_NGINX_VHOST}"; then
    "${NODE_BIN}" - "${KEW_NGINX_VHOST}" <<'NODE_EOF'
const fs = require('fs');
const vhostPath = process.argv[2];
const src = fs.readFileSync(vhostPath, 'utf8');
const anchor = '    server_name kashmir-ecowatch.com;\n';
if (!src.includes(anchor)) {
  process.exit(0);
}
const snippet = `${anchor}
    # BEGIN KEW-PERF-01 VHOST COMPRESSION (Scoped strictly to kashmir-ecowatch.com)
    gzip on;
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
    # END KEW-PERF-01 VHOST COMPRESSION
`;
fs.writeFileSync(vhostPath, src.replace(anchor, snippet), 'utf8');
NODE_EOF
    if nginx -t >/dev/null 2>&1; then
      systemctl reload nginx
      echo "==> [3/7] Reloaded Nginx with KEW-scoped vhost compression in ${KEW_NGINX_VHOST}."
    else
      cp -a "${ROLLBACK_DIR}/kashmir-ecowatch.conf.pre-perf01.bak" "${KEW_NGINX_VHOST}"
      echo "    [WARN] nginx -t rejected vhost edit; restored original ${KEW_NGINX_VHOST} untouched."
    fi
  else
    echo "==> [3/7] KEW-scoped vhost compression already present in ${KEW_NGINX_VHOST}."
  fi
fi

# ── [4/7] Run 15-Check Scientific Data Integrity Guard ───────────────────────
echo "==> [4/7] Running Scientific Data Integrity Guard..."
"${NODE_BIN}" "${APP_DIR}/scripts/audit/scientific-data-integrity-guard.js"

# ── [5/7] Build Production Next.js Bundle (VPS 1-Worker Heap Safe Mode) ──────
echo "==> [5/7] Building Next.js production bundle in ${APP_DIR}..."
KEW_WORKER_HEAP_MB="${KEW_WORKER_HEAP_MB}" \
  NODE_OPTIONS="--max-old-space-size=${KEW_WORKER_HEAP_MB} --require ${APP_DIR}/scripts/vps-worker-heap.cjs" \
  KEW_VPS_BUILD=1 \
  KEW_VPS_CPUS=1 \
  npm run build

# ── [6/7] Reload ONLY PM2 Process 'kashmir-ecoWatch' ─────────────────────────
echo "==> [6/7] Reloading PM2 process '${PM2_APP_NAME}'..."
if [ -x "${PM2_BIN}" ]; then
  "${PM2_BIN}" reload "${PM2_APP_NAME}" || "${PM2_BIN}" restart "${PM2_APP_NAME}"
  "${PM2_BIN}" save >/dev/null 2>&1 || true
fi

# ── [7/7] Warm Persistent L1/L2 Telemetry Cache & Preserve Non-KEW Crons ─────
echo "==> [7/7] Warming all 15 L1/L2 telemetry caches & verifying KEW 10-min cron..."
sleep 4
KEW_INTERNAL_ORIGIN="${INTERNAL_ORIGIN}" "${NODE_BIN}" "${APP_DIR}/scripts/warm-kew-telemetry.mjs"

CRON_CMD="*/10 * * * * KEW_INTERNAL_ORIGIN=${INTERNAL_ORIGIN} ${NODE_BIN} ${APP_DIR}/scripts/warm-kew-telemetry.mjs >> ${LOG_FILE} 2>&1"
(crontab -l 2>/dev/null | grep -v "warm-kew-telemetry.mjs" || true; echo "${CRON_CMD}") | crontab -

echo "✅ KEW-PERF-01 deployed (${DEPLOYED_COMMIT}). Pre-deploy rollback commit: $(cat "${ROLLBACK_DIR}/pre-perf01-commit.txt")"
