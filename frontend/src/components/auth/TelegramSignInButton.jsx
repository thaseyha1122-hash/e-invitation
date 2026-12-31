import { Loader2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { API_BASE_URL } from "../../services/api";

const TELEGRAM_CALLBACK_NAME = "__evoraTelegramAuthCallback";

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
  loadingLabel = "Connecting to Telegram...",
  disabled = false,
}) {
  const botUsername = String(import.meta.env.VITE_TELEGRAM_BOT_USERNAME || "")
    .trim()
    .replace(/^@/, "");
  const [oidcConfigured, setOidcConfigured] = useState(null); // null = checking
  const [redirecting, setRedirecting] = useState(false);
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

  // Check backend to prefer official OIDC redirect when configured
  useEffect(() => {
    let active = true;
    fetch(`${API_BASE_URL}/auth/telegram/config`)
      .then((res) => res.json())
      .then((json) => {
        if (active) setOidcConfigured(Boolean(json?.data?.oidcConfigured));
      })
      .catch(() => {
        if (active) setOidcConfigured(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Load legacy widget ONLY when OIDC is not configured and bot username exists
  useEffect(() => {
    if (oidcConfigured !== false || !botUsername || !containerRef.current) return undefined;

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
  }, [oidcConfigured, botUsername]);

  const handleOidcRedirect = () => {
    if (disabled || redirecting) return;
    setRedirecting(true);
    try {
      const origin = encodeURIComponent(window.location.origin);
      window.location.assign(`${API_BASE_URL}/auth/telegram/start?return_origin=${origin}`);
    } catch {
      setRedirecting(false);
      onError?.("Unable to start Telegram login. Please try again.");
    }
  };

  // Fallback to legacy Telegram Login Widget (keeps working immediately with BOT_TOKEN)
  if (oidcConfigured === false && botUsername) {
    return (
      <div
        className={`group relative h-11 w-full overflow-hidden rounded-lg ${disabled ? "pointer-events-none opacity-60" : ""
          }`}
      >
        <div className="pointer-events-none flex h-11 w-full items-center justify-center gap-2.5 rounded-lg bg-[#2AABEE] px-4 text-sm font-semibold text-white transition group-hover:bg-[#1E96D6]">
          <TelegramIcon />
          <span>{label}</span>
        </div>
        <div
          ref={containerRef}
          className="absolute inset-0 z-10 flex origin-center scale-x-[2.2] scale-y-[1.15] cursor-pointer items-center justify-center opacity-[0.005]"
        />
      </div>
    );
  }

  // Official Telegram OIDC redirect button (or clean unconfigured message)
  return (
    <button
      type="button"
      onClick={() => {
        if (oidcConfigured === true) {
          handleOidcRedirect();
        } else if (oidcConfigured === false) {
          onError?.(
            "Telegram login is not configured yet. Add TELEGRAM_CLIENT_ID, TELEGRAM_CLIENT_SECRET & TELEGRAM_REDIRECT_URI (recommended), or TELEGRAM_BOT_TOKEN & VITE_TELEGRAM_BOT_USERNAME."
          );
        }
      }}
      disabled={disabled || redirecting || oidcConfigured === null}
      className="inline-flex h-11 w-full items-center justify-center gap-2.5 rounded-lg bg-[#2AABEE] px-4 text-sm font-semibold text-white transition hover:bg-[#1E96D6] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70"
    >
      {redirecting ? (
        <>
          <Loader2 size={17} className="animate-spin" />
          <span>{loadingLabel}</span>
        </>
      ) : (
        <>
          <TelegramIcon />
          <span>{label}</span>
        </>
      )}
    </button>
  );
}

export default TelegramSignInButton;

