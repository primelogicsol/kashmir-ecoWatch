#!/usr/bin/env bash
# ==============================================================================
# KEW-PERF-01 / KEW-PERF-02 — Kashmir EcoWatch Scoped Production Deployment Script
# ==============================================================================
# Strictly scoped to Kashmir EcoWatch (/var/www/kashmir-ecoWatch, PM2 process
# "kashmir-ecoWatch" on 127.0.0.1:3001, and /etc/nginx/sites-available/kashmir-ecowatch.conf).
#
# ORDER OF OPERATIONS:
#   1. Snapshot pre-deployment commit, branch, working-tree diff, PM2 state,
#      KEW-only Nginx vhost, and KEW-only cron BEFORE changing git branches.
#   2. Fetch and checkout the certified release ref (origin/perf/kew-perf-01).
#   3. Safely back up and compact oversized runtime data/hd-anie-store.json
#      (preserving 100% of published/reviewed/human-assigned records).
#   4. Apply KEW-only Nginx vhost optimizations (HTTP/2, upstream keepalive,
#      direct /_next/static/ sendfile, and gzip) strictly inside kashmir-ecowatch.conf.
#   5. Run 15-check Scientific Data Integrity Guard + production Next.js build.
#   6. Reload ONLY PM2 "kashmir-ecoWatch", warm all 19 telemetry/SSR/index caches,
#      and ensure the idempotent KEW 10-minute cron entry is active.
# ==============================================================================
set -euo pipefail

export PATH="/opt/plesk/node/25/bin:/usr/local/bin:${PATH}"

APP_DIR="${APP_DIR:-/var/www/kashmir-ecoWatch}"
TARGET_BRANCH="${KEW_TARGET_BRANCH:-master}"
TARGET_REMOTE_REF="${KEW_TARGET_REMOTE_REF:-origin/master}"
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

# ── [1/8] Snapshot Actual Running Pre-Deployment State BEFORE Branch Checkout ─
CURRENT_COMMIT="$(git rev-parse HEAD)"
CURRENT_BRANCH="$(git rev-parse --abbrev-ref HEAD)"

if [ "${CURRENT_BRANCH}" != "${TARGET_BRANCH}" ] && [ ! -f "${ROLLBACK_DIR}/pre-perf01-commit.txt" ]; then
  echo "${CURRENT_COMMIT}" > "${ROLLBACK_DIR}/pre-perf01-commit.txt"
  echo "${CURRENT_BRANCH}" > "${ROLLBACK_DIR}/pre-perf01-branch.txt"
  git status --short > "${ROLLBACK_DIR}/pre-perf01-status.txt"
  git diff > "${ROLLBACK_DIR}/pre-perf01-working-tree.patch"
  echo "==> [1/8] Recorded pre-deployment commit ${CURRENT_COMMIT} (branch: ${CURRENT_BRANCH})"
elif [ ! -f "${ROLLBACK_DIR}/pre-perf01-commit.txt" ]; then
  if [ -n "${PRE_DEPLOY_COMMIT:-}" ]; then
    echo "${PRE_DEPLOY_COMMIT}" > "${ROLLBACK_DIR}/pre-perf01-commit.txt"
    echo "${PRE_DEPLOY_BRANCH:-master}" > "${ROLLBACK_DIR}/pre-perf01-branch.txt"
    echo "==> [1/8] Recorded explicit PRE_DEPLOY_COMMIT ${PRE_DEPLOY_COMMIT}"
  else
    echo "ERROR: Working directory is already on ${TARGET_BRANCH} and no pre-perf01-commit.txt exists." >&2
    exit 1
  fi
else
  echo "==> [1/8] Preserving pre-deployment rollback commit $(cat "${ROLLBACK_DIR}/pre-perf01-commit.txt") (branch: $(cat "${ROLLBACK_DIR}/pre-perf01-branch.txt" 2>/dev/null || echo master))"
fi

if [ -n "$(git status --porcelain --untracked-files=no)" ]; then
  echo "ERROR: Uncommitted tracked changes detected in ${APP_DIR}; aborting checkout to prevent data loss." >&2
  exit 1
fi

if [ -x "${PM2_BIN}" ] && [ ! -f "${ROLLBACK_DIR}/pre-perf01-pm2-describe.txt" ]; then
  "${PM2_BIN}" describe "${PM2_APP_NAME}" > "${ROLLBACK_DIR}/pre-perf01-pm2-describe.txt" 2>&1 || true
  if [ -f /root/.pm2/dump.pm2 ]; then
    cp -a /root/.pm2/dump.pm2 "${ROLLBACK_DIR}/pre-perf01-dump.pm2"
  fi
fi

if [ -f "${KEW_NGINX_VHOST}" ] && [ ! -f "${ROLLBACK_DIR}/kashmir-ecowatch.conf.pre-perf01.bak" ]; then
  cp -a "${KEW_NGINX_VHOST}" "${ROLLBACK_DIR}/kashmir-ecowatch.conf.pre-perf01.bak"
fi

if [ ! -f "${ROLLBACK_DIR}/pre-perf01-crontab-full.bak" ]; then
  (crontab -l 2>/dev/null || true) > "${ROLLBACK_DIR}/pre-perf01-crontab-full.bak"
  (crontab -l 2>/dev/null | grep "warm-kew-telemetry.mjs" || true) > "${ROLLBACK_DIR}/pre-perf01-kew-cron.txt"
fi

# ── [2/8] Fetch & Checkout Certified Release Branch perf/kew-perf-01 ──────────
echo "==> [2/8] Fetching ${TARGET_REMOTE_REF} and checking out ${TARGET_BRANCH}..."
git fetch origin "${TARGET_BRANCH}"
git checkout -B "${TARGET_BRANCH}" "${TARGET_REMOTE_REF}"
DEPLOYED_COMMIT="$(git rev-parse HEAD)"
echo "${DEPLOYED_COMMIT}" > "${ROLLBACK_DIR}/deployed-perf01-commit.txt"
echo "    Checked out certified commit: ${DEPLOYED_COMMIT}"

# ── [3/8] Back Up & Compact Runaway Runtime data/hd-anie-store.json ──────────
ANIE_JSON="${APP_DIR}/data/hd-anie-store.json"
if [ -f "${ANIE_JSON}" ]; then
  ANIE_BYTES="$(stat -c%s "${ANIE_JSON}" 2>/dev/null || echo 0)"
  if [ "${ANIE_BYTES}" -gt 10485760 ]; then
    if [ ! -f "${ROLLBACK_DIR}/hd-anie-store.pre-perf02.json.gz" ]; then
      echo "==> [3/8] Archiving lossless backup of ${ANIE_BYTES}-byte hd-anie-store.json..."
      gzip -c "${ANIE_JSON}" > "${ROLLBACK_DIR}/hd-anie-store.pre-perf02.json.gz"
    fi
    echo "==> [3/8] Compacting duplicate unreviewed auto-drafts in hd-anie-store.json (preserving 100% of published/reviewed/assigned items)..."
    "${NODE_BIN}" --max-old-space-size=4096 - "${ANIE_JSON}" <<'NODE_COMPACT_EOF'
const fs = require('fs');
const target = process.argv[2];
const raw = fs.readFileSync(target, 'utf8');
const store = JSON.parse(raw);
const beforeCount = Array.isArray(store.drafts) ? store.drafts.length : 0;
const protectedDrafts = [];
const autoAwaiting = [];
const seen = new Set();
for (const d of store.drafts || []) {
  if (!d) continue;
  const isProtected =
    d.editorialStatus !== 'awaiting_review' ||
    Boolean(d.assignedJournalistSlug) ||
    Boolean(d.scientificReviewApproved) ||
    Boolean(d.legalReviewApproved) ||
    (Array.isArray(d.revisionHistory) && d.revisionHistory.length > 1) ||
    (Array.isArray(d.corrections) && d.corrections.length > 0);
  if (isProtected) {
    protectedDrafts.push(d);
    if (d.slug) seen.add('s:' + d.slug);
    if (d.headline) seen.add('h:' + d.headline.trim().toLowerCase());
    continue;
  }
  const sk = d.slug ? 's:' + d.slug : '';
  const hk = d.headline ? 'h:' + d.headline.trim().toLowerCase() : '';
  if ((sk && seen.has(sk)) || (hk && seen.has(hk))) continue;
  if (sk) seen.add(sk);
  if (hk) seen.add(hk);
  autoAwaiting.push(d);
}
store.drafts = [...protectedDrafts, ...autoAwaiting.slice(0, 150)];
const activeIds = new Set(store.drafts.map((d) => d.id));
if (Array.isArray(store.dailyDigests)) {
  store.dailyDigests = store.dailyDigests.slice(0, 35).map((dig) => ({
    ...dig,
    greenBulkEligibleDraftIds: (dig.greenBulkEligibleDraftIds || []).filter((id) => activeIds.has(id)).slice(0, 150),
    amberReviewRequiredDraftIds: (dig.amberReviewRequiredDraftIds || []).filter((id) => activeIds.has(id)).slice(0, 150),
    redMandatoryHoldDraftIds: (dig.redMandatoryHoldDraftIds || []).filter((id) => activeIds.has(id)).slice(0, 150),
    monthlyEditionCandidateIds: (dig.monthlyEditionCandidateIds || []).filter((id) => activeIds.has(id)).slice(0, 150),
  }));
}
const out = JSON.stringify(store, null, 2);
fs.writeFileSync(target + '.tmp', out, 'utf8');
fs.renameSync(target + '.tmp', target);
console.log(`    Compacted hd-anie-store.json: ${beforeCount} -> ${store.drafts.length} drafts (${protectedDrafts.length} protected), ${(raw.length/1048576).toFixed(2)} MB -> ${(out.length/1048576).toFixed(2)} MB`);
NODE_COMPACT_EOF
  else
    echo "==> [3/8] hd-anie-store.json size (${ANIE_BYTES} bytes) already compact."
  fi
fi

# ── [4/8] Apply KEW-Only Nginx Vhost Tuning (HTTP/2, Keepalive, Direct Static, Gzip) ─
if [ -f /etc/nginx/conf.d/kew-perf01-compression.conf ]; then
  rm -f /etc/nginx/conf.d/kew-perf01-compression.conf
fi

if [ -f "${KEW_NGINX_VHOST}" ] && [ -f "${ROLLBACK_DIR}/kashmir-ecowatch.conf.pre-perf01.bak" ] && [ "$(id -u)" = "0" ]; then
  "${NODE_BIN}" - "${ROLLBACK_DIR}/kashmir-ecowatch.conf.pre-perf01.bak" "${KEW_NGINX_VHOST}" <<'NODE_NGINX_EOF'
const fs = require('fs');
const origPath = process.argv[2];
const destPath = process.argv[3];
let conf = fs.readFileSync(origPath, 'utf8');

// 1. Add KEW-dedicated upstream keepalive pool at top of kashmir-ecowatch.conf
const upstreamBlock = `# BEGIN KEW-PERF-02 SCOPED UPSTREAM KEEPALIVE
upstream kew_nextjs_upstream {
    server 127.0.0.1:3001;
    keepalive 32;
}
# END KEW-PERF-02 SCOPED UPSTREAM KEEPALIVE

`;
conf = upstreamBlock + conf;

// 2. Enable HTTP/2 on kashmir-ecowatch.com SSL listeners only
conf = conf.replace(/listen 443 ssl;/g, 'listen 443 ssl http2;');

// 3. Scope gzip, direct /_next/static/ sendfile, and HTTP/1.1 keepalive strictly inside kashmir-ecowatch.com server block
const targetLocation = `    location / {
        proxy_pass http://127.0.0.1:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }`;

const optimizedLocation = `    # BEGIN KEW-PERF-02 VHOST TUNING (Scoped strictly to kashmir-ecowatch.com)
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

    location /_next/static/ {
        alias /var/www/kashmir-ecoWatch/.next/static/;
        expires 365d;
        add_header Cache-Control "public, max-age=31536000, immutable";
        add_header X-Content-Type-Options "nosniff";
        access_log off;
        sendfile on;
        tcp_nopush on;
    }

    location / {
        proxy_pass http://kew_nextjs_upstream;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_buffering on;
        proxy_buffer_size 16k;
        proxy_buffers 16 16k;
    }
    # END KEW-PERF-02 VHOST TUNING`;

if (conf.includes(targetLocation)) {
  conf = conf.replace(targetLocation, optimizedLocation);
}
fs.writeFileSync(destPath, conf, 'utf8');
NODE_NGINX_EOF

  if nginx -t >/dev/null 2>&1; then
    systemctl reload nginx
    echo "==> [4/8] Reloaded Nginx with KEW-scoped HTTP/2, upstream keepalive, direct /_next/static/, and gzip."
  else
    cp -a "${ROLLBACK_DIR}/kashmir-ecowatch.conf.pre-perf01.bak" "${KEW_NGINX_VHOST}"
    nginx -t && systemctl reload nginx
    echo "    [WARN] nginx -t rejected vhost optimization; restored original ${KEW_NGINX_VHOST}."
  fi
fi

# ── [5/8] Run 15-Check Scientific Data Integrity Guard ───────────────────────
echo "==> [5/8] Running Scientific Data Integrity Guard..."
"${NODE_BIN}" "${APP_DIR}/scripts/audit/scientific-data-integrity-guard.js"

# ── [6/8] Build Production Next.js Bundle (VPS 1-Worker Heap Safe Mode) ──────
echo "==> [6/8] Building Next.js production bundle in ${APP_DIR}..."
KEW_WORKER_HEAP_MB="${KEW_WORKER_HEAP_MB}" \
  NODE_OPTIONS="--max-old-space-size=${KEW_WORKER_HEAP_MB} --require ${APP_DIR}/scripts/vps-worker-heap.cjs" \
  KEW_VPS_BUILD=1 \
  KEW_VPS_CPUS=1 \
  npm run build

# ── [7/8] Reload ONLY PM2 Process 'kashmir-ecoWatch' ─────────────────────────
echo "==> [7/8] Reloading PM2 process '${PM2_APP_NAME}'..."
if [ -x "${PM2_BIN}" ]; then
  "${PM2_BIN}" reload "${PM2_APP_NAME}" || "${PM2_BIN}" restart "${PM2_APP_NAME}"
  "${PM2_BIN}" save >/dev/null 2>&1 || true
fi

# ── [8/8] Warm Persistent L1/L2 Telemetry, SSR & Search/Sitemap Caches ───────
echo "==> [8/8] Warming all 19 L1/L2 telemetry, SSR & memoized index caches..."
sleep 4
KEW_INTERNAL_ORIGIN="${INTERNAL_ORIGIN}" "${NODE_BIN}" "${APP_DIR}/scripts/warm-kew-telemetry.mjs"

CRON_CMD="*/10 * * * * KEW_INTERNAL_ORIGIN=${INTERNAL_ORIGIN} ${NODE_BIN} ${APP_DIR}/scripts/warm-kew-telemetry.mjs >> ${LOG_FILE} 2>&1"
(crontab -l 2>/dev/null | grep -v "warm-kew-telemetry.mjs" || true; echo "${CRON_CMD}") | crontab -

echo "✅ KEW-PERF-02 deployed (${DEPLOYED_COMMIT}). Pre-deploy rollback commit: $(cat "${ROLLBACK_DIR}/pre-perf01-commit.txt")"
