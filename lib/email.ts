import { maskPhone, maskEmail } from "./utils";
import { Resend } from 'resend';
import {
  buildPassengerInvoiceHtml,
  invoiceEmailSubject,
  invoiceNumber,
  type InvoiceTripData,
} from "./invoice";

// Initialize Resend client
const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

interface BookingEmailData {
  bookingRef: string;
  serviceType: string;
  pickupAddress: string;
  dropoffAddress: string;
  scheduledDate: string;
  scheduledTime: string;
  passengerCount: number;
  customerName: string;
  customerPhone: string;
  customerEmail?: string | null;
  languagePref?: string;
  paymentMethod: string;
  wheelchairNeeded: boolean;
  luggageType: string;
  specialNotes?: string | null;
  sourceDomain?: string | null;
  estimatedPrice?: number;
  distanceKm?: number;
  driverName?: string;
  driverPhone?: string;
  flightNumber?: string | null;
  airline?: string | null;
  waitAndGreet?: boolean;
  customerHeadline?: string;
  customerIntro?: string;
  tripUrl?: string;
}

/**
 * Build HTML email template for booking confirmation
 */
function buildCustomerConfirmationEmail(data: BookingEmailData): string {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Booking Confirmation - Drivo</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f5f5f5;">
  <table width="100%" cellpadding="0" cellspacing="0" style="max-width: 600px; margin: 0 auto; padding: 20px;">
    <!-- Header -->
    <tr>
      <td style="background: linear-gradient(135deg, #1a365d 0%, #2c5282 100%); padding: 30px; text-align: center; border-radius: 12px 12px 0 0;">
        <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: bold;">
          🚕 Drivo
        </h1>
        <p style="color: #48bb78; margin: 10px 0 0 0; font-size: 16px; font-weight: 600;">
          ${data.customerHeadline || "Booking Confirmed!"}
        </p>
      </td>
    </tr>

    <!-- Booking Reference -->
    <tr>
      <td style="background: #ffffff; padding: 30px; text-align: center;">
        <p style="color: #718096; margin: 0 0 10px 0; font-size: 14px;">Your Booking Reference</p>
        <h2 style="color: #48bb78; margin: 0; font-size: 32px; font-weight: bold; letter-spacing: 2px;">
          ${data.bookingRef}
        </h2>
        ${data.customerIntro ? `<p style="color: #4a5568; margin: 16px 0 0; font-size: 14px; line-height: 1.5;">${data.customerIntro}</p>` : ""}
        ${data.tripUrl ? `
        <p style="margin: 20px 0 0;">
          <a href="${data.tripUrl}" style="background: #48bb78; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: 600; display: inline-block;">
            View on the Drivo website
          </a>
        </p>
        <p style="color: #718096; margin: 10px 0 0; font-size: 12px;">Open this link and enter your booking phone number to see fare and driver updates live.</p>
        ` : ""}
      </td>
    </tr>

    <!-- Trip Details -->
    <tr>
      <td style="background: #ffffff; padding: 0 30px 30px 30px;">
        <h3 style="color: #1a365d; margin: 0 0 20px 0; font-size: 18px;">Trip Details</h3>
        
        <table width="100%" cellpadding="0" cellspacing="0" style="background: #f7fafc; border-radius: 8px; padding: 20px;">
          <tr>
            <td style="padding: 8px 0;">
              <strong style="color: #4a5568; font-size: 14px;">📍 Pickup:</strong>
              <p style="color: #2d3748; margin: 5px 0 0 0; font-size: 16px;">${data.pickupAddress}</p>
            </td>
          </tr>
          <tr>
            <td style="padding: 8px 0; border-top: 1px solid #e2e8f0;">
              <strong style="color: #4a5568; font-size: 14px;">📍 Drop-off:</strong>
              <p style="color: #2d3748; margin: 5px 0 0 0; font-size: 16px;">${data.dropoffAddress}</p>
            </td>
          </tr>
          <tr>
            <td style="padding: 8px 0; border-top: 1px solid #e2e8f0;">
              <strong style="color: #4a5568; font-size: 14px;">📅 Date & Time:</strong>
              <p style="color: #2d3748; margin: 5px 0 0 0; font-size: 16px;">${data.scheduledDate} at ${data.scheduledTime}</p>
            </td>
          </tr>
          <tr>
            <td style="padding: 8px 0; border-top: 1px solid #e2e8f0;">
              <strong style="color: #4a5568; font-size: 14px;">👥 Passengers:</strong>
              <p style="color: #2d3748; margin: 5px 0 0 0; font-size: 16px;">${data.passengerCount}</p>
            </td>
          </tr>
          <tr>
            <td style="padding: 8px 0; border-top: 1px solid #e2e8f0;">
              <strong style="color: #4a5568; font-size: 14px;">🧳 Luggage:</strong>
              <p style="color: #2d3748; margin: 5px 0 0 0; font-size: 16px;">${data.luggageType}</p>
            </td>
          </tr>
          ${data.languagePref ? `
          <tr>
            <td style="padding: 8px 0; border-top: 1px solid #e2e8f0;">
              <strong style="color: #4a5568; font-size: 14px;">🌐 Language:</strong>
              <p style="color: #2d3748; margin: 5px 0 0 0; font-size: 16px; text-transform: capitalize;">${data.languagePref}</p>
            </td>
          </tr>
          ` : ''}
          ${data.flightNumber ? `
          <tr>
            <td style="padding: 8px 0; border-top: 1px solid #e2e8f0;">
              <strong style="color: #4a5568; font-size: 14px;">✈️ Flight Number:</strong>
              <p style="color: #2d3748; margin: 5px 0 0 0; font-size: 16px;">${data.flightNumber}${data.airline ? ` (${data.airline})` : ''}</p>
            </td>
          </tr>
          ` : ''}
          ${data.waitAndGreet ? `
          <tr>
            <td style="padding: 8px 0; border-top: 1px solid #e2e8f0;">
              <strong style="color: #4a5568; font-size: 14px;">🤝 Wait & Greet:</strong>
              <p style="color: #2d3748; margin: 5px 0 0 0; font-size: 16px;">Yes - Driver will meet you at arrivals with name sign</p>
            </td>
          </tr>
          ` : ''}
          ${data.distanceKm ? `
          <tr>
            <td style="padding: 8px 0; border-top: 1px solid #e2e8f0;">
              <strong style="color: #4a5568; font-size: 14px;">📏 Distance:</strong>
              <p style="color: #2d3748; margin: 5px 0 0 0; font-size: 16px;">${data.distanceKm} km</p>
            </td>
          </tr>
          ` : ''}
        </table>
      </td>
    </tr>

    ${data.estimatedPrice ? `
    <!-- Price -->
    <tr>
      <td style="background: #ffffff; padding: 0 30px 30px 30px;">
        <table width="100%" cellpadding="0" cellspacing="0" style="background: #c6f6d5; border-radius: 8px; padding: 20px; border: 2px solid #48bb78;">
          <tr>
            <td style="text-align: center;">
              <p style="color: #22543d; margin: 0 0 5px 0; font-size: 14px;">Estimated Price</p>
              <h3 style="color: #22543d; margin: 0; font-size: 28px; font-weight: bold;">€${data.estimatedPrice.toFixed(2)}</h3>
              <p style="color: #2f855a; margin: 10px 0 0 0; font-size: 12px;">Payment method: ${data.paymentMethod}</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
    ` : ''}

    ${data.wheelchairNeeded ? `
    <!-- Accessibility -->
    <tr>
      <td style="background: #ffffff; padding: 0 30px 30px 30px;">
        <table width="100%" cellpadding="0" cellspacing="0" style="background: #e9d8fd; border-radius: 8px; padding: 20px;">
          <tr>
            <td>
              <strong style="color: #553c9a; font-size: 14px;">♿ Wheelchair Assistance</strong>
              <p style="color: #553c9a; margin: 5px 0 0 0; font-size: 13px;">
                Our trained driver will provide boarding assistance. WAV vehicles coming April 2025.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
    ` : ''}

    ${data.driverName ? `
    <!-- Driver Info -->
    <tr>
      <td style="background: #ffffff; padding: 0 30px 30px 30px;">
        <h3 style="color: #1a365d; margin: 0 0 20px 0; font-size: 18px;">Your Driver</h3>
        <table width="100%" cellpadding="0" cellspacing="0" style="background: #fef5e7; border-radius: 8px; padding: 20px;">
          <tr>
            <td>
              <strong style="color: #744210; font-size: 16px;">👤 ${data.driverName}</strong>
              ${data.driverPhone ? `<p style="color: #975a16; margin: 5px 0 0 0; font-size: 14px;">📞 ${data.driverPhone}</p>` : ''}
            </td>
          </tr>
        </table>
      </td>
    </tr>
    ` : ''}

    <!-- Important Info -->
    <tr>
      <td style="background: #ffffff; padding: 0 30px 30px 30px;">
        <h3 style="color: #1a365d; margin: 0 0 20px 0; font-size: 18px;">Important Information</h3>
        <ul style="color: #4a5568; font-size: 14px; line-height: 1.6; margin: 0; padding-left: 20px;">
          ${data.paymentMethod === 'CASH' ? `
          <li style="margin-bottom: 10px;"><strong style="color: #e53e3e;">⚠️ Cash Payment:</strong> Please pay the driver BEFORE the journey starts.</li>
          ` : ''}
          <li style="margin-bottom: 10px;">We'll send you a WhatsApp message with driver details closer to your booking time.</li>
          <li style="margin-bottom: 10px;">Please be ready 5 minutes before your scheduled pickup time.</li>
          <li style="margin-bottom: 10px;">Need to cancel or modify? Contact us on WhatsApp.</li>
        </ul>
      </td>
    </tr>

    <!-- Footer -->
    <tr>
      <td style="background: #1a365d; padding: 30px; text-align: center; border-radius: 0 0 12px 12px;">
        <p style="color: #ffffff; margin: 0 0 10px 0; font-size: 16px; font-weight: 600;">
          Need Help?
        </p>
        <p style="margin: 0 0 15px 0;">
          <a href="https://wa.me/421908467335" style="color: #48bb78; text-decoration: none; font-size: 16px; font-weight: 600;">
            💬 WhatsApp Us
          </a>
        </p>
        <p style="color: #a0aec0; margin: 0; font-size: 12px;">
          Drivo s.r.o. | Bratislava, Slovakia<br/>
          Move freely. Move with dignity.
        </p>
      </td>
    </tr>
  </table>
</body>
</html>
  `;
}

/**
 * Build HTML email template for admin notification
 */
function buildAdminNotificationEmail(data: BookingEmailData): string {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>New Booking - Drivo</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f5f5f5;">
  <table width="100%" cellpadding="0" cellspacing="0" style="max-width: 600px; margin: 0 auto; padding: 20px;">
    <!-- Header -->
    <tr>
      <td style="background: #1a365d; padding: 20px; text-align: center; border-radius: 12px 12px 0 0;">
        <h1 style="color: #ffffff; margin: 0; font-size: 24px;">
          📧 New Booking Notification
        </h1>
      </td>
    </tr>

    <!-- Booking Info -->
    <tr>
      <td style="background: #ffffff; padding: 30px;">
        <table width="100%" cellpadding="0" cellspacing="0">
          <tr>
            <td style="padding: 5px 0;">
              <strong style="color: #4a5568; font-size: 14px;">Reference:</strong>
              <span style="color: #2d3748; font-size: 14px; margin-left: 10px; font-weight: 600;">${data.bookingRef}</span>
            </td>
          </tr>
          <tr>
            <td style="padding: 5px 0;">
              <strong style="color: #4a5568; font-size: 14px;">Service:</strong>
              <span style="color: #2d3748; font-size: 14px; margin-left: 10px;">${data.serviceType}</span>
            </td>
          </tr>
          <tr>
            <td style="padding: 5px 0;">
              <strong style="color: #4a5568; font-size: 14px;">Date:</strong>
              <span style="color: #2d3748; font-size: 14px; margin-left: 10px;">${data.scheduledDate} ${data.scheduledTime}</span>
            </td>
          </tr>
          <tr>
            <td style="padding: 5px 0; border-top: 1px solid #e2e8f0; padding-top: 10px; margin-top: 10px;">
              <strong style="color: #4a5568; font-size: 14px;">Pickup:</strong>
              <p style="color: #2d3748; margin: 5px 0 0 0; font-size: 14px;">${data.pickupAddress}</p>
            </td>
          </tr>
          <tr>
            <td style="padding: 5px 0;">
              <strong style="color: #4a5568; font-size: 14px;">Drop-off:</strong>
              <p style="color: #2d3748; margin: 5px 0 0 0; font-size: 14px;">${data.dropoffAddress}</p>
            </td>
          </tr>
          ${data.distanceKm ? `
          <tr>
            <td style="padding: 5px 0;">
              <strong style="color: #4a5568; font-size: 14px;">Distance:</strong>
              <span style="color: #2d3748; font-size: 14px; margin-left: 10px;">${data.distanceKm} km</span>
            </td>
          </tr>
          ` : ""}
          ${data.estimatedPrice ? `
          <tr>
            <td style="padding: 5px 0;">
              <strong style="color: #4a5568; font-size: 14px;">Est. fare:</strong>
              <span style="color: #2d3748; font-size: 14px; margin-left: 10px;">€${data.estimatedPrice.toFixed(2)}</span>
            </td>
          </tr>
          ` : ""}
          <tr>
            <td style="padding: 5px 0; border-top: 1px solid #e2e8f0; padding-top: 10px; margin-top: 10px;">
              <strong style="color: #4a5568; font-size: 14px;">Customer:</strong>
              <span style="color: #2d3748; font-size: 14px; margin-left: 10px;">${data.customerName}</span>
            </td>
          </tr>
          <tr>
            <td style="padding: 5px 0;">
              <strong style="color: #4a5568; font-size: 14px;">Phone:</strong>
              <span style="color: #2d3748; font-size: 14px; margin-left: 10px;">${data.customerPhone}</span>
            </td>
          </tr>
          <tr>
            <td style="padding: 5px 0;">
              <strong style="color: #4a5568; font-size: 14px;">Payment:</strong>
              <span style="color: #2d3748; font-size: 14px; margin-left: 10px;">${data.paymentMethod}</span>
            </td>
          </tr>
          ${data.languagePref ? `
          <tr>
            <td style="padding: 5px 0;">
              <strong style="color: #4a5568; font-size: 14px;">Language:</strong>
              <span style="color: #2d3748; font-size: 14px; margin-left: 10px; text-transform: capitalize;">${data.languagePref}</span>
            </td>
          </tr>
          ` : ''}
          ${data.luggageType && data.luggageType !== 'NONE' ? `
          <tr>
            <td style="padding: 5px 0;">
              <strong style="color: #4a5568; font-size: 14px;">Luggage:</strong>
              <span style="color: #2d3748; font-size: 14px; margin-left: 10px;">${data.luggageType}</span>
            </td>
          </tr>
          ` : ''}
          ${data.flightNumber ? `
          <tr>
            <td style="padding: 5px 0;">
              <strong style="color: #4a5568; font-size: 14px;">Flight:</strong>
              <span style="color: #2d3748; font-size: 14px; margin-left: 10px;">${data.flightNumber}${data.airline ? ` (${data.airline})` : ''}</span>
            </td>
          </tr>
          ` : ''}
          ${data.wheelchairNeeded ? `
          <tr>
            <td style="padding: 5px 0;">
              <strong style="color: #e53e3e; font-size: 14px;">♿ Wheelchair:</strong>
              <span style="color: #e53e3e; font-size: 14px; margin-left: 10px; font-weight: 600;">YES</span>
            </td>
          </tr>
          ` : ''}
        </table>
      </td>
    </tr>

    <!-- Action Button -->
    <tr>
      <td style="background: #ffffff; padding: 0 30px 30px 30px; text-align: center;">
        <a href="${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/admin/bookings" 
           style="background: #48bb78; color: #ffffff; padding: 12px 30px; text-decoration: none; border-radius: 8px; font-weight: 600; display: inline-block;">
          View in Admin Panel
        </a>
      </td>
    </tr>
  </table>
</body>
</html>
  `;
}

/**
 * Send booking notification to admin/dispatcher
 */
export async function notifyAdminNewBooking(data: BookingEmailData) {
  const adminEmail = process.env.ADMIN_EMAIL || "admin@drivo.sk";

  // Log to console (always)
  console.log("=========================================");
  console.log("📧 NEW BOOKING NOTIFICATION");
  console.log(`To: ${adminEmail}`);
  console.log(`Ref: ${data.bookingRef}`);
  console.log(`Service: ${data.serviceType}`);
  console.log(`From: ${data.pickupAddress}`);
  console.log(`To: ${data.dropoffAddress}`);
  console.log(`Date: ${data.scheduledDate} ${data.scheduledTime}`);
  console.log(`Passengers: ${data.passengerCount}`);
  console.log(`Luggage: ${data.luggageType}`);
  console.log(`Language: ${data.languagePref || 'sk'}`);
  console.log(`Wheelchair: ${data.wheelchairNeeded ? "YES" : "No"}`);
  if (data.flightNumber) console.log(`Flight: ${data.flightNumber}${data.airline ? ` (${data.airline})` : ''}`);
  if (data.waitAndGreet) console.log(`Wait & Greet: YES`);
  console.log(`Customer: ${data.customerName}`);
  console.log(`Phone: ${maskPhone(data.customerPhone)}`);
  console.log(`Email: ${data.customerEmail ? maskEmail(data.customerEmail) : "N/A"}`);
  console.log(`Payment: ${data.paymentMethod}`);
  console.log(`Notes: ${data.specialNotes || "None"}`);
  console.log(`Source: ${data.sourceDomain || "direct"}`);
  console.log("=========================================");

  // Send real email if Resend is configured
  if (resend) {
    try {
      await resend.emails.send({
        from: "Drivo <noreply@drivo.sk>",
        to: [adminEmail],
        subject: `🆕 New Booking ${data.bookingRef} — ${data.serviceType}`,
        html: buildAdminNotificationEmail(data),
      });
      console.log(`✅ Admin notification email sent to ${adminEmail}`);
    } catch (error: any) {
      console.error("❌ Failed to send admin notification email:", error.message);
    }
  }

  return { success: true, method: resend ? "email" : "console" };
}

/**
 * Send booking confirmation to customer
 */
export async function sendCustomerConfirmation(data: BookingEmailData) {
  if (!data.customerEmail) {
    console.log("⚠️ No customer email provided, skipping confirmation");
    return { success: true, method: "none" };
  }

  const payload = {
    ...data,
    tripUrl: data.tripUrl || `${(process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000").replace(/\/$/, "")}/trip/${encodeURIComponent(data.bookingRef)}`,
  };

  console.log("=========================================");
  console.log("📧 CUSTOMER CONFIRMATION");
  console.log(`To: ${maskEmail(data.customerEmail)}`);
  console.log(`Booking: ${data.bookingRef} CONFIRMED`);
  console.log("=========================================");

  // Send real email if Resend is configured
  if (resend) {
    try {
      await resend.emails.send({
        from: "Drivo <noreply@drivo.sk>",
        to: [data.customerEmail],
        subject: `✅ Booking Confirmed - ${data.bookingRef} | Drivo`,
        html: buildCustomerConfirmationEmail(payload),
      });
      console.log(`✅ Confirmation email sent to ${data.customerEmail}`);
    } catch (error: any) {
      console.error("❌ Failed to send confirmation email:", error.message);
      return { success: false, method: "error", error: error.message };
    }
  }

  return { success: true, method: resend ? "email" : "console" };
}

/**
 * Send payment receipt to customer
 */
export async function sendPaymentReceipt(data: BookingEmailData & { amount: number; paymentId: string }) {
  if (!data.customerEmail) {
    return { success: true, method: "none" };
  }

  console.log(`📧 Payment receipt for ${data.customerEmail} - €${data.amount}`);

  if (resend) {
    try {
      await resend.emails.send({
        from: "Drivo <noreply@drivo.sk>",
        to: [data.customerEmail],
        subject: `💳 Payment Receipt - ${data.bookingRef} | Drivo`,
        html: `
<!DOCTYPE html>
<html>
<body style="margin: 0; padding: 0; font-family: sans-serif; background: #f5f5f5;">
  <table width="100%" cellpadding="0" cellspacing="0" style="max-width: 600px; margin: 0 auto; padding: 20px;">
    <tr>
      <td style="background: #48bb78; padding: 30px; text-align: center; border-radius: 12px 12px 0 0;">
        <h1 style="color: #ffffff; margin: 0;">Payment Received</h1>
      </td>
    </tr>
    <tr>
      <td style="background: #ffffff; padding: 30px;">
        <p style="font-size: 16px; color: #2d3748;">Thank you for your payment!</p>
        <table width="100%" cellpadding="0" cellspacing="0" style="background: #f7fafc; padding: 20px; border-radius: 8px;">
          <tr><td><strong>Booking Reference:</strong></td><td>${data.bookingRef}</td></tr>
          <tr><td><strong>Amount Paid:</strong></td><td style="font-size: 20px; font-weight: bold; color: #48bb78;">€${data.amount.toFixed(2)}</td></tr>
          <tr><td><strong>Payment ID:</strong></td><td>${data.paymentId}</td></tr>
          <tr><td><strong>Date:</strong></td><td>${new Date().toLocaleDateString()}</td></tr>
        </table>
      </td>
    </tr>
    <tr>
      <td style="background: #1a365d; padding: 20px; text-align: center; border-radius: 0 0 12px 12px;">
        <p style="color: #ffffff; margin: 0;">Drivo s.r.o. | Bratislava</p>
      </td>
    </tr>
  </table>
</body>
</html>
        `,
      });
      console.log(`✅ Payment receipt sent to ${data.customerEmail}`);
    } catch (error: any) {
      console.error("❌ Failed to send payment receipt:", error.message);
    }
  }

  return { success: true, method: resend ? "email" : "console" };
}

const FROM_ADDRESS = process.env.EMAIL_FROM || "Drivo <noreply@drivo.sk>";

/**
 * Tax-style invoice with full trip details — sent to the passenger's email (Gmail etc.).
 */
export async function sendPassengerInvoice(data: InvoiceTripData) {
  if (!data.customerEmail) {
    console.log("⚠️ No customer email, skipping invoice");
    return { success: true, method: "none" as const };
  }

  const inv = invoiceNumber(data.bookingRef, data.kind);
  const html = buildPassengerInvoiceHtml(data);
  const subject = invoiceEmailSubject(data);

  console.log("=========================================");
  console.log("📧 PASSENGER INVOICE");
  console.log(`To: ${maskEmail(data.customerEmail)}`);
  console.log(`Invoice: ${inv}`);
  console.log(`Booking: ${data.bookingRef} (${data.kind})`);
  console.log(`Pickup: ${data.pickupAddress}`);
  console.log(`Drop-off: ${data.dropoffAddress}`);
  console.log(`When: ${data.scheduledDate} ${data.scheduledTime}`);
  console.log(`Fare: ${data.estimatedPrice != null ? `€${data.estimatedPrice.toFixed(2)}` : "n/a"}`);
  console.log("=========================================");

  if (resend) {
    try {
      await resend.emails.send({
        from: FROM_ADDRESS,
        to: [data.customerEmail],
        subject,
        html,
      });
      console.log(`✅ Invoice ${inv} sent to ${maskEmail(data.customerEmail)}`);
    } catch (error: any) {
      console.error("❌ Failed to send passenger invoice:", error.message);
      return { success: false, method: "error" as const, error: error.message };
    }
  }

  return { success: true, method: resend ? "email" as const : "console" as const };
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function brandedAuthEmail(options: {
  title: string;
  preheader: string;
  heading: string;
  body: string;
  buttonLabel: string;
  buttonUrl: string;
  notice: string;
}): string {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(options.title)}</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f5f5f5;">
  <table width="100%" cellpadding="0" cellspacing="0" style="max-width: 600px; margin: 0 auto; padding: 20px;">
    <tr>
      <td style="background: linear-gradient(135deg, #1a365d 0%, #2c5282 100%); padding: 30px; text-align: center; border-radius: 12px 12px 0 0;">
        <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: bold;">🚕 Drivo</h1>
        <p style="color: #48bb78; margin: 10px 0 0 0; font-size: 16px; font-weight: 600;">${escapeHtml(options.preheader)}</p>
      </td>
    </tr>
    <tr>
      <td style="background: #ffffff; padding: 30px;">
        <h2 style="color: #1a365d; margin: 0 0 16px 0; font-size: 20px;">${escapeHtml(options.heading)}</h2>
        <p style="color: #4a5568; font-size: 15px; line-height: 1.6; margin: 0 0 24px 0;">${escapeHtml(options.body)}</p>
        <p style="text-align: center; margin: 0 0 24px 0;">
          <a href="${escapeHtml(options.buttonUrl)}"
             style="background: #48bb78; color: #ffffff; padding: 14px 32px; text-decoration: none; border-radius: 8px; font-weight: 600; display: inline-block;">
            ${escapeHtml(options.buttonLabel)}
          </a>
        </p>
        <p style="color: #718096; font-size: 13px; line-height: 1.6; margin: 0;">${escapeHtml(options.notice)}</p>
      </td>
    </tr>
    <tr>
      <td style="background: #1a365d; padding: 24px; text-align: center; border-radius: 0 0 12px 12px;">
        <p style="color: #a0aec0; margin: 0; font-size: 12px;">
          Drivo s.r.o. | Bratislava, Slovakia<br/>
          Move freely. Move with dignity.
        </p>
      </td>
    </tr>
  </table>
</body>
</html>
  `;
}

/**
 * Password reset email — branded, no SMS.
 */
export async function sendPasswordResetEmail(email: string, resetUrl: string) {
  const html = brandedAuthEmail({
    title: "Reset your Drivo password",
    preheader: "Password reset",
    heading: "Reset your password",
    body: "We received a request to reset the password for your Drivo account. This link expires in 20 minutes. If you did not request a reset, you can ignore this email — your password will stay the same.",
    buttonLabel: "Reset password",
    buttonUrl: resetUrl,
    notice: "For your security, this link can be used only once.",
  });

  console.log("📧 Password reset email queued for", maskEmail(email));

  if (resend) {
    try {
      await resend.emails.send({
        from: "Drivo <noreply@drivo.sk>",
        to: [email],
        subject: "Reset your Drivo password",
        html,
      });
      return { success: true, method: "email" as const };
    } catch (error: any) {
      console.error("❌ Failed to send password reset email:", error.message);
      return { success: false, method: "error" as const, error: error.message };
    }
  }

  console.log("🔗 Password reset URL:", resetUrl);
  return { success: true, method: "console" as const };
}

/**
 * Email verification for adding/changing account email.
 */
export async function sendEmailVerificationEmail(email: string, verifyUrl: string) {
  const html = brandedAuthEmail({
    title: "Verify your Drivo email",
    preheader: "Confirm your email",
    heading: "Verify your email address",
    body: "Confirm this email for your Drivo account. The link expires in 24 hours. If you did not request this change, ignore this message.",
    buttonLabel: "Verify email",
    buttonUrl: verifyUrl,
    notice: "This does not change your phone number or password.",
  });

  console.log("📧 Email verification queued for", maskEmail(email));

  if (resend) {
    try {
      await resend.emails.send({
        from: "Drivo <noreply@drivo.sk>",
        to: [email],
        subject: "Verify your email | Drivo",
        html,
      });
      return { success: true, method: "email" as const };
    } catch (error: any) {
      console.error("❌ Failed to send verification email:", error.message);
      return { success: false, method: "error" as const, error: error.message };
    }
  }

  console.log("🔗 Email verify URL:", verifyUrl);
  return { success: true, method: "console" as const };
}

export async function sendDriverJobEmail(opts: {
  to: string;
  driverName: string;
  bookingRef: string;
  pickupAddress: string;
  scheduledDate: string;
  scheduledTime: string;
  fareTotal: number;
  platformFee: number;
  driverPayout: number;
  secondsToAccept?: number;
}) {
  const appUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
  const html = `
<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;background:#f5f5f5;">
  <table width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;padding:20px;">
    <tr>
      <td style="background:#166534;padding:28px;text-align:center;border-radius:12px 12px 0 0;">
        <h1 style="color:#fff;margin:0;font-size:24px;">DRIVO — Nová jazda</h1>
      </td>
    </tr>
    <tr>
      <td style="background:#fff;padding:28px;">
        <p style="margin:0 0 12px;color:#111;">Ahoj ${escapeHtml(opts.driverName)},</p>
        <p style="margin:0 0 16px;color:#374151;">Máte novú ponuku jazdy <strong>${escapeHtml(opts.bookingRef)}</strong>. Prihláste sa do driver portálu a prijmete ju.</p>
        <p style="margin:0 0 8px;color:#111;"><strong>Pickup:</strong> ${escapeHtml(opts.pickupAddress)}</p>
        <p style="margin:0 0 16px;color:#111;"><strong>Čas:</strong> ${escapeHtml(opts.scheduledDate)} ${escapeHtml(opts.scheduledTime)}</p>
        <table width="100%" cellpadding="8" style="background:#f0fdf4;border-radius:8px;">
          <tr><td>Celkový keraya / Fare</td><td style="text-align:right;font-weight:700;">€${opts.fareTotal.toFixed(2)}</td></tr>
          <tr><td>Drivo (20%)</td><td style="text-align:right;">€${opts.platformFee.toFixed(2)}</td></tr>
          <tr><td><strong>Vaša odmena (80%)</strong></td><td style="text-align:right;font-weight:700;color:#166534;">€${opts.driverPayout.toFixed(2)}</td></tr>
        </table>
        ${opts.secondsToAccept ? `<p style="margin:16px 0 0;color:#b45309;font-size:13px;">Ponuka platí cca ${opts.secondsToAccept} s. Ak ju neprijmete, pôjde ďalšiemu najbližšiemu vodičovi.</p>` : ""}
        <p style="text-align:center;margin:24px 0 0;">
          <a href="${appUrl}/driver/dashboard" style="background:#166534;color:#fff;padding:12px 24px;text-decoration:none;border-radius:8px;font-weight:700;">Otvoriť dashboard</a>
        </p>
      </td>
    </tr>
  </table>
</body>
</html>`;

  console.log(`📧 Driver job email → ${maskEmail(opts.to)} ${opts.bookingRef}`);

  if (!resend) {
    return { success: true, method: "console" as const };
  }

  try {
    await resend.emails.send({
      from: "Drivo <noreply@drivo.sk>",
      to: [opts.to],
      subject: `🚕 Nová jazda ${opts.bookingRef} — €${opts.driverPayout.toFixed(2)} pre vás`,
      html,
    });
    return { success: true, method: "email" as const };
  } catch (error: any) {
    console.error("❌ Driver job email failed:", error.message);
    return { success: false, method: "error" as const, error: error.message };
  }
}

function buildSeniorDriverBriefEmail(data: BookingEmailData): string {
  const notes = (data.specialNotes || "None").replace(/\n/g, "<br/>");
  return `
<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;font-family:sans-serif;background:#f5f5f5;">
  <table width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;padding:20px;">
    <tr>
      <td style="background:#1a365d;padding:20px;border-radius:12px 12px 0 0;">
        <h1 style="color:#fff;margin:0;font-size:20px;">Senior ride — driver brief</h1>
        <p style="color:#9ae6b4;margin:8px 0 0;">Forward this to the driver. No customer phone/email.</p>
      </td>
    </tr>
    <tr>
      <td style="background:#fff;padding:24px;border-radius:0 0 12px 12px;">
        <p><strong>Ref:</strong> ${data.bookingRef}</p>
        <p><strong>When:</strong> ${data.scheduledDate} ${data.scheduledTime}</p>
        <p><strong>Pickup:</strong> ${data.pickupAddress}</p>
        <p><strong>Drop-off:</strong> ${data.dropoffAddress}</p>
        <p><strong>Passengers:</strong> ${data.passengerCount}</p>
        <p><strong>Language:</strong> ${data.languagePref || "slovak"}</p>
        <p><strong>Wheelchair / aid:</strong> ${data.wheelchairNeeded ? "YES" : "No"}</p>
        <p><strong>Luggage:</strong> ${data.luggageType}</p>
        ${data.distanceKm ? `<p><strong>Distance:</strong> ${data.distanceKm} km</p>` : ""}
        <p><strong>Assistance / notes:</strong><br/>${notes}</p>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function buildSeniorFullAdminEmail(data: BookingEmailData): string {
  return buildAdminNotificationEmail(data)
    .replace(
      "New Booking Notification",
      "Senior booking — FULL details (review in admin)"
    )
    .replace(
      "</h1>",
      `</h1><p style="color:#fef3c7;margin:10px 0 0;font-size:13px;line-height:1.4;">Distance and fare below are Google estimates if shown. Edit the booking in admin, set the final price, then send it to the passenger and the nearest driver.</p>`
    );
}

/** Two admin emails for senior: complete file + driver-only brief. */
export async function notifyAdminSeniorPair(data: BookingEmailData) {
  const adminEmail = process.env.ADMIN_EMAIL || "admin@drivo.sk";
  console.log("📧 SENIOR ADMIN PAIR", data.bookingRef, adminEmail);

  if (resend) {
    try {
      await resend.emails.send({
        from: "Drivo <noreply@drivo.sk>",
        to: [adminEmail],
        subject: `👴 Senior FULL ${data.bookingRef} — complete details`,
        html: buildSeniorFullAdminEmail(data),
      });
      await resend.emails.send({
        from: "Drivo <noreply@drivo.sk>",
        to: [adminEmail],
        subject: `👴 Driver brief ${data.bookingRef} — forward to driver`,
        html: buildSeniorDriverBriefEmail(data),
      });
      console.log("✅ Senior pair emails sent");
    } catch (error: any) {
      console.error("❌ Senior emails failed:", error.message);
    }
  } else {
    console.log("Senior full + driver-brief logged (no RESEND_API_KEY)");
    console.log("FULL", data);
    console.log("BRIEF pickup/dropoff/time/notes only");
  }

  return { success: true };
}

