const ACCESS_KEY = "drivo-customer-access-token";
const REFRESH_KEY = "drivo-customer-refresh-token";
const USER_KEY = "drivo-customer-user";

export type CustomerSessionUser = {
  id: string;
  phone: string;
  phoneCode: string;
  email: string | null;
  fullName: string | null;
  phoneVerified: boolean;
  emailVerified: boolean;
};

export function saveCustomerSession(data: {
  accessToken: string;
  refreshToken: string;
  user: CustomerSessionUser;
}) {
  localStorage.setItem(ACCESS_KEY, data.accessToken);
  localStorage.setItem(REFRESH_KEY, data.refreshToken);
  localStorage.setItem(USER_KEY, JSON.stringify(data.user));
}

export function getCustomerAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(ACCESS_KEY);
}

export function getStoredCustomer(): CustomerSessionUser | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as CustomerSessionUser;
  } catch {
    return null;
  }
}

export function clearCustomerSession() {
  localStorage.removeItem(ACCESS_KEY);
  localStorage.removeItem(REFRESH_KEY);
  localStorage.removeItem(USER_KEY);
}

export function customerAuthHeaders(): HeadersInit {
  const token = getCustomerAccessToken();
  return token
    ? { "Content-Type": "application/json", Authorization: `Bearer ${token}` }
    : { "Content-Type": "application/json" };
}
