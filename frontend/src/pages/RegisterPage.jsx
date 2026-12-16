import { Eye, EyeOff, Lock, Mail, Phone, User } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import AuthShell, { AuthInput } from "../components/auth/AuthShell";
import { useAuth } from "../contexts/AuthContext";
import { useLanguage } from "../contexts/LanguageContext";

const copy = {
  en: {
    heroTitle: "Start your celebration",
    heroSubtitle: "Create a free account to design your invitation and invite guests in minutes.",
    cardTitle: "Create your account",
    cardSubtitle: "It only takes a minute to get started.",
    fullNameLabel: "Full name",
    fullNamePlaceholder: "Sokha Chan",
    emailLabel: "Email address",
    emailPlaceholder: "Enter your email",
    phoneLabel: "Phone number (optional)",
    phonePlaceholder: "+855 12 345 678",
    passwordLabel: "Password",
    passwordPlaceholder: "At least 6 characters",
    submit: "Create account",
    submitting: "Creating account...",
    hasAccount: "Already have an account?",
    signIn: "Log in",
  },
  km: {
    heroTitle: "ចាប់ផ្តើមថ្ងៃពិសេសរបស់អ្នក",
    heroSubtitle: "បង្កើតគណនីដោយឥតគិតថ្លៃ ដើម្បីរៀបចំសំបុត្រអញ្ជើញ និងអញ្ជើញភ្ញៀវក្នុងរយៈពេលប៉ុន្មាននាទី។",
    cardTitle: "បង្កើតគណនីថ្មី",
    cardSubtitle: "ចំណាយពេលត្រឹមតែមួយភ្លែតប៉ុណ្ណោះដើម្បីចាប់ផ្តើម។",
    fullNameLabel: "ឈ្មោះពេញ",
    fullNamePlaceholder: "សុខា ចាន់",
    emailLabel: "អ៊ីមែល",
    emailPlaceholder: "បញ្ចូលអ៊ីមែលរបស់អ្នក",
    phoneLabel: "លេខទូរស័ព្ទ (ស្រេចចិត្ត)",
    phonePlaceholder: "+855 12 345 678",
    passwordLabel: "ពាក្យសម្ងាត់",
    passwordPlaceholder: "យ៉ាងតិច ៦ តួអក្សរ",
    submit: "បង្កើតគណនី",
    submitting: "កំពុងបង្កើតគណនី...",
    hasAccount: "មានគណនីរួចហើយមែនទេ?",
    signIn: "ចូលគណនី",
  },
};

function RegisterPage() {
  const { register } = useAuth();
  const { language } = useLanguage();
  const navigate = useNavigate();
  const t = copy[language] || copy.en;

  const [form, setForm] = useState({ fullName: "", email: "", phone: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await register(form);
      navigate("/dashboard");
    } catch (err) {
      setError(err.message || "Registration failed");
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
      footerPrompt={t.hasAccount}
      footerLinkText={t.signIn}
      footerLinkTo="/login"
    >
      <form onSubmit={handleSubmit} className="space-y-3.5">
        <AuthInput
          label={t.fullNameLabel}
          icon={User}
          type="text"
          required
          value={form.fullName}
          onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))}
          placeholder={t.fullNamePlaceholder}
        />

        <AuthInput
          label={t.emailLabel}
          icon={Mail}
          type="email"
          required
          value={form.email}
          onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
          placeholder={t.emailPlaceholder}
        />

        <AuthInput
          label={t.phoneLabel}
          icon={Phone}
          type="tel"
          value={form.phone}
          onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
          placeholder={t.phonePlaceholder}
        />

        <AuthInput
          label={t.passwordLabel}
          icon={Lock}
          type={showPassword ? "text" : "password"}
          required
          minLength={6}
          value={form.password}
          onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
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

export default RegisterPage;
