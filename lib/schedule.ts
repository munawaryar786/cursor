export const SCHEDULE_LEAD_MINUTES = 45;

function bratislavaNow() {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: "Europe/Bratislava",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    })
      .formatToParts(new Date())
      .map((x) => [x.type, x.value])
  );
  const hour = p.hour === "24" ? 0 : Number(p.hour);
  return {
    date: `${p.year}-${p.month}-${p.day}`,
    minutes: hour * 60 + Number(p.minute),
  };
}

export function bratislavaNowStamp(): { date: string; time: string } {
  const now = bratislavaNow();
  const h = Math.floor(now.minutes / 60);
  const m = now.minutes % 60;
  return {
    date: now.date,
    time: `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`,
  };
}

/** Minutes from now until pickup, in Europe/Bratislava. */
export function minutesUntilPickup(dateStr: string, timeStr: string): number {
  const now = bratislavaNow();
  const [th, tm] = (timeStr || "00:00").split(":").map(Number);
  const pickupMin = (th || 0) * 60 + (tm || 0);
  const d0 = Date.parse(`${now.date}T00:00:00Z`);
  const d1 = Date.parse(`${dateStr}T00:00:00Z`);
  const dayDiff = Math.round((d1 - d0) / 86400000);
  return dayDiff * 24 * 60 + pickupMin - now.minutes;
}

/** Fallback when the client does not send tripMode. */
export function isScheduledBooking(dateStr: string, timeStr: string): boolean {
  return minutesUntilPickup(dateStr, timeStr) >= SCHEDULE_LEAD_MINUTES;
}
