export const USERNAME_REGEX = /^[a-z0-9._-]{3,30}$/;

export function normalizeUsernameInput(raw) {
  if (raw === null || raw === undefined) return "";
  return String(raw)
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/[^a-z0-9._-]/g, "")
    .slice(0, 30);
}

export function validateUsername(raw, { required = false } = {}) {
  const value = String(raw || "").trim().toLowerCase();
  if (!value) {
    return required ? "Username is required." : "";
  }
  if (/\s/.test(value)) {
    return "Username cannot contain spaces.";
  }
  if (!USERNAME_REGEX.test(value)) {
    return "Username must be 3–30 characters using lowercase letters, numbers, dots, underscores, or hyphens.";
  }
  return "";
}
