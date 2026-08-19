export const ADMIN_TOKEN_KEY = "drivo-admin-access-token";

export function getAdminToken() {
  if (typeof window === "undefined") return "";
  return (
    localStorage.getItem(ADMIN_TOKEN_KEY) ||
    localStorage.getItem("drivo-admin-token") ||
    ""
  );
}

export function adminHeaders(json = true): HeadersInit {
  const headers: Record<string, string> = {
    Authorization: `Bearer ${getAdminToken()}`,
  };
  if (json) headers["Content-Type"] = "application/json";
  return headers;
}

export async function adminFetch(url: string, init?: RequestInit) {
  return fetch(url, {
    ...init,
    headers: { ...adminHeaders(init?.body != null), ...(init?.headers || {}) },
  });
}
