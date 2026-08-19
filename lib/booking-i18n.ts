import type { BookingServiceDef, ExtraField } from "@/lib/booking-services";

type T = (key: string, varsOrFallback?: string | Record<string, string | number>) => string;

const FIELD_KEYS: Record<string, string> = {
  tripPurpose: "extra.tripPurpose",
  childSeat: "extra.childSeat",
  ztpCard: "extra.ztpCard",
  mobility: "extra.mobility",
  wav: "extra.vehicle",
  assistance: "extra.assistance",
  companion: "extra.companion",
  ageRange: "extra.age",
  carSeat: "extra.carSeat",
  escort: "extra.escort",
  needs: "extra.needs",
  direction: "extra.direction",
  airport: "extra.airport",
  airline: "extra.airline",
  flightNumber: "extra.flight",
  waitAndGreet: "extra.waitGreet",
};

const OPTION_KEYS: Record<string, string> = {
  "tripPurpose:": "extra.optional",
  "tripPurpose:city": "extra.city",
  "tripPurpose:work": "extra.work",
  "tripPurpose:station": "extra.station",
  "tripPurpose:other": "extra.other",
  "tripPurpose:medical": "extra.medical",
  "tripPurpose:pharmacy": "extra.pharmacy",
  "tripPurpose:family": "extra.family",
  "tripPurpose:shopping": "extra.shopping",
  "tripPurpose:school": "extra.school",
  "tripPurpose:therapy": "extra.therapy",
  "tripPurpose:activity": "extra.activity",
  "childSeat:none": "extra.notNeeded",
  "childSeat:yes": "extra.bringSeat",
  "ztpCard:": "extra.select",
  "ztpCard:ztp": "extra.ztp",
  "ztpCard:ztps": "extra.ztps",
  "ztpCard:prm": "extra.prm",
  "ztpCard:none": "extra.noCard",
  "mobility:": "extra.select",
  "mobility:manual_wc": "extra.manualWc",
  "mobility:power_wc": "extra.powerWc",
  "mobility:walker": "extra.walker",
  "mobility:limited": "extra.limitedWalk",
  "mobility:none": "extra.none",
  "mobility:cane": "extra.cane",
  "mobility:wheelchair": "extra.wheelchair",
  "wav:assist": "extra.assist",
  "wav:wav": "extra.wavNeed",
  "assistance:door": "extra.door",
  "assistance:boarding": "extra.boarding",
  "assistance:none": "extra.noHelp",
  "assistance:extra_time": "extra.extraTime",
  "companion:no": "extra.alone",
  "companion:yes": "extra.withFamily",
  "ageRange:": "extra.select",
  "ageRange:0-3": "extra.a03",
  "ageRange:4-6": "extra.a46",
  "ageRange:7-12": "extra.a712",
  "ageRange:13-17": "extra.a1317",
  "carSeat:none": "extra.notNeeded",
  "carSeat:infant": "extra.infant",
  "carSeat:child": "extra.childSeatOpt",
  "carSeat:booster": "extra.booster",
  "escort:parent": "extra.parent",
  "escort:child_only": "extra.childOnly",
  "needs:": "extra.optional",
  "needs:physical": "extra.physical",
  "needs:developmental": "extra.developmental",
  "needs:wheelchair": "extra.wheelchair",
  "needs:none": "extra.noSupport",
  "direction:from_airport": "extra.fromAirport",
  "direction:to_airport": "extra.toAirport",
  "airport:bts": "extra.bts",
  "airport:vie": "extra.vie",
  "airline:": "extra.select",
  "airline:Other": "extra.other",
  "waitAndGreet:no": "extra.no",
  "waitAndGreet:yes": "extra.waitYes",
};

const TITLE_KEYS: Record<string, string> = {
  standard: "extra.options",
  accessible: "extra.accessibleTitle",
  senior: "extra.seniorTitle",
  children: "extra.childrenTitle",
  airport: "extra.airportTitle",
};

export function extrasTitle(service: BookingServiceDef, t: T) {
  return t(TITLE_KEYS[service.id] || "extra.options", service.extrasTitle);
}

export function extraFieldLabel(serviceId: string, field: ExtraField, t: T) {
  if (serviceId === "senior" && field.key === "ztpCard") return t("extra.ztpSenior", field.label);
  if (serviceId === "senior" && field.key === "assistance") return t("extra.assistNeed", field.label);
  if (serviceId === "senior" && field.key === "mobility") return t("extra.aid", field.label);
  return t(FIELD_KEYS[field.key] || field.label, field.label);
}

export function extraOptionLabel(fieldKey: string, value: string, fallback: string, t: T) {
  const mapped = OPTION_KEYS[`${fieldKey}:${value}`];
  if (mapped) return t(mapped, fallback);
  return fallback;
}

export function extraPlaceholder(field: ExtraField, t: T) {
  if (field.key === "flightNumber") return t("extra.flightPh", field.placeholder || "");
  return field.placeholder || "";
}

export function formatServiceExtrasI18n(
  service: BookingServiceDef,
  extras: Record<string, string>,
  t: T
) {
  const lines = service.extras
    .map((f) => {
      const raw = extras[f.key];
      if (!raw) return null;
      const fallback = f.options?.find((o) => o.value === raw)?.label || raw;
      const label = extraOptionLabel(f.key, raw, fallback, t);
      if (!label) return null;
      return `${extraFieldLabel(service.id, f, t)}: ${label}`;
    })
    .filter(Boolean);
  return lines.length ? `${extrasTitle(service, t)}\n${lines.join("\n")}` : "";
}
