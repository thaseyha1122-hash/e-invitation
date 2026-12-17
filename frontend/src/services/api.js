const isLocalhost =
  typeof window !== "undefined" &&
  (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1");
const rawApiUrls = String(import.meta.env.VITE_API_URL || "")
  .split(",")
  .map((u) => u.trim())
  .filter(Boolean);
const primaryApiUrl = rawApiUrls[0] || "";
const isConfiguredLocal =
  primaryApiUrl && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i.test(primaryApiUrl);
const API_BASE_URL =
  !isLocalhost && (!primaryApiUrl || isConfiguredLocal)
    ? "/api"
    : primaryApiUrl || "http://localhost:5000/api";
const TOKEN_KEY = "evora_auth_token";

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

export async function apiRequest(path, options = {}) {
  const token = getStoredToken();
  const isFormData = options.body instanceof FormData;

  const headers = {
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  const contentType = response.headers.get("content-type") || "";
  const payload = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const message =
      (typeof payload === "object" && payload?.message) ||
      "Request failed. Please try again.";
    const error = new Error(message);
    error.status = response.status;
    error.details = typeof payload === "object" ? payload?.details : null;
    throw error;
  }

  return payload;
}

export { API_BASE_URL };
