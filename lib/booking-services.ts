import type { ServiceType } from "@/types/booking";

export type ExtraField = {
  key: string;
  label: string;
  hint?: string;
  type: "select" | "text";
  options?: { value: string; label: string }[];
  placeholder?: string;
};

export type BookingServiceDef = {
  id: ServiceType;
  api: "STANDARD" | "ACCESSIBLE" | "SENIOR" | "CHILDREN" | "AIRPORT";
  icon: string;
  name: string;
  blurb: string;
  extrasTitle: string;
  extras: ExtraField[];
};

export const BOOKING_SERVICES: BookingServiceDef[] = [
  {
    id: "standard",
    api: "STANDARD",
    icon: "🚕",
    name: "Standard Taxi",
    blurb: "City rides in Bratislava",
    extrasTitle: "Trip options",
    extras: [
      {
        key: "tripPurpose",
        label: "Trip purpose",
        type: "select",
        options: [
          { value: "", label: "Select (optional)" },
          { value: "city", label: "City / errand" },
          { value: "work", label: "Work" },
          { value: "station", label: "Train / bus station" },
          { value: "other", label: "Other" },
        ],
      },
      {
        key: "childSeat",
        label: "Child seat",
        type: "select",
        options: [
          { value: "none", label: "Not needed" },
          { value: "yes", label: "Please bring a child seat" },
        ],
      },
    ],
  },
  {
    id: "accessible",
    api: "ACCESSIBLE",
    icon: "♿",
    name: "Accessible / ZŤP",
    blurb: "Wheelchair & reduced mobility",
    extrasTitle: "Accessibility options",
    extras: [
      {
        key: "ztpCard",
        label: "Disability card",
        type: "select",
        options: [
          { value: "", label: "Select" },
          { value: "ztp", label: "ZŤP card holder" },
          { value: "ztps", label: "ZŤP/S card holder" },
          { value: "prm", label: "PRM / reduced mobility (no card)" },
          { value: "none", label: "No card" },
        ],
      },
      {
        key: "mobility",
        label: "Mobility need",
        type: "select",
        options: [
          { value: "", label: "Select" },
          { value: "manual_wc", label: "Manual wheelchair" },
          { value: "power_wc", label: "Power wheelchair" },
          { value: "walker", label: "Walker / rollator" },
          { value: "limited", label: "Limited walking, no wheelchair" },
        ],
      },
      {
        key: "wav",
        label: "Vehicle",
        type: "select",
        options: [
          { value: "assist", label: "Boarding help (standard car OK)" },
          { value: "wav", label: "WAV / ramp vehicle needed" },
        ],
      },
      {
        key: "assistance",
        label: "Assistance",
        type: "select",
        options: [
          { value: "door", label: "Door-to-door help" },
          { value: "boarding", label: "Boarding / exiting only" },
          { value: "none", label: "No extra help" },
        ],
      },
    ],
  },
  {
    id: "senior",
    api: "SENIOR",
    icon: "👴",
    name: "Senior Taxi",
    blurb: "Patient, door-to-door",
    extrasTitle: "Senior options",
    extras: [
      {
        key: "ztpCard",
        label: "ZŤP / disability card",
        type: "select",
        options: [
          { value: "", label: "Select" },
          { value: "ztp", label: "ZŤP card holder" },
          { value: "ztps", label: "ZŤP/S card holder" },
          { value: "none", label: "No card" },
        ],
      },
      {
        key: "assistance",
        label: "Assistance needed",
        type: "select",
        options: [
          { value: "door", label: "Door-to-door" },
          { value: "extra_time", label: "Extra time / never rush" },
          { value: "boarding", label: "Help getting in/out" },
          { value: "none", label: "No extra help" },
        ],
      },
      {
        key: "mobility",
        label: "Mobility aid",
        type: "select",
        options: [
          { value: "none", label: "None" },
          { value: "cane", label: "Cane" },
          { value: "walker", label: "Walker" },
          { value: "wheelchair", label: "Wheelchair" },
        ],
      },
      {
        key: "companion",
        label: "Companion",
        type: "select",
        options: [
          { value: "no", label: "Travelling alone" },
          { value: "yes", label: "Family / companion coming" },
        ],
      },
      {
        key: "tripPurpose",
        label: "Trip purpose",
        type: "select",
        options: [
          { value: "", label: "Select (optional)" },
          { value: "medical", label: "Hospital / doctor" },
          { value: "pharmacy", label: "Pharmacy" },
          { value: "family", label: "Family visit" },
          { value: "shopping", label: "Shopping" },
          { value: "other", label: "Other" },
        ],
      },
    ],
  },
  {
    id: "children",
    api: "CHILDREN",
    icon: "👧",
    name: "Children",
    blurb: "Special needs & school runs",
    extrasTitle: "Children options",
    extras: [
      {
        key: "ageRange",
        label: "Age range",
        type: "select",
        options: [
          { value: "", label: "Select" },
          { value: "0-3", label: "0–3 years" },
          { value: "4-6", label: "4–6 years" },
          { value: "7-12", label: "7–12 years" },
          { value: "13-17", label: "13–17 years" },
        ],
      },
      {
        key: "carSeat",
        label: "Car seat / booster",
        type: "select",
        options: [
          { value: "none", label: "Not needed" },
          { value: "infant", label: "Infant seat" },
          { value: "child", label: "Child seat" },
          { value: "booster", label: "Booster" },
        ],
      },
      {
        key: "escort",
        label: "Who is travelling",
        type: "select",
        options: [
          { value: "parent", label: "Parent / guardian with child" },
          { value: "child_only", label: "Child only (agreed escort)" },
        ],
      },
      {
        key: "needs",
        label: "Support need",
        type: "select",
        options: [
          { value: "", label: "Select (optional)" },
          { value: "physical", label: "Physical disability" },
          { value: "developmental", label: "Developmental / sensory" },
          { value: "wheelchair", label: "Wheelchair" },
          { value: "none", label: "No extra support" },
        ],
      },
      {
        key: "tripPurpose",
        label: "Trip purpose",
        type: "select",
        options: [
          { value: "", label: "Select (optional)" },
          { value: "school", label: "School" },
          { value: "therapy", label: "Therapy / clinic" },
          { value: "activity", label: "Activity" },
          { value: "other", label: "Other" },
        ],
      },
    ],
  },
  {
    id: "airport",
    api: "AIRPORT",
    icon: "✈️",
    name: "Airport",
    blurb: "BTS & Vienna transfers",
    extrasTitle: "Airport options",
    extras: [
      {
        key: "direction",
        label: "Transfer type",
        type: "select",
        options: [
          { value: "from_airport", label: "From airport → city" },
          { value: "to_airport", label: "From city → airport" },
        ],
      },
      {
        key: "airport",
        label: "Airport",
        type: "select",
        options: [
          { value: "bts", label: "Bratislava (BTS)" },
          { value: "vie", label: "Vienna (VIE)" },
        ],
      },
      {
        key: "airline",
        label: "Airline",
        type: "select",
        options: [
          { value: "", label: "Select" },
          { value: "Ryanair", label: "Ryanair" },
          { value: "Wizz Air", label: "Wizz Air" },
          { value: "Austrian", label: "Austrian" },
          { value: "Other", label: "Other" },
        ],
      },
      {
        key: "flightNumber",
        label: "Flight number",
        type: "text",
        placeholder: "e.g. FR1234",
      },
      {
        key: "waitAndGreet",
        label: "Wait & greet",
        type: "select",
        options: [
          { value: "no", label: "No" },
          { value: "yes", label: "Yes — name sign at arrivals" },
        ],
      },
    ],
  },
];

export function serviceById(id: string | null | undefined) {
  return BOOKING_SERVICES.find((s) => s.id === id) || BOOKING_SERVICES[0];
}

export function formatServiceExtras(
  service: BookingServiceDef,
  extras: Record<string, string>
) {
  const lines = service.extras
    .map((f) => {
      const raw = extras[f.key];
      if (!raw) return null;
      const label =
        f.options?.find((o) => o.value === raw)?.label || raw;
      if (!label || raw === "") return null;
      return `${f.label}: ${label}`;
    })
    .filter(Boolean);
  return lines.length ? `${service.extrasTitle}\n${lines.join("\n")}` : "";
}
