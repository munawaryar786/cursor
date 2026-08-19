# DRIVO Production Deployment Guide

## Prerequisites
- Vercel account (free tier is fine for MVP)
- Custom domain (drivo.sk)
- MongoDB Atlas account
- Twilio account (for WhatsApp/SMS OTP)
- Stripe account (for payments)
- Google Cloud account (for Maps API)
- Resend account (for email)

---

## Step 1: Deploy to Vercel

### Option A: Deploy via Vercel CLI
```bash
# Install Vercel CLI
npm i -g vercel

# Login to Vercel
vercel login

# Deploy to production
vercel --prod
```

### Option B: Deploy via GitHub Integration
1. Go to [vercel.com](https://vercel.com)
2. Click "New Project"
3. Import your GitHub repository
4. Configure environment variables (see Step 2)
5. Click "Deploy"

---

## Step 2: Configure Environment Variables

Add all variables from `.env.example` to Vercel:
1. Go to Project Settings > Environment Variables
2. Add each variable for Production environment
3. Redeploy after adding variables

**Required Variables:**
- `DATABASE_URL` - MongoDB connection string
- `JWT_SECRET` - Secret key for JWT tokens
- `JWT_REFRESH_SECRET` - Secret key for refresh tokens
- `TWILIO_ACCOUNT_SID` - Twilio account SID
- `TWILIO_AUTH_TOKEN` - Twilio auth token
- `TWILIO_PHONE_NUMBER` - Twilio phone number
- `STRIPE_SECRET_KEY` - Stripe secret key (live mode)
- `STRIPE_PUBLISHABLE_KEY` - Stripe publishable key (live mode)
- `STRIPE_WEBHOOK_SECRET` - Stripe webhook secret
- `GOOGLE_MAPS_API_KEY` - Google Maps API key
- `RESEND_API_KEY` - Resend email API key
- `NEXT_PUBLIC_BASE_URL` - Your production URL (https://drivo.sk)
- `ADMIN_EMAIL` - Admin email address

---

## Step 3: Configure MongoDB Atlas

1. Create a MongoDB Atlas account at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
2. Create a new cluster (free M0 tier is fine for MVP)
3. Create a database user
4. Whitelist all IP addresses (0.0.0.0/0) for Vercel access
5. Get connection string and add to `DATABASE_URL`

---

## Step 4: Configure Twilio

1. Sign up at [twilio.com](https://www.twilio.com)
2. Get your Account SID and Auth Token
3. Buy a phone number (or use WhatsApp Business API)
4. Add credentials to environment variables

**Note:** For WhatsApp, you'll need to register your business with Meta.

---

## Step 5: Configure Stripe

1. Sign up at [stripe.com](https://stripe.com)
2. Switch to Live mode (not Test mode)
3. Get your API keys from Dashboard
4. Set up webhook endpoint:
   - URL: `https://drivo.sk/api/payments/webhook`
   - Events: `checkout.session.completed`, `payment_intent.succeeded`
5. Add webhook secret to environment variables

---

## Step 6: Configure Google Maps

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project
3. Enable these APIs:
   - Maps JavaScript API
   - Places API
   - Distance Matrix API
   - Geocoding API
4. Create API key
5. Restrict key to HTTP referrers (your domain)
6. Add to environment variables

---

## Step 7: Configure Resend (Email)

1. Sign up at [resend.com](https://resend.com)
2. Verify your domain (drivo.sk)
3. Add DNS records to your domain registrar
4. Get API key
5. Add to environment variables

---

## Step 8: Configure Custom Domain

### On Vercel:
1. Go to Project Settings > Domains
2. Add `drivo.sk`
3. Choose domain type (apex or subdomain)

### On Your Domain Registrar:
Add these DNS records:
```
Type: A
Name: @
Value: 76.76.21.21

Type: CNAME
Name: www
Value: cname.vercel-dns.com
```

Wait 24-48 hours for DNS propagation.

---

## Step 9: Setup Admin User

After deployment, create your first admin user:

1. Go to `/admin/login`
2. You'll need to manually create the first admin in MongoDB:

```javascript
// Run this in MongoDB
db.adminusers.insertOne({
  _id: "cuid-generated-id",
  email: "admin@drivo.sk",
  passwordHash: "hashed-password", // Use bcrypt to hash
  fullName: "Admin Name",
  role: "ADMIN",
  createdAt: new Date()
})
```

Or use the API:
```bash
curl -X POST https://drivo.sk/api/admin/auth \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@drivo.sk","password":"your-password","fullName":"Admin","createFirst":true}'
```

---

## Step 10: Test Production Deployment

### Critical Tests:
1. ✅ Homepage loads
2. ✅ Booking form works
3. ✅ OTP verification sends WhatsApp/SMS
4. ✅ Stripe payment checkout works
5. ✅ Email confirmations are sent
6. ✅ Admin dashboard is accessible
7. ✅ Driver login works
8. ✅ GDPR data export works
9. ✅ GDPR data deletion works
10. ✅ Cookie consent banner appears

---

## Step 11: Setup Monitoring (Optional)

### Vercel Analytics:
- Enable in Vercel Dashboard > Analytics

### Error Tracking:
- Consider adding Sentry for error tracking
- Add `@sentry/nextjs` package

### Uptime Monitoring:
- Use UptimeRobot or Pingdom
- Monitor `https://drivo.sk/api/test`

---

## Step 12: SEO & Marketing Setup

1. **Google Search Console:**
   - Add your site
   - Submit sitemap (`https://drivo.sk/sitemap.xml`)

2. **Google Analytics:**
   - Add tracking code to `app/layout.tsx`

3. **Social Media Pixels:**
   - Add Facebook/Meta pixel
   - Add TikTok pixel

---

## Post-Deployment Checklist

- [ ] All environment variables configured
- [ ] Custom domain connected & SSL active
- [ ] MongoDB Atlas cluster running
- [ ] Twilio WhatsApp active
- [ ] Stripe live mode configured
- [ ] Google Maps API restricted to domain
- [ ] Resend domain verified
- [ ] Admin user created
- [ ] Test booking completed successfully
- [ ] Test payment processed
- [ ] Test email received
- [ ] GDPR endpoints working
- [ ] Cookie banner displaying
- [ ] Mobile responsive on production
- [ ] All API endpoints returning 200

---

## Maintenance

### Regular Tasks:
- Monitor Vercel dashboard for errors
- Check MongoDB usage (free tier has limits)
- Review Stripe webhooks for failures
- Monitor Twilio usage & costs
- Check email delivery rates

### Backups:
- MongoDB Atlas has automatic backups
- Export bookings regularly via `/api/gdpr/export`

---

## Troubleshooting

### Build Fails:
```bash
# Clear Next.js cache
rm -rf .next
npm run build
```

### Environment Variables Not Working:
- Redeploy after adding variables
- Check variable names match exactly

### Database Connection Fails:
- Verify MongoDB Atlas IP whitelist includes Vercel
- Check connection string format

### OTP Not Sending:
- Verify Twilio credentials
- Check WhatsApp template approval

### Payments Failing:
- Verify Stripe live mode keys
- Check webhook endpoint is accessible

---

## Support

- **Project Owner:** Omer Mian
- **Contact:** +421 908 467 335
- **Email:** info@drivo.sk
- **Company:** Drivo s.r.o., Bratislava, Slovakia
