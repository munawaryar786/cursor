# API Keys Setup Guide - Drivo

## Required API Keys

You need **3 API keys** to make everything work:

| Service | Used For | Free? |
|---------|----------|-------|
| **Twilio** | OTP (WhatsApp/SMS) | ✅ Free trial |
| **Stripe** | Payments | ✅ Free test mode |
| **Google Maps** | Distance, Address autocomplete, Route map | ✅ $200/month free credit |

---

## 1. Twilio - OTP (WhatsApp/SMS)

### Where to get:
1. Go to: https://www.twilio.com/try-twilio
2. Sign up with email (free)
3. Verify your email
4. Go to: https://console.twilio.com/

### Get these values:
- **Account SID**: Found on Console homepage (starts with `AC...`)
- **Auth Token**: Click "Show" next to Account SID
- **Phone Number**: Go to Phone Numbers → Manage → Active Numbers

### Important for Trial:
- In trial mode, you can only send SMS to **verified phone numbers**
- Go to: https://console.twilio.com/us1/develop/phone-numbers/manage/verified
- Add your own phone number to test

### Setup:
```env
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=your_auth_token_here
TWILIO_PHONE_NUMBER=+1234567890
```

---

## 2. Stripe - Payments

### Where to get:
1. Go to: https://dashboard.stripe.com/register
2. Sign up (free, no business needed for testing)
3. Make sure you're in **Test Mode** (toggle in top right)

### Get these values:
- **Secret Key**: Developers → API keys → Secret key (`sk_test_...`)
- **Publishable Key**: Developers → API keys → Publishable key (`pk_test_...`)
- **Webhook Secret**: 
  1. Go to Developers → Webhooks
  2. Click "Add endpoint"
  3. URL: `http://localhost:3000/api/payments/webhook`
  4. Events: `payment_intent.succeeded`, `payment_intent.payment_failed`
  5. Save and copy the signing secret (`whsec_...`)

### Setup:
```env
STRIPE_SECRET_KEY=REPLACE_WITH_STRIPE_SECRET_KEY
STRIPE_PUBLISHABLE_KEY=REPLACE_WITH_STRIPE_PUBLISHABLE_KEY
STRIPE_WEBHOOK_SECRET=REPLACE_WITH_STRIPE_WEBHOOK_SECRET
```

### Test Card Numbers:
| Card | Number | Use For |
|------|--------|---------|
| Success | `4242 4242 4242 4242` | Successful payment |
| Fail | `4000 0000 0000 0002` | Failed payment |
| 3D Secure | `4000 0027 6000 3184` | Requires authentication |

Any future expiry date and any CVC works for test cards.

---

## 3. Google Maps - Distance & Route Map

### Where to get:
1. Go to: https://console.cloud.google.com/
2. Create new project (name it "Drivo")
3. Enable billing (required, but $200/month free credit)

### Enable these APIs:
Go to: https://console.cloud.google.com/apis/library

Search and enable:
- ✅ **Maps JavaScript API**
- ✅ **Places API** (for address autocomplete)
- ✅ **Distance Matrix API** (for distance calculation)
- ✅ **Geocoding API** (for address → coordinates)
- ✅ **Directions API** (for route map)

### Create API Key:
1. Go to: https://console.cloud.google.com/apis/credentials
2. Click "+ Create Credentials" → "API Key"
3. Copy the key (starts with `AIza...`)

### Restrict API Key (recommended):
1. Click on your API key
2. Application restrictions: HTTP referrers
   - Add: `http://localhost:3000/*`
3. API restrictions: Restrict to enabled APIs only

### Setup:
```env
GOOGLE_MAPS_API_KEY=REPLACE_WITH_GOOGLE_MAPS_SERVER_KEY
```

Also add this to your frontend code for the map component:
```env
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=REPLACE_WITH_GOOGLE_MAPS_BROWSER_KEY
```

---

## After Adding All Keys

1. Restart the dev server:
   ```bash
   # Stop current server (Ctrl+C)
   # Then restart:
   npm run dev
   ```

2. Test OTP:
   - Go to http://localhost:3000/book
   - Fill form → Continue → Check terminal for OTP code (dev mode)
   - Once Twilio is configured, OTP will be sent to your phone

3. Test Payment:
   - After OTP verification, click "Pay with Stripe"
   - Use test card: `4242 4242 4242 4242`

4. Test Map:
   - Enter pickup and dropoff addresses
   - Route map should appear with distance and price

---

## Current Status (Without API Keys)

| Feature | Status |
|---------|--------|
| Website frontend | ✅ Working |
| Booking form | ✅ Working |
| OTP (dev mode) | ✅ Shows in terminal/console |
| OTP (real SMS) | ❌ Needs Twilio |
| Payment (Stripe) | ❌ Needs Stripe keys |
| Google Maps | ❌ Needs Google Maps key |
| Default language | Slovak (sk) |

---

## Quick Summary in Roman Urdu

Bhai, aapko **3 API keys** chahiye:

1. **Twilio** → OTP ke liye (WhatsApp/SMS). Free trial available.
2. **Stripe** → Payments ke liye. Free test mode available.  
3. **Google Maps** → Map, distance, address ke liye. $200/month free credit.

Upar diya gaya step-by-step follow karo. Har key ka link diya hai kahan se banana hai.

Jab keys mil jayen, `.env.local` file mein paste karo aur server restart karo.
