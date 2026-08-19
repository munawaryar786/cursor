# Phase 2: Google Maps Integration - Setup Guide

## ✅ What Was Implemented

1. **Google Maps SDK Installation** - Added `@googlemaps/google-maps-services-js` package
2. **Google Maps Service Layer** (`lib/google-maps.ts`) - Complete distance calculation and geocoding
3. **API Routes**:
   - `/api/bookings/distance` - Calculate real distance and price estimate
   - `/api/addresses/suggest` - Address autocomplete suggestions
4. **React Components**:
   - `AddressAutocomplete.tsx` - Autocomplete input with Google Places
   - `PriceEstimate.tsx` - Real-time price estimation display
5. **Updated Pricing Logic** - Added `calculatePriceFromDistance` function

## 📋 Setup Instructions

### Step 1: Create Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Sign in with your Google account
3. Click "Select a project" → "New Project"
4. Name it "Drivo" and click "Create"

### Step 2: Enable Required APIs

1. Go to [APIs & Services > Library](https://console.cloud.google.com/apis/library)
2. Enable these APIs:
   - **Maps JavaScript API**
   - **Places API**
   - **Distance Matrix API**
   - **Geocoding API**
   - **Directions API**

Search for each API and click "Enable".

### Step 3: Create API Key

1. Go to [APIs & Services > Credentials](https://console.cloud.google.com/apis/credentials)
2. Click "+ Create Credentials" → "API Key"
3. Copy the API key (starts with `AIza...`)

### Step 4: Restrict API Key (Recommended)

1. Click on your API key to edit it
2. Under "Application restrictions":
   - Select "HTTP referrers (web sites)"
   - Add your domains:
     - `http://localhost:3000/*`
     - `https://drivo.sk/*`
3. Under "API restrictions":
   - Select "Restrict key"
   - Check only these APIs:
     - Maps JavaScript API
     - Places API
     - Distance Matrix API
     - Geocoding API
4. Click "Save"

### Step 5: Update Environment Variables

Open `.env.local` and update:

```env
# Google Maps API Key
GOOGLE_MAPS_API_KEY=REPLACE_WITH_GOOGLE_MAPS_API_KEY
```

### Step 6: Set Up Billing

Google Maps requires billing to be enabled:

1. Go to [Billing](https://console.cloud.google.com/billing)
2. Link a billing account (credit card required)
3. **Free tier**: $200 credit per month (enough for ~40,000 requests)

## 💰 Google Maps Pricing

### Free Tier (Generous):

| API | Free Requests/Month | Cost After |
|-----|---------------------|------------|
| Distance Matrix | 40,000 | $5 per 1,000 |
| Places Autocomplete | 28,000 | $2.83 per 1,000 |
| Geocoding | 40,000 | $5 per 1,000 |
| Maps JavaScript | 28,000 | $7 per 1,000 |

### Example Usage:

For 1,000 bookings:
- Distance calculations: ~1,000 requests
- Address autocomplete: ~5,000 requests (per keystroke)
- **Total cost**: ~$0 (within free tier)

## 🧪 Testing

### Test Distance Calculation:

```bash
curl -X POST http://localhost:3000/api/bookings/distance \
  -H "Content-Type: application/json" \
  -d '{
    "pickupAddress": "Bratislava Airport, Slovakia",
    "dropoffAddress": "Hviezdoslavovo namestie, Bratislava",
    "serviceType": "standard",
    "passengerCount": 2
  }'
```

Expected response:
```json
{
  "success": true,
  "distance": {
    "km": 12.5,
    "duration": 18,
    "origin": "Bratislava Airport",
    "destination": "Hviezdoslavovo námestie, Bratislava"
  },
  "pricing": {
    "estimatedPrice": 21.75,
    "breakdown": "Base: €3.00 + 12.5km × €1.50 = €18.75 = €21.75",
    "currency": "EUR"
  }
}
```

### Test Address Autocomplete:

```bash
curl "http://localhost:3000/api/addresses/suggest?q=Bratislava+Airport"
```

Expected response:
```json
{
  "success": true,
  "suggestions": [
    "Bratislava Airport, M. R. Štefánika, Bratislava, Slovakia",
    ...
  ]
}
```

## 🔗 How to Use in Booking Form

### Example Integration:

```typescript
import AddressAutocomplete from '@/components/booking/AddressAutocomplete';
import PriceEstimate from '@/components/booking/PriceEstimate';

// In your booking form:
<AddressAutocomplete
  id="pickup"
  label="Pickup Location"
  value={pickupAddress}
  onChange={setPickupAddress}
  placeholder="Where should we pick you up?"
/>

<AddressAutocomplete
  id="dropoff"
  label="Drop-off Location"
  value={dropoffAddress}
  onChange={setDropoffAddress}
  placeholder="Where are you going?"
/>

{/* Show price estimate when both addresses are filled */}
<PriceEstimate
  pickupAddress={pickupAddress}
  dropoffAddress={dropoffAddress}
  serviceType={serviceType}
  passengerCount={passengerCount}
/>
```

## 📊 Benefits

### Before (Mock Distance):
- ❌ Inaccurate pricing
- ❌ Based on string length hash
- ❌ No real-world testing

### After (Google Maps):
- ✅ **Accurate distances** based on actual roads
- ✅ **Real pricing** customers can trust
- ✅ **Address validation** prevents typos
- ✅ **Duration estimates** for better planning
- ✅ **Professional UX** with autocomplete

## 🚨 Important Notes

### Rate Limits:
- Free tier: $200/month credit
- Monitor usage in [Google Cloud Console](https://console.cloud.google.com/apis/api.maps-backend.googleapis.com/metrics)
- Set up billing alerts

### Caching:
- Consider caching frequent routes to reduce API calls
- Common routes (airport transfers) can be pre-calculated

### Slovakia Coverage:
- Google Maps has excellent coverage in Slovakia
- Addresses should be formatted with country for best results

## 📱 Mobile Optimization

The autocomplete component works on mobile:
- Touch-friendly suggestions
- Keyboard doesn't block results
- Fast loading with debounce

## 🔐 Security

- API key is restricted to your domains
- Backend calls use server-side key
- Frontend never exposes the key

## 🔄 Next Steps

After Google Maps integration:

1. **Phase 3**: Email notifications with Resend
2. **Phase 4**: JWT authentication
3. **Phase 5**: Real-time driver tracking

## 📞 Support

- Google Maps Docs: [https://developers.google.com/maps](https://developers.google.com/maps)
- Places API: [https://developers.google.com/maps/documentation/places](https://developers.google.com/maps/documentation/places)
- Distance Matrix: [https://developers.google.com/maps/documentation/distance-matrix](https://developers.google.com/maps/documentation/distance-matrix)
- Stack Overflow: [google-maps tag](https://stackoverflow.com/questions/tagged/google-maps)
