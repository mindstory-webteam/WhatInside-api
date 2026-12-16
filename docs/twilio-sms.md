# SMS OTP with Twilio

The server sends sign-up and password-reset codes by SMS through Twilio when `SMS_BACKEND=twilio`. The app needs no changes.

## What to know first

- **Trial account:**
  - It can only send to **verified numbers** (up to 5).
  - Every message starts with "Sent from a Twilio trial account".
  - It expires after 30 days.
  - Fine for testing; upgrade before real users sign up.
- **India:**
  - Twilio delivers to India over its *international* route. That route needs no DLT registration, but the sender shows as a random short number.
  - To send from a branded sender ID (e.g. `WHTINS`), you need DLT registration (entity + sender ID + template). That is optional and takes weeks.

## 1. Get your credentials

1. Log in at https://console.twilio.com.
2. On **Home**, copy the **Account SID** (starts with `AC…`).
3. Click **API keys & auth tokens** → copy the **Auth Token** (click to reveal).

Keep the Auth Token secret: it only goes in `deploy/.env.prod` on the server, never in the app or git.

## 2. Verify test phones (trial only)

**Phone Numbers → Manage → Verified Caller IDs → Add a new Caller ID** → enter each test phone (e.g. `+919633764299`) → enter the code Twilio sends. Your sign-up number is already verified.

## 3. Get a sender

Pick **one**:

**A. Twilio phone number (simplest)**
**Phone Numbers → Manage → Buy a number** → choose a **US** number with **SMS** capability → **Buy** (the trial balance covers it). Copy it in `+1…` format: this is `TWILIO_FROM_NUMBER`.

**B. Messaging Service (recommended for production)**
**Messaging → Services → Create Messaging Service** → name `WhatInside OTP`, use case **Verify users** → **Add senders** → add the number from A (and later your DLT sender ID) → finish. Copy the **Messaging Service SID** (`MG…`): this is `TWILIO_MESSAGING_SERVICE_SID`. When it's set, the server uses it instead of `TWILIO_FROM_NUMBER`.

## 4. Allow India

**Messaging → Settings → Geo permissions** → tick **India** → **Save**. Without this, sends fail with error 21408.

## 5. Configure the server

```bash
ssh root@159.65.148.196
cd /srv/whatinside
git pull && dc up -d --build
nano deploy/.env.prod
```

Set:

```
SMS_BACKEND=twilio
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_FROM_NUMBER=+1XXXXXXXXXX
TWILIO_MESSAGING_SERVICE_SID=          # optional (option B): MGxxxxxxxx…
OTP_DEBUG_RETURN_CODE=false
```

Apply: `dc up -d api`

## 6. Test

**From the server**, using a verified number:

```bash
curl -s -X POST -H "Content-Type: application/json" \
  -d '{"phone":"9633764299","purpose":"register"}' http://159.65.148.196/api/v1/auth/otp/
```

A good answer looks like `{"sent_to": "+91 ••••• •4299", "resend_in": 30, "expires_in": 600, "channel": "sms"}`. The SMS should arrive within seconds. Use a number that has no account yet; for an existing one, test **Forgot password** instead.

**In the app:** **Create account** → enter the verified number → **Send code** → type the 6-digit code from the SMS.

Delivery details for every message: Twilio Console → **Monitor → Logs → Messaging**.

## Troubleshooting

When sending fails, the app shows "We couldn't send the code right now". The reason is in the server log:

```bash
dc logs api --tail 50 | grep -i "OTP delivery failed"
```

| Twilio code in the log | Meaning / fix |
|---|---|
| `21608` | Trial: the number isn't verified. Add it under Verified Caller IDs (step 2) |
| `21408` | India isn't enabled in Geo permissions (step 4) |
| `20003` | Wrong Account SID or Auth Token |
| `21606` / `21659` | `TWILIO_FROM_NUMBER` isn't a Twilio number on this account or can't send SMS |
| `21211` | Invalid "To" number |
| `Twilio is not configured` | A `TWILIO_…` value is empty in `deploy/.env.prod` |
| Status **undelivered** in the Messaging logs (error 30007/30008) | Carrier filtering or a phone issue: retry, or use a Messaging Service / DLT sender |

To switch back, set `SMS_BACKEND=console` (codes in the logs) or `whatsapp` ([whatsapp-otp.md](whatsapp-otp.md)) and run `dc up -d api`.
