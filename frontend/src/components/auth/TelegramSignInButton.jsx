import { useEffect, useRef } from "react";

const TELEGRAM_CALLBACK_NAME = "__evoraTelegramAuthCallback";

// Keep callback permanently attached at module scope so React StrictMode
// remounts or route re-renders never delete it while the user confirms in Telegram.
const activeHandlers = {
  onAuth: null,
  onError: null,
};

if (typeof window !== "undefined") {
  window[TELEGRAM_CALLBACK_NAME] = (telegramUser) => {
    if (telegramUser?.id && telegramUser?.hash) {
      activeHandlers.onAuth?.(telegramUser);
    } else {
      activeHandlers.onError?.("Telegram login did not return valid authorization data.");
    }
  };
}

export function TelegramIcon({ className = "h-[18px] w-[18px]" }) {
  return (
    <svg viewBox="0 0 24 24" className={`${className} shrink-0`} fill="currentColor" aria-hidden="true">
      <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
    </svg>
  );
}

function TelegramSignInButton({
  onAuth,
  onError,
  label = "Continue with Telegram",
  disabled = false,
}) {
  const botUsername = String(import.meta.env.VITE_TELEGRAM_BOT_USERNAME || "")
    .trim()
    .replace(/^@/, "");
  const containerRef = useRef(null);
  const onAuthRef = useRef(onAuth);
  const onErrorRef = useRef(onError);

  useEffect(() => {
    onAuthRef.current = onAuth;
    activeHandlers.onAuth = (user) => onAuthRef.current?.(user);
  }, [onAuth]);

  useEffect(() => {
    onErrorRef.current = onError;
    activeHandlers.onError = (msg) => onErrorRef.current?.(msg);
  }, [onError]);

  useEffect(() => {
    if (!botUsername || !containerRef.current) return undefined;

    // Ensure callback stays attached even if hot-reloaded
    window[TELEGRAM_CALLBACK_NAME] = (telegramUser) => {
      if (telegramUser?.id && telegramUser?.hash) {
        activeHandlers.onAuth?.(telegramUser);
      } else {
        activeHandlers.onError?.("Telegram login did not return valid authorization data.");
      }
    };

    const container = containerRef.current;
    container.innerHTML = "";

    const script = document.createElement("script");
    script.src = "https://telegram.org/js/telegram-widget.js?22";
    script.async = true;
    script.setAttribute("data-telegram-login", botUsername);
    script.setAttribute("data-size", "large");
    script.setAttribute("data-radius", "8");
    script.setAttribute("data-request-access", "write");
    script.setAttribute("data-onauth", `${TELEGRAM_CALLBACK_NAME}(user)`);
    script.onerror = () => {
      activeHandlers.onError?.(
        "Unable to load Telegram Login widget. Please check your network or bot username."
      );
    };

    container.appendChild(script);

    return () => {
      container.innerHTML = "";
    };
  }, [botUsername]);

  if (botUsername) {
    return (
      <div
        className={`group relative h-11 w-full overflow-hidden rounded-lg ${
          disabled ? "pointer-events-none opacity-60" : ""
        }`}
      >
        {/* Clean full-width visual button matching Google & form CTA */}
        <div className="pointer-events-none flex h-11 w-full items-center justify-center gap-2.5 rounded-lg bg-[#2AABEE] px-4 text-sm font-semibold text-white transition group-hover:bg-[#1E96D6]">
          <TelegramIcon />
          <span>{label}</span>
        </div>
        {/* Transparent real Telegram widget overlay so every pixel triggers native auth */}
        <div
          ref={containerRef}
          className="absolute inset-0 z-10 flex origin-center scale-x-[2.2] scale-y-[1.15] cursor-pointer items-center justify-center opacity-[0.005]"
        />
      </div>
    );
  }

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() =>
        onError?.(
          "Telegram Login is not configured yet. Add VITE_TELEGRAM_BOT_USERNAME in frontend/.env and TELEGRAM_BOT_TOKEN in backend/.env."
        )
      }
      className="inline-flex h-11 w-full items-center justify-center gap-2.5 rounded-lg bg-[#2AABEE] px-4 text-sm font-semibold text-white transition hover:bg-[#1E96D6] active:scale-[0.99] disabled:opacity-60"
    >
      <TelegramIcon />
      <span>{label}</span>
    </button>
  );
}

export default TelegramSignInButton;
