#!/usr/bin/env bash
# Create deploy/.env.prod for a plain-HTTP deployment on a bare server IP
# (no domain / TLS yet), with freshly generated secrets.
#
#   deploy/scripts/make-ip-env.sh 159.65.148.196
#
# Refuses to overwrite an existing deploy/.env.prod (delete it first if you mean to).
set -euo pipefail
cd "$(dirname "$0")/../.."

IP="${1:-}"
if [[ ! "$IP" =~ ^[0-9]{1,3}(\.[0-9]{1,3}){3}$ ]]; then
  echo "usage: $0 <server-ip>   e.g. $0 159.65.148.196" >&2
  exit 1
fi
if [[ -e deploy/.env.prod ]]; then
  echo "deploy/.env.prod already exists — not overwriting it." >&2
  exit 1
fi

secret() { python3 -c "import secrets,sys; print(secrets.token_urlsafe(int(sys.argv[1])))" "$1"; }
SECRET_KEY="$(secret 64)"
DB_PASSWORD="$(secret 32)"

sed \
  -e "s|^API_DOMAIN=.*|API_DOMAIN=${IP}|" \
  -e "s|^POSTGRES_PASSWORD=.*|POSTGRES_PASSWORD=${DB_PASSWORD}|" \
  -e "s|^DJANGO_SECRET_KEY=.*|DJANGO_SECRET_KEY=${SECRET_KEY}|" \
  -e "s|^DJANGO_ALLOWED_HOSTS=.*|DJANGO_ALLOWED_HOSTS=${IP},localhost,127.0.0.1|" \
  -e "s|^CSRF_TRUSTED_ORIGINS=.*|CSRF_TRUSTED_ORIGINS=http://${IP}|" \
  -e "s|^SECURE_SSL_REDIRECT=.*|SECURE_SSL_REDIRECT=false|" \
  -e "s|^HTTPS_ENABLED=.*|HTTPS_ENABLED=false|" \
  -e "s|^EMAIL_BACKEND=.*|EMAIL_BACKEND=django.core.mail.backends.console.EmailBackend|" \
  -e "s|^SMS_BACKEND=.*|SMS_BACKEND=demo|" \
  -e "s|^OTP_DEBUG_RETURN_CODE=.*|OTP_DEBUG_RETURN_CODE=true|" \
  deploy/.env.prod.example > deploy/.env.prod
chmod 600 deploy/.env.prod

echo "Wrote deploy/.env.prod for http://${IP}"
echo "  - HTTPS off. Demo OTP: no SMS is sent, the code is 123456 and the app shows it — testing only."
echo "  - Emails are printed to the api logs. Edit the SMTP/SMS settings when you go live."
