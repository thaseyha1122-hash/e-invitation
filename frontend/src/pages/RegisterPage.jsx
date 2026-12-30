import { ArrowLeft, Eye, EyeOff, Loader2, Lock, Mail, Phone, User } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import AuthShell, { AuthInput } from "../components/auth/AuthShell";
import GoogleSignInButton from "../components/auth/GoogleSignInButton";
import TelegramSignInButton from "../components/auth/TelegramSignInButton";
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
    submitting: "Sending code...",
    googleCta: "Sign up with Google",
    telegramCta: "Continue with Telegram",
    or: "OR",
    hasAccount: "Already have an account?",
    signIn: "Sign In",
    otpTitle: "Verify your email",
    otpSubtitle: "Enter the 6-digit verification code we sent to",
    verifyBtn: "Verify & Continue",
    verifying: "Verifying...",
    resendBtn: "Resend code",
    resendWait: "Resend in",
    backToForm: "Change email",
    otpErrorLength: "Please enter all 6 digits.",
    devHintPrefix: "Dev mode code (SMTP not configured):",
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
    submitting: "កំពុងផ្ញើលេខកូដ...",
    googleCta: "ចុះឈ្មោះជាមួយ Google",
    telegramCta: "បន្តជាមួយ Telegram",
    or: "ឬ",
    hasAccount: "មានគណនីរួចហើយមែនទេ?",
    signIn: "ចូលគណនី",
    otpTitle: "បញ្ជាក់អ៊ីមែលរបស់អ្នក",
    otpSubtitle: "បញ្ចូលលេខកូដ ៦ ខ្ទង់ ដែលបានផ្ញើទៅកាន់",
    verifyBtn: "បញ្ជាក់ និងបន្ត",
    verifying: "កំពុងបញ្ជាក់...",
    resendBtn: "ផ្ញើលេខកូដម្តងទៀត",
    resendWait: "ផ្ញើម្តងទៀតក្នុង",
    backToForm: "ប្ដូរអ៊ីមែល",
    otpErrorLength: "សូមបញ្ចូលលេខកូដទាំង ៦ ខ្ទង់។",
    devHintPrefix: "លេខកូដសាកល្បង (មិនទាន់ដំឡើង SMTP):",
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
  const { register, verifyOtp, resendOtp, loginWithGoogle, loginWithTelegram } = useAuth();
  const { language } = useLanguage();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const t = copy[language] || copy.en;

  const templateParam = searchParams.get("template") || "";
  const postAuthTarget = templateParam
    ? `/dashboard/events?template=${encodeURIComponent(templateParam)}`
    : "/dashboard";
  const [step, setStep] = useState(() => (searchParams.get("verify") ? "otp" : "form"));
  const [pendingEmail, setPendingEmail] = useState(() => searchParams.get("verify") || "");
  const [otpDigits, setOtpDigits] = useState(["", "", "", "", "", ""]);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [infoNotice, setInfoNotice] = useState("");
  const [devOtpHint, setDevOtpHint] = useState("");
  const otpRefs = useRef([]);

  const [form, setForm] = useState({ fullName: "", email: "", phone: "", password: "" });
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (resendCooldown <= 0) return undefined;
    const timer = setInterval(() => setResendCooldown((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  const strength = useMemo(() => getPasswordStrength(form.password), [form.password]);
  const hasConfirm = confirmPassword.length > 0;
  const passwordsMatch = hasConfirm && confirmPassword === form.password;
  const confirmError = hasConfirm && !passwordsMatch ? t.mismatchError : "";

  const strengthColor =
    strength === 3 ? "bg-[#16A34A]" : strength === 2 ? "bg-[#D97706]" : "bg-[#DC2626]";

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setInfoNotice("");

    if (form.password !== confirmPassword) {
      setError(t.mismatchError);
      return;
    }

    setSubmitting(true);

    try {
      const result = await register(form);
      if (result?.requiresVerification) {
        setPendingEmail(result.email || form.email);
        setOtpDigits(["", "", "", "", "", ""]);
        setResendCooldown(60);
        setDevOtpHint(result.devOtp || "");
        setInfoNotice(result.message || "");
        setStep("otp");
        setTimeout(() => otpRefs.current[0]?.focus(), 80);
      } else {
        navigate(postAuthTarget);
      }
    } catch (err) {
      setError(err.message || "Registration failed");
    } finally {
      setSubmitting(false);
    }
  };

  const handleOtpChange = (index, rawValue) => {
    const cleaned = rawValue.replace(/\D/g, "");
    if (!cleaned) {
      setOtpDigits((prev) => {
        const next = [...prev];
        next[index] = "";
        return next;
      });
      return;
    }

    if (cleaned.length > 1) {
      const next = ["", "", "", "", "", ""];
      cleaned.slice(0, 6).split("").forEach((ch, i) => {
        next[i] = ch;
      });
      setOtpDigits(next);
      otpRefs.current[Math.min(cleaned.length, 5)]?.focus();
      return;
    }

    setOtpDigits((prev) => {
      const next = [...prev];
      next[index] = cleaned;
      return next;
    });
    if (index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index, event) => {
    if (event.key === "Backspace" && !otpDigits[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleVerifyOtp = async (event) => {
    event.preventDefault();
    setError("");
    const code = otpDigits.join("");
    if (code.length !== 6) {
      setError(t.otpErrorLength);
      return;
    }
    setSubmitting(true);
    try {
      await verifyOtp({ email: pendingEmail, code });
      navigate(postAuthTarget);
    } catch (err) {
      setError(err.message || "Invalid verification code");
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    if (resendCooldown > 0 || !pendingEmail) return;
    setError("");
    setInfoNotice("");
    setSubmitting(true);
    try {
      const result = await resendOtp(pendingEmail);
      setResendCooldown(60);
      setDevOtpHint(result.devOtp || "");
      setInfoNotice(result.message || "Verification code resent.");
    } catch (err) {
      setError(err.message || "Unable to resend code");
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

  if (step === "otp") {
    return (
      <AuthShell
        heroTitle={t.heroTitle}
        heroHighlight={t.heroHighlight}
        heroSubtitle={t.heroSubtitle}
        cardTitle={t.otpTitle}
        cardSubtitle={`${t.otpSubtitle} ${pendingEmail}`}
        error={error}
        footerPrompt={t.hasAccount}
        footerLinkText={t.signIn}
        footerLinkTo="/login"
      >
        <form onSubmit={handleVerifyOtp} className="space-y-4">
          {infoNotice && (
            <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-700">
              {infoNotice}
            </p>
          )}
          {devOtpHint && (
            <p className="rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-semibold text-amber-800">
              {t.devHintPrefix}{" "}
              <span className="font-mono text-sm tracking-[0.2em]">{devOtpHint}</span>
            </p>
          )}

          <div className="grid grid-cols-6 gap-2 pt-1">
            {otpDigits.map((digit, index) => (
              <input
                key={index}
                ref={(el) => {
                  otpRefs.current[index] = el;
                }}
                type="text"
                inputMode="numeric"
                autoComplete={index === 0 ? "one-time-code" : "off"}
                maxLength={6}
                value={digit}
                onChange={(e) => handleOtpChange(index, e.target.value)}
                onKeyDown={(e) => handleOtpKeyDown(index, e)}
                aria-label={`Digit ${index + 1}`}
                className="h-12 w-full rounded-lg border border-[#D0D5DD] bg-white text-center text-lg font-bold text-[#191919] outline-none transition focus:border-[#E52D43] focus:ring-2 focus:ring-[#E52D43]/20"
              />
            ))}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#E52D43] px-5 text-sm font-semibold text-white transition hover:bg-[#C91F35] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-65"
          >
            {submitting && <Loader2 size={16} className="animate-spin" />}
            <span>{submitting ? t.verifying : t.verifyBtn}</span>
          </button>

          <div className="flex items-center justify-between pt-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => {
                setStep("form");
                setError("");
                setInfoNotice("");
                setDevOtpHint("");
              }}
              className="inline-flex items-center gap-1 text-[#666B75] transition hover:text-[#191919]"
            >
              <ArrowLeft size={13} />
              <span>{t.backToForm}</span>
            </button>

            <button
              type="button"
              disabled={resendCooldown > 0 || submitting}
              onClick={handleResendOtp}
              className="text-[#E52D43] transition hover:underline disabled:cursor-not-allowed disabled:text-[#98A2B3] disabled:no-underline"
            >
              {resendCooldown > 0 ? `${t.resendWait} ${resendCooldown}s` : t.resendBtn}
            </button>
          </div>
        </form>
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

        <GoogleSignInButton
          label={t.googleCta}
          orLabel={t.or}
          disabled={submitting}
          onCredential={handleGoogleCredential}
          onError={(msg) => setError(msg)}
        />

        <TelegramSignInButton
          label={t.telegramCta}
          disabled={submitting}
          onAuth={handleTelegramAuth}
          onError={(msg) => setError(msg)}
        />
      </form>
    </AuthShell>
  );
}

export default RegisterPage;
