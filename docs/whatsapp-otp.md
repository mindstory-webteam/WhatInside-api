# WhatsApp OTP (Meta WhatsApp Cloud API)

Sign-up and password-reset codes can be delivered on WhatsApp instead of SMS. The server sends an approved **authentication** template with a **Copy code** button. The app needs no changes: it just says "we sent it on WhatsApp".

Cost: WhatsApp is not free for OTPs. Meta charges per delivered authentication message (in India, about ₹0.115 + GST each). Meta bills it directly to the card on your WhatsApp Business account.

## 1. Create the Meta app

1. Go to https://developers.facebook.com → **My Apps → Create app**.
2. Use case: **Other** → type **Business** → give it a name (e.g. *WhatInside*) → choose (or create) your **Business portfolio**.
3. In the app dashboard, add the **WhatsApp** product → **Set up**.

## 2. Phone number

On **WhatsApp → API Setup** you get a free **test number**:

- It can send only to numbers you add under **To** (up to 5): add your own phone and confirm the code WhatsApp sends you.
- Note the **Phone number ID** (not the phone number itself) and the **WhatsApp Business Account ID**.

For real users, click **Add phone number** and register a number that is **not** already on the WhatsApp or WhatsApp Business app, with display name *WhatInside*. Then add a payment method under **WhatsApp Manager → Payment settings**.

## 3. Create the OTP template

1. **WhatsApp Manager → Message templates → Create template**.
2. Category: **Authentication**. Type: **One-time passcode**.
3. Name: `whatinside_otp`. Language: **English**.
4. Code delivery: **Copy code**. Tick **Add security recommendation** and **Add expiry time: 10 minutes**.
5. Submit. Authentication templates are usually approved within minutes. Wait for status **Active**.

## 4. Permanent access token

The token on the API Setup page expires after 24 hours. Make a permanent one:

1. **Business settings → Users → System users → Add** (role: Admin).
2. **Assign assets** → your app (Full control) and your WhatsApp account (Full control).
3. **Generate new token** → app *WhatInside* → expiry **Never** → permissions `whatsapp_business_messaging` and `whatsapp_business_management` → copy the token. It is shown only once.

## 5. Configure the server

On the Droplet:

```bash
cd /srv/whatinside
nano deploy/.env.prod
```

Set:

```
SMS_BACKEND=whatsapp
WHATSAPP_ACCESS_TOKEN=<the permanent token>
WHATSAPP_PHONE_NUMBER_ID=<the Phone number ID from step 2>
WHATSAPP_TEMPLATE_NAME=whatinside_otp
WHATSAPP_TEMPLATE_LANG=en
WHATSAPP_API_VERSION=v25.0
OTP_DEBUG_RETURN_CODE=false
```

(`WHATSAPP_TEMPLATE_LANG` must match the template's language code: `en` for English, `en_US` for English (US).)

Apply: `dc up -d api`

## 6. Test

In the app, **Create account** → enter your number (one of the allowed numbers if you use the test number) → **Send code**. The code arrives in WhatsApp from *WhatInside*; tap **Copy code** and paste it.

If it fails, the app says "We couldn't send the code right now", and the reason is in the log:

```bash
dc logs api --tail 50 | grep -i "OTP delivery failed"
```

| Error in log | Fix |
|---|---|
| `(#131030) Recipient phone number not in allowed list` | Test number: add the recipient under **API Setup → To** |
| `(#132001) Template name does not exist in the translation` | Template name or `WHATSAPP_TEMPLATE_LANG` doesn't match, or the template isn't Active yet |
| `(#190) ... access token` / `Error validating access token` | Token expired or wrong: make the permanent token (step 4) |
| `(#131042) Business eligibility payment issue` | Add a payment method in WhatsApp Manager |
| `WhatsApp is not configured` | `WHATSAPP_ACCESS_TOKEN` or `WHATSAPP_PHONE_NUMBER_ID` is empty |

To go back to SMS or console, change `SMS_BACKEND` and run `dc up -d api` again.
