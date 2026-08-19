import { BOOKING_SERVICES, type ExtraField } from "@/lib/booking-services";
import type { ServiceType } from "@/types/booking";

export type AssistFill = {
  serviceType?: ServiceType;
  pickupAddress?: string;
  dropoffAddress?: string;
  tripMode?: "NOW" | "SCHEDULED";
  scheduledDate?: string;
  scheduledTime?: string;
  passengerCount?: number;
  extras?: Record<string, string>;
  specialNotes?: string;
  customerName?: string;
  wheelchairNeeded?: boolean;
  flightNumber?: string;
  airline?: string;
  waitAndGreet?: boolean;
};

function pickService(text: string): ServiceType | undefined {
  const t = text.toLowerCase();
  if (/z[tť]p|prm|wheelchair|accessible|voz[ií]k/.test(t)) return "accessible";
  if (/senior|elderly|d[oô]chodc|starš/.test(t)) return "senior";
  if (/child|det(i|í)|school|škol/.test(t)) return "children";
  if (/airport|leti[sš]t|bts|vienna|viede[nň]/.test(t)) return "airport";
  if (/taxi|standard|mesto|city/.test(t)) return "standard";
  return undefined;
}

function fromTo(text: string) {
  const m =
    text.match(
      /(?:from|z|od|pickup[:\s]+)\s*([^,\n]+?)\s+(?:to|do|na|drop(?:off)?[:\s]+)\s*([^,\n]+)/i
    ) || text.match(/([^,\n]{4,80})\s*(?:→|->|–|-)\s*([^,\n]{4,80})/);
  if (!m) return {};
  return { pickupAddress: m[1].trim(), dropoffAddress: m[2].trim() };
}

function extrasFromText(serviceId: ServiceType, text: string) {
  const service = BOOKING_SERVICES.find((s) => s.id === serviceId);
  const extras: Record<string, string> = {};
  if (!service) return extras;
  const t = text.toLowerCase();

  const matchField = (field: ExtraField) => {
    if (!field.options) return;
    for (const opt of field.options) {
      if (!opt.value) continue;
      const hay = `${opt.label} ${opt.value}`.toLowerCase();
      if (t.includes(opt.value.toLowerCase()) || t.includes(opt.label.toLowerCase())) {
        extras[field.key] = opt.value;
        return;
      }
      const tokens = hay.split(/[^a-z0-9ťžščáéíóúäôň]+/i).filter((x) => x.length > 3);
      if (tokens.some((tok) => t.includes(tok))) {
        extras[field.key] = opt.value;
      }
    }
  };

  service.extras.forEach(matchField);

  if (/z[tť]p\/?s/.test(t)) extras.ztpCard = "ztps";
  else if (/z[tť]p/.test(t)) extras.ztpCard = "ztp";

  if (/door[- ]to[- ]door|od dver[ií]/.test(t)) extras.assistance = "door";
  if (/walker|chod[ií]tko/.test(t)) extras.mobility = extras.mobility || "walker";
  if (/wheelchair|voz[ií]k/.test(t)) {
    extras.mobility = extras.mobility || (serviceId === "accessible" ? "manual_wc" : "wheelchair");
  }

  const flight = text.match(/\b([A-Z]{2}\s?\d{2,4})\b/);
  if (flight) extras.flightNumber = flight[1].replace(/\s/g, "");

  return extras;
}

function tripWhen(text: string): Partial<AssistFill> {
  const t = text.toLowerCase();
  if (/now|teraz|ihne[dď]|asap|foran/.test(t)) return { tripMode: "NOW" };
  const time = text.match(/\b([01]?\d|2[0-3])[:.]([0-5]\d)\b/);
  const date = text.match(/\b(20\d{2}-\d{2}-\d{2})\b/);
  if (time || date || /tomorrow|zajtra|schedule|objedn/.test(t)) {
    const fill: AssistFill = { tripMode: "SCHEDULED" };
    if (time) fill.scheduledTime = `${String(time[1]).padStart(2, "0")}:${time[2]}`;
    if (date) fill.scheduledDate = date[1];
    return fill;
  }
  return {};
}

export function parseTripText(text: string, currentService?: ServiceType): AssistFill {
  const cleaned = text.replace(/\s+/g, " ").trim();
  const serviceType = pickService(cleaned) || currentService;
  const extras = serviceType ? extrasFromText(serviceType, cleaned) : {};
  const pax = cleaned.match(/(\d+)\s*(?:pax|passenger|os[oô]b)/i);
  const fill: AssistFill = {
    ...fromTo(cleaned),
    ...tripWhen(cleaned),
    serviceType,
    extras,
    specialNotes: cleaned.slice(0, 400),
  };
  if (pax) fill.passengerCount = Math.min(6, Math.max(1, Number(pax[1])));
  if (extras.flightNumber) fill.flightNumber = extras.flightNumber;
  if (extras.airline) fill.airline = extras.airline;
  if (extras.waitAndGreet === "yes") fill.waitAndGreet = true;
  if (
    extras.mobility === "wheelchair" ||
    extras.mobility === "manual_wc" ||
    extras.mobility === "power_wc" ||
    extras.wav === "wav"
  ) {
    fill.wheelchairNeeded = true;
  }
  return fill;
}
