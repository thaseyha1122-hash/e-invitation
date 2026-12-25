import { Eye, EyeOff, Loader2, Lock, Mail, Phone, User } from "lucide-react";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import AuthShell, { AuthInput } from "../components/auth/AuthShell";
import { useAuth } from "../contexts/AuthContext";
import { useLanguage } from "../contexts/LanguageContext";

const copy = {
  en: {
    heroTitle: "Start Your",
    heroHighlight: "Digital Journey.",
    heroSubtitle:
      "Create your account and discover a better way to design, manage, and share digital experiences.",
    cardTitle: "Create your account",
    cardSubtitle: "Join Likhit Digital and get started today.",
    fullNameLabel: "Full name",
    fullNamePlaceholder: "Sokha Chan",
    emailLabel: "Email address",
    emailPlaceholder: "you@example.com",
    phoneLabel: "Phone number (optional)",
    phonePlaceholder: "+855 12 345 678",
    passwordLabel: "Password",
    passwordPlaceholder: "At least 6 characters",
    confirmLabel: "Confirm password",
    confirmPlaceholder: "Re-enter your password",
    mismatchError: "Passwords do not match.",
    passwordMatched: "Passwords match",
    strengthLabels: ["", "Weak", "Fair", "Strong"],
    submit: "Create Account",
    submitting: "Creating account...",
    hasAccount: "Already have an account?",
    signIn: "Sign In",
  },
  km: {
    heroTitle: "ចាប់ផ្តើម",
    heroHighlight: "ដំណើរឌីជីថលរបស់អ្នក។",
    heroSubtitle:
      "បង្កើតគណនីរបស់អ្នក ដើម្បីរចនា គ្រប់គ្រង និងចែករំលែកសំបុត្រអញ្ជើញឌីជីថលបានយ៉ាងងាយស្រួល។",
    cardTitle: "បង្កើតគណនីថ្មី",
    cardSubtitle: "ចូលរួមជាមួយ Likhit Digital ថ្ងៃនេះ។",
    fullNameLabel: "ឈ្មោះពេញ",
    fullNamePlaceholder: "សុខា ចាន់",
    emailLabel: "អ៊ីមែល",
    emailPlaceholder: "you@example.com",
    phoneLabel: "លេខទូរស័ព្ទ (ស្រេចចិត្ត)",
    phonePlaceholder: "+855 12 345 678",
    passwordLabel: "ពាក្យសម្ងាត់",
    passwordPlaceholder: "យ៉ាងតិច ៦ តួអក្សរ",
    confirmLabel: "បញ្ជាក់ពាក្យសម្ងាត់",
    confirmPlaceholder: "បញ្ចូលពាក្យសម្ងាត់ម្តងទៀត",
    mismatchError: "ពាក្យសម្ងាត់មិនដូចគ្នាទេ។",
    passwordMatched: "ពាក្យសម្ងាត់ដូចគ្នា",
    strengthLabels: ["", "ខ្សោយ", "មធ្យម", "រឹងមាំ"],
    submit: "បង្កើតគណនី",
    submitting: "កំពុងបង្កើតគណនី...",
    hasAccount: "មានគណនីរួចហើយមែនទេ?",
    signIn: "ចូលគណនី",
  },
};

function getPasswordStrength(pw) {
  if (!pw) return 0;
  let score = 0;
  if (pw.length >= 6) score += 1;
  if (pw.length >= 8 && /[A-Z]/.test(pw)) score += 1;
  if (/\d/.test(pw) || /[^A-Za-z0-9]/.test(pw)) score += 1;
  return Math.min(score, 3);
}

function RegisterPage() {
  const { register } = useAuth();
  const { language } = useLanguage();
  const navigate = useNavigate();
  const t = copy[language] || copy.en;

  const [form, setForm] = useState({ fullName: "", email: "", phone: "", password: "" });
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const strength = useMemo(() => getPasswordStrength(form.password), [form.password]);
  const hasConfirm = confirmPassword.length > 0;
  const passwordsMatch = hasConfirm && confirmPassword === form.password;
  const confirmError = hasConfirm && !passwordsMatch ? t.mismatchError : "";

  const strengthColor =
    strength === 3 ? "bg-[#16A34A]" : strength === 2 ? "bg-[#D97706]" : "bg-[#DC2626]";

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (form.password !== confirmPassword) {
      setError(t.mismatchError);
      return;
    }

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
      heroHighlight={t.heroHighlight}
      heroSubtitle={t.heroSubtitle}
      cardTitle={t.cardTitle}
      cardSubtitle={t.cardSubtitle}
      error={error}
      footerPrompt={t.hasAccount}
      footerLinkText={t.signIn}
      footerLinkTo="/login"
    >
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <AuthInput
            label={t.fullNameLabel}
            icon={User}
            type="text"
            autoComplete="name"
            required
            value={form.fullName}
            onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))}
            placeholder={t.fullNamePlaceholder}
          />

          <AuthInput
            label={t.phoneLabel}
            icon={Phone}
            type="tel"
            autoComplete="tel"
            value={form.phone}
            onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
            placeholder={t.phonePlaceholder}
          />
        </div>

        <AuthInput
          label={t.emailLabel}
          icon={Mail}
          type="email"
          autoComplete="email"
          required
          value={form.email}
          onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
          placeholder={t.emailPlaceholder}
        />

        <div>
          <AuthInput
            label={t.passwordLabel}
            icon={Lock}
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            required
            minLength={6}
            value={form.password}
            onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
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
          {form.password.length > 0 && (
            <div className="mt-2 flex items-center gap-2">
              <div className="grid flex-1 grid-cols-3 gap-1.5">
                {[1, 2, 3].map((level) => (
                  <span
                    key={level}
                    className={`h-1 rounded-full transition-colors ${
                      strength >= level ? strengthColor : "bg-[#E5E7EB]"
                    }`}
                  />
                ))}
              </div>
              <span className="text-[11px] font-semibold text-[#666B75]">
                {t.strengthLabels[strength]}
              </span>
            </div>
          )}
        </div>

        <AuthInput
          label={t.confirmLabel}
          icon={Lock}
          type={showConfirm ? "text" : "password"}
          autoComplete="new-password"
          required
          minLength={6}
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder={t.confirmPlaceholder}
          error={confirmError}
          success={passwordsMatch ? t.passwordMatched : ""}
          rightSlot={
            <button
              type="button"
              onClick={() => setShowConfirm((v) => !v)}
              className="rounded-md p-1.5 text-[#666B75] transition hover:bg-[#F8F8FA] hover:text-[#191919]"
              aria-label={showConfirm ? "Hide password" : "Show password"}
            >
              {showConfirm ? <EyeOff size={17} /> : <Eye size={17} />}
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
      </form>
    </AuthShell>
  );
}

export default RegisterPage;
