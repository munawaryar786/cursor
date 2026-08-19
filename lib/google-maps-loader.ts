/** Shared Google Maps JS loader — same `id` everywhere to avoid double-load errors. */
export const GOOGLE_MAPS_JS_API = {
  id: "drivo-google-maps",
  googleMapsApiKey:
    process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ||
    process.env.GOOGLE_MAPS_API_KEY ||
    "",
  region: "sk" as const,
};

export const BRATISLAVA_CENTER = { lat: 48.1486, lng: 17.1077 };
