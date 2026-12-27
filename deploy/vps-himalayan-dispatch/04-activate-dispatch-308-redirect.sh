#!/usr/bin/env bash
# =============================================================================
# 04-activate-dispatch-308-redirect.sh
# IONOS VPS Activation Script: Permanent 308 Redirect for dispatch.kashmir-ecowatch.com
#
# Eliminates the Ubuntu /var/www/html/index.apache2.html default page on HTTP (80)
# and the 502 Bad Gateway on HTTPS (443) by provisioning Let's Encrypt TLS for
# dispatch.kashmir-ecowatch.com and routing both HTTP and HTTPS via permanent 308
# redirect to https://kashmir-ecowatch.com/himalayan-dispatch (preserving subpaths).
#
# Guarantees:
#   - Verifies Apache2 is NOT intercepting port 80/443 (Nginx owns 80/443).
#   - Never modifies kashmir-ecowatch.com or any unrelated hosted virtual host.
#   - Validates `nginx -t` before graceful `systemctl reload nginx` (zero downtime).
# =============================================================================
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
CERTBOT_EMAIL="${CERTBOT_EMAIL:-contact@kashmir-ecowatch.com}"
VHOST_AVAIL="/etc/nginx/sites-available/dispatch.kashmir-ecowatch.com"
VHOST_ENABLED="/etc/nginx/sites-enabled/dispatch.kashmir-ecowatch.com"

echo "[Step 1/5] Auditing port 80/443 listeners (confirming Apache2 never intercepts)..."
ss -tulpn | grep -E ':(80|443)\s' || true
if systemctl is-active --quiet apache2 2>/dev/null; then
  echo "WARNING: apache2 service is active. Checking if apache2 binds 80/443..."
  if ss -tulpn | grep -E ':(80|443)\s' | grep -qi apache2; then
    echo "ERROR: apache2 is actively bound to port 80/443. Stop/disable apache2 before reloading nginx."
    exit 1
  fi
fi

echo "[Step 2/5] Installing HTTP-only ACME + 308 redirect bootstrap vhost..."
mkdir -p /var/www/certbot
cat > "${VHOST_AVAIL}" <<'EOF'
server {
    listen 80;
    listen [::]:80;
    server_name dispatch.kashmir-ecowatch.com www.dispatch.kashmir-ecowatch.com;

    location ^~ /.well-known/acme-challenge/ {
        default_type "text/plain";
        root /var/www/certbot;
        allow all;
    }

    location = / {
        return 308 https://kashmir-ecowatch.com/himalayan-dispatch$is_args$args;
    }

    location ^~ /himalayan-dispatch/ {
        return 308 https://kashmir-ecowatch.com$request_uri;
    }

    location / {
        return 308 https://kashmir-ecowatch.com/himalayan-dispatch$request_uri;
    }
}
EOF
ln -sfn "${VHOST_AVAIL}" "${VHOST_ENABLED}"
nginx -t
systemctl reload nginx

echo "[Step 3/5] Issuing/verifying Let's Encrypt TLS certificate for dispatch.kashmir-ecowatch.com..."
CERT_ARGS=(-d dispatch.kashmir-ecowatch.com)
if getent ahosts www.dispatch.kashmir-ecowatch.com >/dev/null 2>&1; then
  CERT_ARGS+=(-d www.dispatch.kashmir-ecowatch.com)
fi

certbot certonly --webroot \
  -w /var/www/certbot \
  "${CERT_ARGS[@]}" \
  --non-interactive \
  --agree-tos \
  --email "${CERTBOT_EMAIL}" \
  --keep-until-expiring

echo "[Step 4/5] Installing full HTTP + HTTPS permanent 308 redirect vhost..."
cp "${SCRIPT_DIR}/nginx/dispatch.kashmir-ecowatch.com.redirect.conf" "${VHOST_AVAIL}"
nginx -t
systemctl reload nginx

echo "[Step 5/5] Verifying 308 redirects across HTTP, HTTPS, and subpaths..."
echo "--- HTTP Root ---"
curl -sSI http://dispatch.kashmir-ecowatch.com/ | head -n 8
echo "--- HTTPS Root ---"
curl -sSI https://dispatch.kashmir-ecowatch.com/ | head -n 8
echo "--- HTTPS Subpath ---"
curl -sSI https://dispatch.kashmir-ecowatch.com/issues/volume-01-issue-01/the-price-of-protecting-paradise | head -n 8

echo "SUCCESS: dispatch.kashmir-ecowatch.com (HTTP & HTTPS) now 308-redirects cleanly to https://kashmir-ecowatch.com/himalayan-dispatch."
