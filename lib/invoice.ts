import { passengerTripUrl } from "./passenger-trip";

export type InvoiceKind = "booking" | "final" | "paid";

export interface InvoiceTripData {
  bookingRef: string;
  serviceType: string;
  pickupAddress: string;
  dropoffAddress: string;
  scheduledDate: string;
  scheduledTime: string;
  passengerCount: number;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  languagePref?: string | null;
  paymentMethod: string;
  wheelchairNeeded: boolean;
  luggageType: string;
  specialNotes?: string | null;
  estimatedPrice?: number | null;
  distanceKm?: number | null;
  flightNumber?: string | null;
  airline?: string | null;
  waitAndGreet?: boolean;
  driverName?: string | null;
  driverPhone?: string | null;
  driverPlate?: string | null;
  kind: InvoiceKind;
  tripUrl?: string;
}

type BookingLike = {
  bookingRef: string;
  serviceType: string;
  pickupAddress: string;
  dropoffAddress: string;
  scheduledDate: string;
  scheduledTime: string;
  passengerCount: number;
  customerName: string;
  customerPhone: string;
  customerPhoneCode?: string | null;
  customerEmail: string | null;
  languagePref?: string | null;
  paymentMethod: string;
  wheelchairNeeded: boolean;
  luggageType: string;
  specialNotes?: string | null;
  estimatedPrice?: number | null;
  distanceKm?: number | null;
  flightNumber?: string | null;
  airline?: string | null;
  waitAndGreet?: boolean;
  driver?: {
    fullName: string;
    phone: string;
    vehiclePlate?: string | null;
  } | null;
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function vatRatePct(): number {
  const parsed = Number(process.env.VAT_RATE ?? "23");
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 23;
}

export function invoiceNumber(bookingRef: string, kind: InvoiceKind = "booking"): string {
  return kind === "final" ? `INV-${bookingRef}-F` : `INV-${bookingRef}`;
}

export function vatBreakdown(gross?: number | null) {
  if (!gross || gross <= 0) return null;
  const ratePct = vatRatePct();
  const rate = ratePct / 100;
  const net = gross / (1 + rate);
  const vat = gross - net;
  return { gross, net, vat, ratePct };
}

export function bookingToInvoiceData(booking: BookingLike, kind: InvoiceKind): InvoiceTripData | null {
  if (!booking.customerEmail) return null;
  const phone = booking.customerPhone.startsWith("+")
    ? booking.customerPhone
    : `${booking.customerPhoneCode || ""}${booking.customerPhone}`;

  return {
    bookingRef: booking.bookingRef,
    serviceType: booking.serviceType,
    pickupAddress: booking.pickupAddress,
    dropoffAddress: booking.dropoffAddress,
    scheduledDate: booking.scheduledDate,
    scheduledTime: booking.scheduledTime,
    passengerCount: booking.passengerCount,
    customerName: booking.customerName,
    customerPhone: phone,
    customerEmail: booking.customerEmail,
    languagePref: booking.languagePref,
    paymentMethod: booking.paymentMethod,
    wheelchairNeeded: booking.wheelchairNeeded,
    luggageType: booking.luggageType,
    specialNotes: booking.specialNotes,
    estimatedPrice: booking.estimatedPrice,
    distanceKm: booking.distanceKm,
    flightNumber: booking.flightNumber,
    airline: booking.airline,
    waitAndGreet: booking.waitAndGreet,
    driverName: booking.driver?.fullName,
    driverPhone: booking.driver?.phone,
    driverPlate: booking.driver?.vehiclePlate,
    kind,
    tripUrl: passengerTripUrl(booking.bookingRef),
  };
}

function paymentLabel(method: string): string {
  if (method === "CASH") return "Cash to driver";
  if (method === "INVOICE") return "Invoice (bank / company)";
  if (method === "CARD") return "Card (Stripe)";
  return method;
}

function statusLabel(data: InvoiceTripData): { text: string; color: string; bg: string } {
  if (data.kind === "paid" || data.paymentMethod === "CARD") {
    return { text: "PAID", color: "#166534", bg: "#dcfce7" };
  }
  if (data.kind === "final" && data.paymentMethod === "CASH") {
    return { text: "PAID IN CASH", color: "#166534", bg: "#dcfce7" };
  }
  if (data.paymentMethod === "INVOICE") {
    return { text: "AMOUNT DUE", color: "#9a3412", bg: "#ffedd5" };
  }
  return { text: data.kind === "final" ? "COMPLETED" : "ISSUED", color: "#1e3a5f", bg: "#e2e8f0" };
}

function headline(kind: InvoiceKind): string {
  if (kind === "final") return "Final invoice — trip completed";
  if (kind === "paid") return "Invoice — payment received";
  return "Invoice — trip details";
}

export function buildPassengerInvoiceHtml(data: InvoiceTripData): string {
  const inv = invoiceNumber(data.bookingRef, data.kind);
  const issued = new Date().toLocaleDateString("sk-SK", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
  const vat = vatBreakdown(data.estimatedPrice);
  const pay = statusLabel(data);
  const iban = (process.env.COMPANY_IBAN || "").trim();
  const notes = data.specialNotes ? escapeHtml(data.specialNotes).replace(/\n/g, "<br/>") : "";
  const dueNote =
    data.paymentMethod === "INVOICE" && data.kind !== "paid"
      ? "Payable within 14 days of issue. Please quote the invoice number with your payment."
      : data.paymentMethod === "CASH"
        ? "Cash is paid to the driver before the journey starts."
        : "This invoice confirms the fare and trip details for your records.";

  const row = (label: string, value: string) => `
    <tr>
      <td style="padding:8px 0;border-top:1px solid #e2e8f0;color:#64748b;font-size:13px;width:38%;vertical-align:top;">${label}</td>
      <td style="padding:8px 0;border-top:1px solid #e2e8f0;color:#0f172a;font-size:14px;">${value}</td>
    </tr>`;

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(inv)} — Drivo</title>
</head>
<body style="margin:0;padding:0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;background:#f1f5f9;">
  <table width="100%" cellpadding="0" cellspacing="0" style="max-width:640px;margin:0 auto;padding:20px;">
    <tr>
      <td style="background:#0f2a4a;padding:28px 28px 22px;border-radius:12px 12px 0 0;">
        <p style="margin:0;color:#86efac;font-size:12px;letter-spacing:2px;font-weight:700;">DRIVO s.r.o.</p>
        <h1 style="margin:8px 0 0;color:#fff;font-size:24px;">${escapeHtml(headline(data.kind))}</h1>
        <p style="margin:10px 0 0;color:#cbd5e1;font-size:13px;">Invoice ${escapeHtml(inv)} · Booking ${escapeHtml(data.bookingRef)}</p>
      </td>
    </tr>
    <tr>
      <td style="background:#fff;padding:24px 28px;">
        <table width="100%" cellpadding="0" cellspacing="0">
          <tr>
            <td style="vertical-align:top;width:50%;padding-right:12px;">
              <p style="margin:0 0 6px;color:#64748b;font-size:11px;text-transform:uppercase;letter-spacing:1px;">Seller</p>
              <p style="margin:0;color:#0f172a;font-size:14px;line-height:1.5;">
                <strong>Drivo s.r.o.</strong><br/>
                Bratislava, Slovakia<br/>
                IČ DPH / VAT: SK2122572452<br/>
                info@drivo.sk<br/>
                +421 908 467 335
              </p>
            </td>
            <td style="vertical-align:top;width:50%;padding-left:12px;">
              <p style="margin:0 0 6px;color:#64748b;font-size:11px;text-transform:uppercase;letter-spacing:1px;">Bill to</p>
              <p style="margin:0;color:#0f172a;font-size:14px;line-height:1.5;">
                <strong>${escapeHtml(data.customerName)}</strong><br/>
                ${escapeHtml(data.customerEmail)}<br/>
                ${escapeHtml(data.customerPhone)}
              </p>
              <p style="margin:12px 0 0;">
                <span style="background:${pay.bg};color:${pay.color};padding:4px 10px;border-radius:999px;font-size:11px;font-weight:700;">${pay.text}</span>
              </p>
            </td>
          </tr>
        </table>
        <p style="margin:16px 0 0;color:#64748b;font-size:13px;">Issued ${escapeHtml(issued)}</p>
      </td>
    </tr>
    <tr>
      <td style="background:#fff;padding:0 28px 8px;">
        <h2 style="margin:0 0 8px;color:#0f2a4a;font-size:16px;">Trip details</h2>
        <table width="100%" cellpadding="0" cellspacing="0">
          ${row("Service", escapeHtml(data.serviceType))}
          ${row("Pickup", escapeHtml(data.pickupAddress))}
          ${row("Drop-off", escapeHtml(data.dropoffAddress))}
          ${row("Date &amp; time", `${escapeHtml(data.scheduledDate || "ASAP")} ${escapeHtml(data.scheduledTime || "")}`.trim())}
          ${row("Passengers", String(data.passengerCount))}
          ${row("Luggage", escapeHtml(data.luggageType || "NONE"))}
          ${data.languagePref ? row("Language", escapeHtml(data.languagePref)) : ""}
          ${data.wheelchairNeeded ? row("Wheelchair", "Yes — boarding assistance requested") : ""}
          ${data.flightNumber ? row("Flight", `${escapeHtml(data.flightNumber)}${data.airline ? ` (${escapeHtml(data.airline)})` : ""}`) : ""}
          ${data.waitAndGreet ? row("Wait &amp; greet", "Yes — driver meets you at arrivals with a name sign") : ""}
          ${data.distanceKm ? row("Distance", `${Number(data.distanceKm).toFixed(1)} km`) : ""}
          ${row("Payment method", escapeHtml(paymentLabel(data.paymentMethod)))}
          ${notes ? row("Notes", notes) : ""}
        </table>
      </td>
    </tr>
    ${
      data.driverName
        ? `
    <tr>
      <td style="background:#fff;padding:8px 28px 16px;">
        <table width="100%" cellpadding="0" cellspacing="0" style="background:#fff7ed;border-radius:8px;">
          <tr>
            <td style="padding:16px;">
              <p style="margin:0 0 4px;color:#9a3412;font-size:12px;font-weight:700;">Your driver</p>
              <p style="margin:0;color:#7c2d12;font-size:15px;font-weight:600;">${escapeHtml(data.driverName)}</p>
              ${data.driverPhone ? `<p style="margin:4px 0 0;color:#9a3412;font-size:13px;">${escapeHtml(data.driverPhone)}</p>` : ""}
              ${data.driverPlate ? `<p style="margin:4px 0 0;color:#9a3412;font-size:13px;">Plate: ${escapeHtml(data.driverPlate)}</p>` : ""}
            </td>
          </tr>
        </table>
      </td>
    </tr>`
        : ""
    }
    ${
      vat
        ? `
    <tr>
      <td style="background:#fff;padding:8px 28px 20px;">
        <h2 style="margin:0 0 8px;color:#0f2a4a;font-size:16px;">Fare</h2>
        <table width="100%" cellpadding="0" cellspacing="0" style="background:#f8fafc;border-radius:8px;">
          <tr>
            <td style="padding:12px 16px;color:#475569;font-size:14px;">Transfer ${escapeHtml(data.serviceType.toLowerCase())}</td>
            <td style="padding:12px 16px;text-align:right;color:#0f172a;font-size:14px;">€${vat.net.toFixed(2)}</td>
          </tr>
          <tr>
            <td style="padding:0 16px 12px;color:#475569;font-size:14px;">VAT ${vat.ratePct.toFixed(0)}%</td>
            <td style="padding:0 16px 12px;text-align:right;color:#0f172a;font-size:14px;">€${vat.vat.toFixed(2)}</td>
          </tr>
          <tr>
            <td style="padding:12px 16px;border-top:2px solid #0f2a4a;color:#0f2a4a;font-size:15px;font-weight:700;">Total (incl. VAT)</td>
            <td style="padding:12px 16px;border-top:2px solid #0f2a4a;text-align:right;color:#166534;font-size:20px;font-weight:700;">€${vat.gross.toFixed(2)}</td>
          </tr>
        </table>
      </td>
    </tr>`
        : `
    <tr>
      <td style="background:#fff;padding:8px 28px 20px;">
        <p style="margin:0;color:#64748b;font-size:14px;">Fare will appear on this invoice once dispatch confirms the price.</p>
      </td>
    </tr>`
    }
    <tr>
      <td style="background:#fff;padding:0 28px 24px;">
        <p style="margin:0 0 8px;color:#0f172a;font-size:14px;font-weight:600;">Payment terms</p>
        <p style="margin:0;color:#475569;font-size:13px;line-height:1.55;">${dueNote}</p>
        ${
          data.paymentMethod === "INVOICE" && data.kind !== "paid"
            ? `<p style="margin:10px 0 0;color:#475569;font-size:13px;line-height:1.55;">Pay to <strong>info@drivo.sk</strong>${iban ? ` · IBAN <strong>${escapeHtml(iban)}</strong>` : ""}. Reference: <strong>${escapeHtml(inv)}</strong>.</p>`
            : ""
        }
        ${
          data.tripUrl
            ? `<p style="margin:16px 0 0;"><a href="${escapeHtml(data.tripUrl)}" style="background:#16a34a;color:#fff;padding:12px 20px;text-decoration:none;border-radius:8px;font-weight:600;display:inline-block;">Open trip on Drivo</a></p>`
            : ""
        }
      </td>
    </tr>
    <tr>
      <td style="background:#0f2a4a;padding:22px 28px;text-align:center;border-radius:0 0 12px 12px;">
        <p style="margin:0 0 6px;color:#fff;font-size:13px;">Need help? info@drivo.sk · +421 908 467 335</p>
        <p style="margin:0;color:#94a3b8;font-size:11px;">Drivo s.r.o. · Bratislava · VAT SK2122572452</p>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function invoiceEmailSubject(data: InvoiceTripData): string {
  const inv = invoiceNumber(data.bookingRef, data.kind);
  if (data.kind === "final") return `${inv} — trip completed | Drivo`;
  if (data.kind === "paid") return `${inv} — paid | Drivo`;
  return `${inv} — your trip invoice | Drivo`;
}
