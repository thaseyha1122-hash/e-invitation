import { Eye, EyeOff, Loader2, Lock, User } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AuthShell, { AuthInput } from "../components/auth/AuthShell";
import GoogleSignInButton from "../components/auth/GoogleSignInButton";
import TelegramSignInButton from "../components/auth/TelegramSignInButton";
import { useAuth } from "../contexts/AuthContext";
import { useLanguage } from "../contexts/LanguageContext";
import { API_BASE_URL, setStoredToken } from "../services/api";

const copy = {
  en: {
    heroTitle: "Welcome",
    heroHighlight: "Back.",
    heroSubtitle: "Sign in to continue creating and managing your digital experiences.",
    cardTitle: "Welcome back",
    cardSubtitle: "Enter your account details to access your workspace.",
    emailLabel: "Email, phone, or username",
    emailPlaceholder: "you@example.com",
    passwordLabel: "Password",
    passwordPlaceholder: "Enter your password",
    submit: "Sign In",
    submitting: "Signing in...",
    googleCta: "Continue with Google",
    telegramCta: "Continue with Telegram",
    telegramLoading: "Connecting to Telegram...",
    or: "OR",
    noAccount: "Don't have an account?",
    createOne: "Create one.",
  },
  km: {
    heroTitle: "សូមស្វាគមន៍",
    heroHighlight: "មកវិញ។",
    heroSubtitle: "ចូលគណនីដើម្បីបន្តបង្កើត និងគ្រប់គ្រងសំបុត្រអញ្ជើញឌីជីថលរបស់អ្នក។",
    cardTitle: "សូមស្វាគមន៍មកវិញ",
    cardSubtitle: "បញ្ចូលព័ត៌មានគណនីរបស់អ្នកដើម្បីចូលទៅផ្ទាំងគ្រប់គ្រង។",
    emailLabel: "អ៊ីមែល លេខទូរស័ព្ទ ឬឈ្មោះអ្នកប្រើ",
    emailPlaceholder: "you@example.com",
    passwordLabel: "ពាក្យសម្ងាត់",
    passwordPlaceholder: "បញ្ចូលពាក្យសម្ងាត់របស់អ្នក",
    submit: "ចូលគណនី",
    submitting: "កំពុងចូល...",
    googleCta: "បន្តជាមួយ Google",
    telegramCta: "បន្តជាមួយ Telegram",
    telegramLoading: "កំពុងភ្ជាប់ទៅ Telegram...",
    or: "ឬ",
    noAccount: "មិនទាន់មានគណនីមែនទេ?",
    createOne: "បង្កើតគណនីថ្មី។",
  },
};

function LoginPage() {
  const { login, loginWithGoogle, loginWithTelegram } = useAuth();
  const { language } = useLanguage();
  const navigate = useNavigate();
  const t = copy[language] || copy.en;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [telegramCompleting, setTelegramCompleting] = useState(() => {
    try {
      return new URLSearchParams(window.location.search).get("telegram_success") === "1";
    } catch {
      return false;
    }
  });

  // Handle redirect back from official Telegram OIDC callback
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tgError = params.get("telegram_error");
    const tgSuccess = params.get("telegram_success");

    if (!tgError && !tgSuccess) return;

    // Clean query params from the URL bar immediately
    const cleanUrl = window.location.pathname;
    window.history.replaceState({}, document.title, cleanUrl);

    if (tgError) {
      setError(tgError);
      return;
    }

    if (tgSuccess === "1") {
      setTelegramCompleting(true);
      fetch(`${API_BASE_URL}/auth/telegram/session`, {
        method: "GET",
        credentials: "include",
      })
        .then(async (res) => {
          const json = await res.json().catch(() => ({}));
          if (!res.ok || !json?.data?.token) {
            throw new Error(json?.message || "Telegram login session expired. Please try again.");
          }
          setStoredToken(json.data.token);
          const role = json.data.user?.role;
          window.location.replace(role === "ADMIN" ? "/admin/dashboard" : "/dashboard");
        })
        .catch((err) => {
          setError(err.message || "Telegram login failed. Please try again.");
          setTelegramCompleting(false);
        });
    }
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const loggedInUser = await login(email, password);
      navigate(loggedInUser?.role === "ADMIN" ? "/admin/dashboard" : "/dashboard");
    } catch (err) {
      if (err.details?.code === "EMAIL_NOT_VERIFIED" && err.details?.email) {
        navigate(`/register?verify=${encodeURIComponent(err.details.email)}`);
        return;
      }
      setError(err.message || "Unable to sign in");
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleCredential = useCallback(
    async (credential) => {
      setError("");
      setSubmitting(true);
      try {
        const loggedInUser = await loginWithGoogle(credential);
        navigate(loggedInUser?.role === "ADMIN" ? "/admin/dashboard" : "/dashboard");
      } catch (err) {
        setError(err.message || "Google sign-in failed");
      } finally {
        setSubmitting(false);
      }
    },
    [loginWithGoogle, navigate]
  );

  const handleTelegramAuth = useCallback(
    async (telegramPayload) => {
      setError("");
      setSubmitting(true);
      try {
        const loggedInUser = await loginWithTelegram(telegramPayload);
        navigate(loggedInUser?.role === "ADMIN" ? "/admin/dashboard" : "/dashboard");
      } catch (err) {
        setError(err.message || "Telegram sign-in failed");
      } finally {
        setSubmitting(false);
      }
    },
    [loginWithTelegram, navigate]
  );

  if (telegramCompleting) {
    return (
      <AuthShell
        heroTitle={t.heroTitle}
        heroHighlight={t.heroHighlight}
        heroSubtitle={t.heroSubtitle}
        cardTitle={t.telegramLoading}
        cardSubtitle={language === "km" ? "សូមរង់ចាំបន្តិច..." : "Just a moment while we sign you in."}
        error=""
        footerPrompt={t.noAccount}
        footerLinkText={t.createOne}
        footerLinkTo="/register"
      >
        <div className="flex flex-col items-center justify-center py-8 text-center">
          <div className="grid size-12 place-items-center rounded-full bg-[#2AABEE]/10 text-[#2AABEE]">
            <Loader2 size={24} className="animate-spin" />
          </div>
          <p className="mt-3 text-sm font-medium text-[#475467]">{t.telegramLoading}</p>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      heroTitle={t.heroTitle}
      heroHighlight={t.heroHighlight}
      heroSubtitle={t.heroSubtitle}
      cardTitle={t.cardTitle}
      cardSubtitle={t.cardSubtitle}
      error={error}
      footerPrompt={t.noAccount}
      footerLinkText={t.createOne}
      footerLinkTo="/register"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <AuthInput
          label={t.emailLabel}
          icon={User}
          type="text"
          autoComplete="username"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={t.emailPlaceholder}
        />

        <AuthInput
          label={t.passwordLabel}
          icon={Lock}
          type={showPassword ? "text" : "password"}
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder={t.passwordPlaceholder}
          rightSlot={
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="rounded-md p-1.5 text-[#666B75] transition hover:bg-[#F8F8FA] hover:text-[#191919]"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          }
        />

        <button
          type="submit"
          disabled={submitting}
          className="mt-2 inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#E52D43] px-5 text-sm font-semibold text-white transition hover:bg-[#C91F35] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-65"
        >
          {submitting && <Loader2 size={16} className="animate-spin" />}
          <span>{submitting ? t.submitting : t.submit}</span>
        </button>

        <GoogleSignInButton
          label={t.googleCta}
          orLabel={t.or}
          disabled={submitting}
          onCredential={handleGoogleCredential}
          onError={(msg) => setError(msg)}
        />

        <TelegramSignInButton
          label={t.telegramCta}
          loadingLabel={t.telegramLoading}
          disabled={submitting}
          onAuth={handleTelegramAuth}
          onError={(msg) => setError(msg)}
        />
      </form>
    </AuthShell>
  );
}

export default LoginPage;
