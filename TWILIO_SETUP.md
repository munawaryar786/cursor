# Phase 1, Step 1: Twilio OTP Integration - Setup Guide

## ✅ What Was Implemented

1. **Twilio SDK Installation** - Added `twilio` package to project
2. **Twilio Service Layer** (`lib/twilio.ts`) - Complete SMS/WhatsApp OTP service with fallback
3. **OTP Route Update** (`app/api/otp/send/route.ts`) - Integrated Twilio with environment-based routing
4. **OTP Library Update** (`lib/otp.ts`) - Updated to use real delivery in production
5. **Environment Variables** (`.env.local`) - Added placeholders for all Phase 1 services

## 📋 Setup Instructions

### Step 1: Create Twilio Account

1. Go to [https://www.twilio.com/try-twilio](https://www.twilio.com/try-twilio)
2. Sign up for a free account
3. Verify your phone number during signup

### Step 2: Get Your Credentials

1. Go to [Twilio Console Dashboard](https://console.twilio.com/)
2. Copy your **Account SID** and **Auth Token**
3. Buy a phone number with SMS/WhatsApp capabilities:
   - Go to [Phone Numbers](https://console.twilio.com/us1/develop/phone-numbers/manage/incoming)
   - Click "Buy a Number"
   - Filter by capabilities: SMS, MMS, Voice, WhatsApp

### Step 3: Configure WhatsApp (Optional but Recommended)

1. Go to [Messaging > Senders > WhatsApp Senders](https://console.twilio.com/us1/develop/messaging/senders/whatsapp)
2. Click "Create New Sender" or use the sandbox
3. **Sandbox Mode** (for testing):
   - Note your sandbox number (e.g., +14155238886)
   - Users must send "join <keyword>" to activate
   - Free for testing

### Step 4: Update Environment Variables

Open `.env.local` and update these values:

```env
# Twilio Account SID (from Console Dashboard)
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxx

# Twilio Auth Token (from Console Dashboard)
TWILIO_AUTH_TOKEN=your_auth_token_here

# Twilio Phone Number (with + and country code)
TWILIO_PHONE_NUMBER=+1234567890

# Optional: WhatsApp Template SID
# TWILIO_WHATSAPP_TEMPLATE_SID=your_template_sid_here
```

### Step 5: Test the Integration

#### Test in Development Mode:

```bash
npm run dev
```

1. Go to `http://localhost:3000/book`
2. Fill in the booking form
3. Submit the form
4. **Check the console** - you'll see the OTP code printed
5. Enter the OTP code to verify

#### Test in Production Mode (with real Twilio):

```bash
# Make sure your .env.local has valid Twilio credentials
NODE_ENV=production npm run dev
```

1. Complete a booking
2. You should receive the OTP via SMS (or WhatsApp if configured)
3. Enter the OTP to verify

## 🔍 How It Works

### OTP Flow:

```
1. User submits booking form
   ↓
2. System generates 6-digit OTP
   ↓
3. OTP saved to database (5-minute expiry)
   ↓
4. If NODE_ENV=production:
   → Try WhatsApp delivery via Twilio
   → If WhatsApp fails, fallback to SMS
   ↓
   If NODE_ENV=development:
   → Log OTP to console (for testing)
   ↓
5. User receives OTP
   ↓
6. User enters OTP
   ↓
7. System verifies OTP and marks booking as VERIFIED
```

### Fallback Logic:

```
Primary: WhatsApp Message
   ↓ (if fails)
Fallback: SMS Message
   ↓ (if fails)
Error logged, OTP still saved in DB
```

## 📱 Phone Number Format

All phone numbers must be in **E.164 format**:
- ✅ `+421908467335` (Slovakia)
- ✅ `+420123456789` (Czech Republic)
- ✅ `+43123456789` (Austria)
- ❌ `908467335` (missing country code)
- ❌ `00421908467335` (use + instead of 00)

## ⚠️ Important Notes

### Trial Account Limitations:

If using Twilio trial account:
- You can only send SMS to **verified phone numbers**
- Go to [Verified Caller IDs](https://console.twilio.com/us1/develop/phone-numbers/manage/verified) to add numbers
- Messages will include "Sent from your Twilio trial account"

### WhatsApp Sandbox:

For WhatsApp testing:
1. Users must send `join <sandbox-word>` to your sandbox number
2. Sandbox word is shown in WhatsApp Senders dashboard
3. Once joined, they can receive OTP messages

### Production Requirements:

For production use:
- Upgrade Twilio account (pay-per-use pricing)
- Use approved WhatsApp templates (if using WhatsApp Business API)
- Register your business with WhatsApp Business API

## 🧪 Testing Checklist

- [ ] OTP generated and saved to database
- [ ] OTP delivered via WhatsApp (if configured)
- [ ] OTP delivered via SMS (fallback)
- [ ] OTP expires after 5 minutes
- [ ] Invalid OTP rejected
- [ ] Already-used OTP rejected
- [ ] Expired OTP rejected
- [ ] Booking marked as VERIFIED after successful OTP

## 🚨 Troubleshooting

### "Twilio not configured" error:
- Check `.env.local` has valid `TWILIO_ACCOUNT_SID` and `TWILIO_AUTH_TOKEN`
- Restart the dev server after updating `.env.local`

### "Unable to send SMS to this number" error:
- Verify the phone number format (must include country code with +)
- Check if number is verified in Twilio (trial accounts)
- Check Twilio balance and SMS capabilities

### "Phone number is not verified" error:
- This is a trial account limitation
- Add the number to Verified Caller IDs in Twilio Console
- Or upgrade to a paid account

### OTP not received:
1. Check server console for delivery errors
2. Verify phone number format
3. Check Twilio balance
4. Try SMS instead of WhatsApp

## 📊 Costs

### Twilio Pricing (approximate):

- **SMS**: $0.0079 per message (Slovakia)
- **WhatsApp**: $0.005 per message (conversation-based pricing)
- **Phone Number**: $1.00-1.15 per month

### Example Cost:

For 1,000 bookings:
- OTP messages: ~$7.90 (SMS) or ~$5.00 (WhatsApp)
- Total: **~$5-8 per 1,000 bookings**

## 🔄 Next Steps

After OTP integration is working:

1. **Step 2**: Integrate Stripe for payment processing
2. **Step 3**: Integrate Google Maps for distance calculation
3. **Step 4**: Set up Resend for email notifications
4. **Step 5**: Implement JWT authentication and security hardening

## 📞 Support

- Twilio Docs: [https://www.twilio.com/docs/sms](https://www.twilio.com/docs/sms)
- Twilio WhatsApp: [https://www.twilio.com/docs/whatsapp](https://www.twilio.com/docs/whatsapp)
- Twilio Support: [https://support.twilio.com/](https://support.twilio.com/)
