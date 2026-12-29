#!/usr/bin/env bash
# Serve the site on a domain with HTTPS. The bare IP keeps working over plain HTTP.
#
#   bash deploy/scripts/setup-domain.sh whatinside.myndpixel.com
#
# First point the domain's DNS A record at this server. Safe to run again.
set -euo pipefail
cd "$(dirname "$0")/../.."

DOMAIN="${1:-}"
ENV=deploy/.env.prod
if [[ ! "$DOMAIN" =~ ^([a-z0-9-]+\.)+[a-z]{2,}$ ]]; then
  echo "usage: $0 <domain>   e.g. $0 whatinside.myndpixel.com" >&2
  exit 1
fi
[[ -f $ENV ]] || { echo "$ENV is missing. Create it first (docs/deploy-droplet.md, step 4)." >&2; exit 1; }

dc() { docker compose -f docker-compose.prod.yml -f docker-compose.http.yml --env-file "$ENV" "$@"; }
get() { sed -n "s|^$1=||p" "$ENV" | tail -n 1; }
put() { # put KEY VALUE: replace the line, or add it
  if grep -q "^$1=" "$ENV"; then sed -i "s|^$1=.*|$1=$2|" "$ENV"
  else [[ -z "$(tail -c 1 "$ENV")" ]] || echo >> "$ENV"; echo "$1=$2" >> "$ENV"; fi
}
add() { # add KEY ITEM: append to a comma-separated list, once
  local now; now="$(get "$1")"
  [[ ",$now," == *",$2,"* ]] || put "$1" "${now:+$now,}$2"
}

echo "1/4 Checking DNS for $DOMAIN"
FOUND="$(getent ahosts "$DOMAIN" | awk '{print $1}' | sort -u || true)"
MINE=" $(hostname -I) "
if [[ -z "$FOUND" ]]; then
  echo "No DNS record found for $DOMAIN yet. Add the A record, wait a few minutes, then run this again." >&2
  exit 1
fi
for ip in $FOUND; do
  if [[ "$MINE" != *" $ip "* ]]; then
    echo "$DOMAIN points to $ip, which is not this server ($(hostname -I | awk '{print $1}'))." >&2
    echo "Fix the A record (and remove any AAAA record; on Cloudflare use 'DNS only'), then run this again." >&2
    exit 1
  fi
done

echo "2/4 Starting the site"
if command -v ufw >/dev/null && ufw status | grep -q "Status: active"; then
  ufw allow 80/tcp >/dev/null; ufw allow 443/tcp >/dev/null
fi
dc up -d --build
for _ in $(seq 30); do curl -s -o /dev/null http://127.0.0.1/ && break; sleep 1; done

echo "3/4 Getting the HTTPS certificate"
dc stop certbot >/dev/null 2>&1 || true   # its renew loop holds a lock; "up" below starts it again
dc run --rm --entrypoint certbot certbot certonly --webroot -w /var/www/certbot -d "$DOMAIN" \
  --agree-tos --register-unsafely-without-email --non-interactive --keep-until-expiring

echo "4/4 Turning on HTTPS"
cp -p "$ENV" "$ENV.bak"
put API_DOMAIN "$DOMAIN"
add DJANGO_ALLOWED_HOSTS "$DOMAIN"
add CSRF_TRUSTED_ORIGINS "https://$DOMAIN"
put HTTPS_ENABLED true
put SECURE_SSL_REDIRECT false   # nginx redirects the domain; the bare IP must stay on HTTP
put NGINX_TEMPLATES ./deploy/nginx/domain
dc up -d
dc restart nginx

for _ in $(seq 60); do
  if curl -fsS "https://$DOMAIN/health/" 2>/dev/null; then
    echo; echo "Done: https://$DOMAIN/"
    [[ "$(get SMS_BACKEND)" != demo ]] || echo "WARNING: demo OTP is on, so code 123456 works for any number. Set up real SMS before sharing the link."
    exit 0
  fi
  sleep 2
done
echo "HTTPS is set up but https://$DOMAIN/health/ does not answer yet. Check: dc ps, dc logs nginx, dc logs api" >&2
exit 1
