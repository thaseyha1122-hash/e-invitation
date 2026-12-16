import { Eye, EyeOff, Lock, User } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import AuthShell, { AuthInput } from "../components/auth/AuthShell";
import { useAuth } from "../contexts/AuthContext";
import { useLanguage } from "../contexts/LanguageContext";

const copy = {
  en: {
    heroTitle: "Welcome back!",
    heroSubtitle: "Log in to manage your invitations, guest list, and RSVPs.",
    cardTitle: "Log in to your account",
    cardSubtitle: "We're happy to see you again!",
    emailLabel: "Email, phone, or username",
    emailPlaceholder: "Enter your email, phone, or username",
    passwordLabel: "Password",
    passwordPlaceholder: "Enter your password",
    submit: "Log in",
    submitting: "Logging in...",
    noAccount: "Don't have an account?",
    createOne: "Sign up",
  },
  km: {
    heroTitle: "សូមស្វាគមន៍មកវិញ!",
    heroSubtitle: "ចូលគណនីដើម្បីគ្រប់គ្រងសំបុត្រអញ្ជើញ បញ្ជីភ្ញៀវ និងការបញ្ជាក់ការចូលរួម។",
    cardTitle: "ចូលគណនីរបស់អ្នក",
    cardSubtitle: "រីករាយដែលបានជួបអ្នកម្តងទៀត!",
    emailLabel: "អ៊ីមែល លេខទូរស័ព្ទ ឬឈ្មោះអ្នកប្រើ",
    emailPlaceholder: "បញ្ចូលអ៊ីមែល លេខទូរស័ព្ទ ឬឈ្មោះ",
    passwordLabel: "ពាក្យសម្ងាត់",
    passwordPlaceholder: "បញ្ចូលពាក្យសម្ងាត់របស់អ្នក",
    submit: "ចូលគណនី",
    submitting: "កំពុងចូល...",
    noAccount: "មិនទាន់មានគណនីមែនទេ?",
    createOne: "ចុះឈ្មោះ",
  },
};

function LoginPage() {
  const { login } = useAuth();
  const { language } = useLanguage();
  const navigate = useNavigate();
  const t = copy[language] || copy.en;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const loggedInUser = await login(email, password);
      navigate(loggedInUser?.role === "ADMIN" ? "/admin" : "/dashboard");
    } catch (err) {
      setError(err.message || "Unable to sign in");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      heroTitle={t.heroTitle}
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
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder={t.passwordPlaceholder}
          rightSlot={
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="rounded-lg p-1.5 text-[#9B8FAE] transition-colors hover:bg-[#F5EFF8] hover:text-[var(--color-text)]"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          }
        />

        <button
          type="submit"
          disabled={submitting}
          className="mt-2 w-full rounded-xl bg-gradient-to-r from-[#9B82B8] to-[#846BA3] px-5 py-3 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(143,120,168,0.28)] transition-all hover:brightness-105 active:scale-[0.99] disabled:opacity-60"
        >
          {submitting ? t.submitting : t.submit}
        </button>
      </form>
    </AuthShell>
  );
}

export default LoginPage;
