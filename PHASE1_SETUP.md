# Phase 1 Implementation Guide - Drivo Payment & OTP Integration

## Overview

Phase 1 includes the following critical integrations:
1. ✅ **Twilio OTP Integration** - WhatsApp/SMS verification
2. ✅ **Stripe Payment Gateway** - Card payment processing
3. 📝 **Email Notifications** - Using Resend (setup guide below)
4. 🔒 **Security Hardening** - JWT authentication (next phase)

---

## 1. Twilio OTP Integration ✅

### Files Created/Modified:
- `lib/twilio.ts` - Twilio service layer
- `app/api/otp/send/route.ts` - Updated with Twilio integration
- `lib/otp.ts` - Updated to use real delivery in production

### Setup Steps:

1. **Create Twilio Account**: https://www.twilio.com/try-twilio

2. **Get Credentials** from [Console Dashboard](https://console.twilio.com/):
   - Account SID
   - Auth Token
   - Buy a phone number with SMS/WhatsApp capabilities

3. **Update `.env.local`**:
   ```env
   TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
   TWILIO_AUTH_TOKEN=your_auth_token_here
   TWILIO_PHONE_NUMBER=+1234567890
   ```

4. **For WhatsApp** (optional):
   - Set up WhatsApp sender in Twilio Console
   - Users must send "join <keyword>" to activate sandbox

### How It Works:

```
Development: OTP logged to console
Production:  WhatsApp → SMS fallback
```

---

## 2. Stripe Payment Integration ✅

### Files Created:
- `lib/stripe.ts` - Stripe service layer
- `app/api/payments/checkout/route.ts` - Create checkout sessions
- `app/api/payments/webhook/route.ts` - Handle Stripe webhooks
- `app/api/payments/verify/route.ts` - Verify payment status
- `app/payment/success/page.tsx` - Success page
- `app/payment/cancel/page.tsx` - Cancelled page

### Setup Steps:

1. **Create Stripe Account**: https://dashboard.stripe.com/register

2. **Get API Keys** from [Developers > API keys](https://dashboard.stripe.com/test/apikeys):
   - Secret Key (sk_test_...)
   - Publishable Key (pk_test_...)

3. **Update `.env.local`**:
   ```env
   STRIPE_SECRET_KEY=REPLACE_WITH_STRIPE_SECRET_KEY
   STRIPE_PUBLISHABLE_KEY=pk_test_your_publishable_key_here
   NEXT_PUBLIC_BASE_URL=http://localhost:3000
   ```

4. **For Production Webhooks**:
   - Go to [Developers > Webhooks](https://dashboard.stripe.com/test/webhooks)
   - Add endpoint: `https://drivo.sk/api/payments/webhook`
   - Select events:
     - checkout.session.completed
     - checkout.session.expired
     - payment_intent.succeeded
     - payment_intent.payment_failed
   - Copy webhook secret to `STRIPE_WEBHOOK_SECRET`

### Test Cards:
| Card Number | Result |
|-------------|--------|
| 4242 4242 4242 4242 | ✅ Success |
| 4000 0000 0000 9995 | ❌ Declined |

### Payment Flow:
```
1. User completes booking form
2. Selects "Card" payment
3. Calls /api/payments/checkout
4. Redirected to Stripe hosted page
5. Enters card details & pays
6. Redirected to /payment/success
7. Webhook updates booking status
```

---

## 3. Email Notifications (Resend)

### Setup Steps:

1. **Create Resend Account**: https://resend.com

2. **Get API Key** from Dashboard

3. **Update `.env.local`**:
   ```env
   RESEND_API_KEY=re_your_api_key_here
   ADMIN_EMAIL=info@drivo.sk
   ```

4. **Implement Email Templates** (future phase):
   - Booking confirmation
   - Payment receipt
   - Driver assignment notification

### Current Email Service:
The existing `lib/email.ts` file uses Resend. You can extend it to send:
- Booking confirmations
- Payment receipts
- Driver notifications

---

## 4. Security Hardening (Next Steps)

### Current Issues:
- ⚠️ Admin credentials hardcoded in code
- ⚠️ Driver password has "driver123" bypass
- ⚠️ No JWT tokens, simple string tokens only

### Recommended Solutions:

1. **Implement JWT Authentication**:
   ```bash
   npm install jsonwebtoken @types/jsonwebtoken
   ```

2. **Secure Admin Login**:
   - Store hashed passwords in database
   - Use bcrypt for password hashing
   - Generate JWT tokens on login

3. **Secure Driver Login**:
   - Remove "driver123" hardcoded bypass
   - Implement proper password verification
   - Add token expiration

4. **Add Rate Limiting**:
   ```bash
   npm install express-rate-limit
   ```

5. **Add CSRF Protection**

---

## Environment Variables Summary

Add these to your `.env.local`:

```env
# ============================================
# DATABASE
# ============================================
DATABASE_URL="file:./dev.db"
MONGO_URI=mongodb://...

# ============================================
# TWILIO - WhatsApp/SMS OTP
# ============================================
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=your_auth_token_here
TWILIO_PHONE_NUMBER=+1234567890

# ============================================
# STRIPE - Payment Processing
# ============================================
STRIPE_SECRET_KEY=REPLACE_WITH_STRIPE_SECRET_KEY
STRIPE_PUBLISHABLE_KEY=pk_test_your_publishable_key_here
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret
NEXT_PUBLIC_BASE_URL=http://localhost:3000

# ============================================
# EMAIL - Resend
# ============================================
RESEND_API_KEY=re_your_api_key_here
ADMIN_EMAIL=info@drivo.sk
```

---

## Testing Checklist

### OTP Testing:
- [ ] OTP generated and saved to database
- [ ] OTP logged to console in development mode
- [ ] OTP sent via WhatsApp (production)
- [ ] OTP sent via SMS fallback (production)
- [ ] OTP expires after 5 minutes
- [ ] Invalid OTP rejected
- [ ] Booking marked as VERIFIED after success

### Payment Testing:
- [ ] Stripe keys configured
- [ ] Checkout session created
- [ ] Redirected to Stripe payment page
- [ ] Test card payment successful
- [ ] Redirected to /payment/success
- [ ] Webhook received and processed

---

## Next Steps

After completing Phase 1:

1. **Phase 2**: Google Maps integration for distance calculation
2. **Phase 3**: Email notification templates
3. **Phase 4**: JWT authentication and security hardening
4. **Phase 5**: Real-time driver tracking

---

## Important Notes

⚠️ **Before Production Deployment**:
1. Replace all test keys with production keys
2. Set up proper webhook endpoints
3. Enable HTTPS
4. Remove console logging of sensitive data
5. Test with real payment (small amount)
6. Set up monitoring and error tracking

📞 **Support**:
- Twilio: https://support.twilio.com/
- Stripe: https://support.stripe.com/
- Resend: https://resend.com/docs
