# Phase 1, Step 2: Stripe Payment Integration - Setup Guide

## ✅ What Was Implemented

1. **Stripe SDK Installation** - Added `stripe` and `@stripe/stripe-js` packages
2. **Stripe Service Layer** (`lib/stripe.ts`) - Complete payment session management
3. **Payment API Routes**:
   - `/api/payments/checkout` - Create Stripe Checkout Session
   - `/api/payments/webhook` - Handle Stripe webhooks (payment events)
   - `/api/payments/verify` - Verify payment status after redirect
4. **Payment Result Pages**:
   - `/payment/success` - Payment success confirmation
   - `/payment/cancel` - Payment cancelled page
5. **Environment Variables** - Added to `.env.local`

## 📋 Setup Instructions

### Step 1: Create Stripe Account

1. Go to [https://dashboard.stripe.com/register](https://dashboard.stripe.com/register)
2. Sign up for a free account
3. Verify your email address

### Step 2: Get Your API Keys

1. Go to [Developers > API keys](https://dashboard.stripe.com/test/apikeys)
2. Copy your **Secret Key** (starts with `sk_test_...`)
3. Copy your **Publishable Key** (starts with `pk_test_...`)

### Step 3: Update Environment Variables

Open `.env.local` and update these values:

```env
# Stripe Secret Key (use sk_test_... for testing)
STRIPE_SECRET_KEY=REPLACE_WITH_STRIPE_SECRET_KEY

# Stripe Publishable Key (for frontend)
STRIPE_PUBLISHABLE_KEY=pk_test_your_publishable_key_here

# Stripe Webhook Secret (set up in Step 5)
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret

# Your site URL
NEXT_PUBLIC_BASE_URL=http://localhost:3000
```

### Step 4: Enable Card Payments in Stripe

1. Go to [Settings > Payment methods](https://dashboard.stripe.com/settings/payment_methods)
2. Enable **Card** payments
3. Configure accepted card brands (Visa, Mastercard, etc.)

### Step 5: Set Up Webhooks (For Production)

1. Go to [Developers > Webhooks](https://dashboard.stripe.com/test/webhooks)
2. Click "Add endpoint"
3. Enter your endpoint URL:
   - Development: `https://your-ngrok-url.ngrok.io/api/payments/webhook`
   - Production: `https://drivo.sk/api/payments/webhook`
4. Select these events:
   - `checkout.session.completed`
   - `checkout.session.expired`
   - `payment_intent.succeeded`
   - `payment_intent.payment_failed`
5. Copy the **Signing Secret** (starts with `whsec_...`)
6. Add to `.env.local`:
   ```env
   STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret
   ```

### Step 6: Test Locally with Stripe CLI

1. Install Stripe CLI: [https://stripe.com/docs/stripe-cli](https://stripe.com/docs/stripe-cli)
2. Login to Stripe CLI:
   ```bash
   stripe login
   ```
3. Forward webhooks to localhost:
   ```bash
   stripe listen --forward-to localhost:3000/api/payments/webhook
   ```
4. Copy the webhook signing secret and add to `.env.local`

## 💳 How Payment Works

### Payment Flow:

```
1. User completes booking form
   ↓
2. User selects "Card" payment method
   ↓
3. User clicks "Pay Now" button
   ↓
4. Frontend calls /api/payments/checkout
   ↓
5. Backend creates Stripe Checkout Session
   ↓
6. User redirected to Stripe hosted payment page
   ↓
7. User enters card details and pays
   ↓
8. Stripe redirects to /payment/success
   ↓
9. Stripe sends webhook to /api/payments/webhook
   ↓
10. Backend updates booking paymentStatus to "PAID"
   ↓
11. Confirmation email sent to customer
```

### Payment States:

```
UNPAID → PENDING → PAID
                   ↓
               FAILED (if payment fails)
```

## 🧪 Testing Stripe

### Test Card Numbers:

Use these cards in Stripe's test mode:

| Card Number | Result |
|-------------|--------|
| 4242 4242 4242 4242 | ✅ Success |
| 4000 0000 0000 9995 | ❌ Declined |
| 4000 0000 0000 0101 | ⚠️ Requires authentication |
| 4000 0000 0000 0119 | ⚠️ Requires authentication |

### Test CVC & Expiry:

- **CVC**: Any 3 digits
- **Expiry**: Any future date

### Test Payment Process:

1. Go to `/book` and create a booking
2. Select "Card" payment
3. Submit the form
4. You'll be redirected to Stripe's test payment page
5. Use card number: `4242 4242 4242 4242`
6. Complete the payment
7. You'll be redirected to `/payment/success`

## 📊 Pricing Integration

### How to Calculate Payment Amount:

```typescript
import { formatAmountForStripe } from '@/lib/stripe';
import { estimateBookingPrice } from '@/lib/pricing';

// Calculate price from booking details
const priceEstimate = estimateBookingPrice({
  serviceType: 'STANDARD',
  pickupAddress: 'Bratislava Airport',
  dropoffAddress: 'City Center',
  passengerCount: 2,
  luggageType: 'SMALL',
  wheelchairNeeded: false,
});

// Convert to cents for Stripe
const amountInCents = formatAmountForStripe(priceEstimate.estimatedPrice);
// Example: €15.00 → 1500 cents
```

## 🔗 Adding Payment Button to Booking Form

Add this to your booking confirmation or form:

```typescript
// After booking is created
async function initiatePayment(bookingId: string, amount: number) {
  const response = await fetch('/api/payments/checkout', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      bookingId,
      amount, // in euros (e.g., 15.00)
      currency: 'EUR',
    }),
  });

  const data = await response.json();
  
  if (data.success) {
    // Redirect to Stripe Checkout
    window.location.href = data.sessionUrl;
  }
}
```

## 🚨 Important Notes

### Currency:

- Drivo uses **EUR** (Euros)
- All amounts in Stripe are in **cents** (e.g., €15.00 = 1500 cents)

### Payment Receipts:

- Stripe automatically sends receipts to customer email
- Customize receipt branding in [Settings > Branding](https://dashboard.stripe.com/settings/branding)

### Refunds:

Process refunds via Stripe Dashboard or API:

```typescript
// Refund via API
const refund = await stripe.refunds.create({
  payment_intent: 'pi_xxxxxxxxxxxx',
});
```

### Fees:

Stripe fees for Slovakia (EU):
- **Standard**: 1.4% + €0.25 per transaction
- **Example**: €15.00 booking → €0.46 fee

## 📱 Mobile Optimization

Stripe Checkout is fully responsive and optimized for:
- iOS Safari
- Android Chrome
- Mobile browsers

Supports:
- Apple Pay
- Google Pay
- Saved cards

## 🔐 Security

- PCI compliant (Stripe handles card data)
- No card data stored on your server
- All communication encrypted via HTTPS
- Webhook signature verification (for production)

## 📈 Going Live

When ready for production:

1. **Activate Stripe Account**:
   - Complete account activation in Dashboard
   - Provide business details and bank account

2. **Switch to Live Keys**:
   ```env
   STRIPE_SECRET_KEY=sk_live_...
   STRIPE_PUBLISHABLE_KEY=pk_live_...
   ```

3. **Update Webhook**:
   - Create webhook endpoint with live URL
   - Update `STRIPE_WEBHOOK_SECRET`

4. **Test with Real Card**:
   - Use a real card for small test payment
   - Verify webhook and database updates

## 🧪 Testing Checklist

- [ ] Stripe keys configured in `.env.local`
- [ ] Checkout session created successfully
- [ ] Redirected to Stripe payment page
- [ ] Test card payment successful
- [ ] Redirected to `/payment/success`
- [ ] Booking paymentStatus updated to "PAID"
- [ ] Webhook received and processed
- [ ] Customer received email receipt

## 📞 Support

- Stripe Docs: [https://stripe.com/docs](https://stripe.com/docs)
- Stripe Checkout: [https://stripe.com/docs/payments/checkout](https://stripe.com/docs/payments/checkout)
- Stripe Support: [https://support.stripe.com/](https://support.stripe.com/)

## 🔄 Next Steps

After Stripe integration is working:

1. **Step 3**: Integrate Google Maps for distance calculation
2. **Step 4**: Set up Resend for email notifications
3. **Step 5**: Implement JWT authentication
