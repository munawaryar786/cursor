/**
 * Generate unique booking reference: DRV-2025-0001
 */
export function generateBookingRef(): string {
  const year = new Date().getFullYear();
  const random = Math.floor(1000 + Math.random() * 9000);
  const timestamp = Date.now().toString().slice(-4);
  return `DRV-${year}-${timestamp}${random}`;
}

/**
 * Generate 6-digit OTP code
 */
export function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

/**
 * Mask phone number for logging (GDPR)
 * +421 912 345 678 → +421 ****** 678
 */
export function maskPhone(phone: string): string {
  if (phone.length <= 4) return "****";
  return phone.slice(0, 4) + " ****** " + phone.slice(-3);
}

/**
 * Mask email for logging (GDPR)
 * test@email.com → t***@email.com
 */
export function maskEmail(email: string): string {
  const [name, domain] = email.split("@");
  if (!domain) return "****";
  return name[0] + "***@" + domain;
}

/**
 * Check if OTP is expired (5 minutes)
 */
export function isOTPExpired(sentAt: Date | null): boolean {
  if (!sentAt) return true;
  const fiveMinutes = 5 * 60 * 1000;
  return Date.now() - sentAt.getTime() > fiveMinutes;
}

/**
 * Get source domain from request headers
 */
export function getSourceDomain(request: Request): string {
  const host = request.headers.get("host") || "unknown";
  return host.replace(":3000", "").replace(":3001", "");
}

/**
 * Normalize a phone number for lookup/storage (E.164-ish).
 */
export function normalizePhone(phone: string, phoneCode?: string): string {
  const digits = phone.replace(/[^\d+]/g, "");
  if (digits.startsWith("+")) return digits;
  const code = (phoneCode || "+421").replace(/[^\d+]/g, "");
  const prefix = code.startsWith("+") ? code : `+${code}`;
  const local = digits.replace(/^0+/, "");
  return `${prefix}${local}`;
}

/**
 * Customer password rules (min 8 characters).
 */
export function validatePassword(password: string): string | null {
  if (!password || password.length < 8) {
    return "Password must be at least 8 characters";
  }
  return null;
}

/**
 * SHA-256 hash for storing reset / email-verify tokens.
 */
export function hashToken(token: string): string {
  const crypto = require("crypto") as typeof import("crypto");
  return crypto.createHash("sha256").update(token).digest("hex");
}