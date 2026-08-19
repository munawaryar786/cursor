export function haversineMeters(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number }
): number {
  const R = 6371000;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function headingBetween(
  from: { lat: number; lng: number },
  to: { lat: number; lng: number }
): number {
  const dLng = ((to.lng - from.lng) * Math.PI) / 180;
  const lat1 = (from.lat * Math.PI) / 180;
  const lat2 = (to.lat * Math.PI) / 180;
  const y = Math.sin(dLng) * Math.cos(lat2);
  const x =
    Math.cos(lat1) * Math.sin(lat2) -
    Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}

export function mapsDir(
  destination: string,
  origin?: { lat: number; lng: number } | null
) {
  const dest = encodeURIComponent(destination);
  const originPart = origin ? `&origin=${origin.lat},${origin.lng}` : "";
  return `https://www.google.com/maps/dir/?api=1&destination=${dest}${originPart}&travelmode=driving`;
}

export function stripHtml(html: string) {
  return html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

export function toE164(phone: string, code = "+421") {
  const raw = phone.replace(/[\s-]/g, "");
  if (raw.startsWith("+")) return raw;
  const cc = code.startsWith("+") ? code : `+${code}`;
  if (raw.startsWith("0")) return `${cc}${raw.slice(1)}`;
  if (raw.startsWith(cc.replace("+", ""))) return `+${raw}`;
  return `${cc}${raw}`;
}
