# Deploy on the DigitalOcean Droplet (http://159.65.148.196)

Plain-HTTP test deployment on the server's IP address. Traffic to the IP is not encrypted. Step 8 adds the domain with HTTPS.

Everything below runs on the Droplet as `root`, except step 7 (on your PC).

## 1. Log in

```bash
ssh root@159.65.148.196
```

## 2. Prepare the server (first time only)

```bash
apt update && apt install -y git ufw
curl -fsSL https://get.docker.com | sh
ufw allow OpenSSH && ufw allow 80/tcp && ufw allow 443/tcp && ufw --force enable

# 2 GB swap so image builds don't run out of memory on a small Droplet
fallocate -l 2G /swapfile && chmod 600 /swapfile && mkswap /swapfile && swapon /swapfile
echo '/swapfile none swap sw 0 0' >> /etc/fstab
```

## 3. Get the code

```bash
mkdir -p /srv && cd /srv
git clone https://github.com/mindstory-webteam/WhatInside-api.git whatinside
cd /srv/whatinside
```

## 4. Create the settings file

```bash
bash deploy/scripts/make-ip-env.sh 159.65.148.196
```

This writes `deploy/.env.prod` with new random secrets and:

| Setting | Value |
|---|---|
| `DJANGO_ALLOWED_HOSTS` | `159.65.148.196,localhost,127.0.0.1` |
| `CSRF_TRUSTED_ORIGINS` | `http://159.65.148.196` |
| `HTTPS_ENABLED` / `SECURE_SSL_REDIRECT` | `false` |
| `SMS_BACKEND` | `demo`: no SMS is sent; every code is `123456` and the app shows it (testing only) |
| `EMAIL_BACKEND` | console (emails are printed in the API logs) |

To change anything later (SMTP, MSG91 or WhatsApp for real codes): `nano deploy/.env.prod`, then run step 5 again.

## 5. Start the app

```bash
echo "alias dc='docker compose -f /srv/whatinside/docker-compose.prod.yml -f /srv/whatinside/docker-compose.http.yml --env-file /srv/whatinside/deploy/.env.prod'" >> ~/.bashrc
source ~/.bashrc

dc up -d --build
dc ps                                   # db, redis, api, worker, beat, nginx: all "Up"
dc exec api python manage.py createsuperuser
```

The API runs database migrations by itself when it starts.

## 6. Check it

```bash
curl http://159.65.148.196/health/      # {"status": "ok"}
```

- Admin: http://159.65.148.196/admin/
- Logs: `dc logs -f api` (emails appear here; in demo mode the code is always `123456`)

## 7. Build the app for the new server (on your PC)

The app's server address is already set to `http://159.65.148.196` in `mobile/eas.json` and `mobile/.env`. Rebuild, because old APKs still point at the old server:

```
cd C:\MINDSTORY-Work-files\whatinside\whatinside-frondend
npm ci
npx eas-cli@latest build --profile preview --platform android
```

## 8. Add the domain (whatinside.myndpixel.com)

1. Where the DNS of `myndpixel.com` is managed, add an **A record**: name `whatinside`, value `159.65.148.196`. Remove any other A/AAAA record with that name. On Cloudflare, set it to "DNS only".
2. On the server:

```bash
cd /srv/whatinside && git pull
bash deploy/scripts/setup-domain.sh whatinside.myndpixel.com
```

The script checks the DNS, gets a free Let's Encrypt certificate, updates `deploy/.env.prod` (a copy is kept in `deploy/.env.prod.bak`) and restarts the services. It can be run again safely. The certificate renews by itself.

Afterwards the landing page is at https://whatinside.myndpixel.com/ and the admin at https://whatinside.myndpixel.com/admin/ (admin login no longer works on the plain IP). Apps built for `http://159.65.148.196` keep working.

## Updating later

```bash
cd /srv/whatinside && git pull && dc up -d --build
```

## Moving data from the old server (optional)

Only if the old Droplet still exists and you want its users and products:

```bash
# on the OLD server
cd /srv/whatinside && deploy/scripts/backup.sh
# copy the newest deploy/backups/*.dump to the NEW server's /srv/whatinside/deploy/backups/, then on the NEW server:
deploy/scripts/restore.sh deploy/backups/<file>.dump
```

## Troubleshooting

| Symptom | Fix |
|---|---|
| `400 Bad Request` from the app | IP missing from `DJANGO_ALLOWED_HOSTS` in `deploy/.env.prod`; fix it, then `dc up -d api` |
| `curl` hangs / connection refused | `ufw status` must allow 80; `dc ps` shows nginx Up; also check the Droplet's Cloud Firewall in the DigitalOcean panel |
| API keeps restarting | `dc logs api`: usually a bad value in `deploy/.env.prod` |
| Build killed / out of memory | Swap missing: redo the swap lines in step 2 |
| App says "network error" | The APK was built before the IP change: rebuild (step 7) |
