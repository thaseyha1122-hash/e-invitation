export const BAKONG_PAYMENT_ENABLED =
  String(import.meta.env.VITE_BAKONG_PAYMENT_ENABLED || "false").toLowerCase() === "true";

export const MANUAL_PAYMENT_TELEGRAM_URL =
  import.meta.env.VITE_PAYMENT_TELEGRAM_URL || "https://t.me/+85570413242";
