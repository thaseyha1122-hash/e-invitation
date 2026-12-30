import { motion } from "framer-motion";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { Link } from "react-router-dom";
import authIllustration from "../../assets/auth-illustration.jpg";
import brandLogo from "../../assets/logo/second-logo.png";
import { useLanguage } from "../../contexts/LanguageContext";

export function AuthInput({
  label,
  icon: Icon,
  rightSlot,
  error,
  success,
  className = "",
  ...props
}) {
  const borderClass = error
    ? "border-[#DC2626] focus-within:border-[#DC2626] focus-within:ring-[#DC2626]/15"
    : success
      ? "border-[#16A34A] focus-within:border-[#16A34A] focus-within:ring-[#16A34A]/15"
      : "border-[#E5E7EB] focus-within:border-[#E52D43] focus-within:ring-[#E52D43]/15";

  return (
    <div>
      <label className="mb-1 block text-xs font-semibold text-[#191919]">
        {label}
      </label>
      <div
        className={`flex h-11 items-center gap-2.5 rounded-lg border bg-white px-3 transition-all focus-within:ring-3 lg:h-[46px] ${borderClass}`}
      >
        {Icon && (
          <Icon
            size={16}
            className={`shrink-0 ${
              error ? "text-[#DC2626]" : success ? "text-[#16A34A]" : "text-[#666B75]"
            }`}
          />
        )}
        <input
          {...props}
          className={`w-full bg-transparent text-sm text-[#191919] placeholder:text-[#9CA3AF] outline-none ${className}`}
        />
        {rightSlot}
      </div>
      {error && <p className="mt-1 text-[11px] font-medium text-[#DC2626]">{error}</p>}
      {!error && success && <p className="mt-1 text-[11px] font-medium text-[#16A34A]">{success}</p>}
    </div>
  );
}

const defaultHighlights = {
  en: [
    "Bilingual Khmer & English templates",
    "One-link sharing for Telegram & Messenger",
    "Live guest RSVPs and event tracking",
  ],
  km: [
    "គំរូលិខិតអញ្ជើញភាសាខ្មែរ និងអង់គ្លេស",
    "ផ្ញើតំណភ្ជាប់តែមួយតាម Telegram & Messenger",
    "តាមដានការចូលរួម RSVP ក្នុងពេលជាក់ស្តែង",
  ],
};

function AuthShell({
  heroTitle,
  heroHighlight,
  heroSubtitle,
  cardTitle,
  cardSubtitle,
  error,
  footerPrompt,
  footerLinkText,
  footerLinkTo,
  children,
}) {
  const { language, setLanguage } = useLanguage();
  const highlights = defaultHighlights[language] || defaultHighlights.en;

  return (
    <div className="min-h-screen overflow-x-clip bg-white text-[#191919] lg:h-screen lg:overflow-hidden">
      <div className="grid min-h-screen lg:h-full lg:grid-cols-[1.06fr_0.94fr]">
        {/* Left Branding Panel — fits neatly in 100vh on desktop */}
        <aside className="relative hidden flex-col justify-between overflow-hidden border-r border-[#E5E7EB] bg-[#FFF7F8] px-10 py-6 xl:px-14 xl:py-8 lg:flex">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[#E52D43]/6"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full border border-[#E52D43]/15"
          />

          {/* Top bar */}
          <div className="relative z-10 flex items-center justify-between gap-4">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <img
                src={brandLogo}
                alt="Likhit Digital"
                className="size-9 shrink-0 rounded-md object-contain"
              />
              <span className="font-display text-lg font-extrabold tracking-[-0.02em] text-[#191919]">
                LIKHiT <span className="text-[#E52D43]">Digital</span>
              </span>
            </Link>

            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-md border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs font-semibold text-[#191919] transition hover:border-[#191919]"
            >
              <ArrowLeft size={13} />
              <span>{language === "km" ? "ទំព័រដើម" : "Back to Home"}</span>
            </Link>
          </div>

          {/* Center Copy + Restyled Illustration */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="relative z-10 my-auto max-w-lg py-4"
          >
            <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-[#E52D43]">
              <span className="h-[2px] w-5 bg-[#E52D43]" aria-hidden="true" />
              <span>Likhit Digital</span>
            </div>

            <h2 className="font-display mt-3 text-3xl font-extrabold leading-[1.1] tracking-[-0.03em] text-[#191919] xl:text-[40px]">
              {heroTitle}
              {heroHighlight && (
                <span className="text-[#E52D43]"> {heroHighlight}</span>
              )}
            </h2>

            <p className="mt-2.5 max-w-md text-sm leading-relaxed text-[#666B75] xl:text-[15px]">
              {heroSubtitle}
            </p>

            <div className="mt-5 overflow-hidden rounded-xl border border-[#E5E7EB] bg-white p-1.5 shadow-[0_14px_34px_rgba(25,25,25,0.06)]">
              <img
                src={authIllustration}
                alt="Likhit Digital invitation workspace"
                className="aspect-[16/10] max-h-[260px] w-full rounded-lg object-cover xl:max-h-[300px]"
              />
            </div>

            <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2">
              {highlights.map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-2 text-xs font-medium text-[#191919]"
                >
                  <CheckCircle2 size={14} className="shrink-0 text-[#E52D43]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </motion.div>

          <p className="relative z-10 text-[11px] text-[#666B75]">
            © 2026 Likhit Digital. All rights reserved. Powered by SimpleWay Digital Solutions.
          </p>
        </aside>

        {/* Right Form Panel — single screen centered */}
        <main className="flex flex-col justify-between px-5 py-5 sm:px-8 sm:py-6 lg:h-full lg:overflow-y-auto lg:px-10 lg:py-6 xl:px-14">
          {/* Top bar */}
          <div className="flex items-center justify-between gap-3">
            <Link to="/" className="inline-flex items-center gap-2 lg:invisible">
              <img
                src={brandLogo}
                alt="Likhit Digital"
                className="size-9 shrink-0 rounded-md object-contain"
              />
              <span className="font-display text-lg font-extrabold tracking-[-0.02em] text-[#191919]">
                LIKHiT <span className="text-[#E52D43]">Digital</span>
              </span>
            </Link>

            <div className="flex items-center gap-2">
              <Link
                to="/"
                className="inline-flex items-center gap-1 rounded-md border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs font-semibold text-[#191919] transition hover:border-[#191919] lg:hidden"
              >
                <ArrowLeft size={13} />
                <span>{language === "km" ? "ទំព័រដើម" : "Home"}</span>
              </Link>

              <div className="inline-flex rounded-md border border-[#E5E7EB] bg-[#F8F8FA] p-0.5 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setLanguage("en")}
                  className={`rounded-[4px] px-2.5 py-1 transition ${
                    language === "en"
                      ? "bg-white text-[#191919] shadow-xs"
                      : "text-[#666B75] hover:text-[#191919]"
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage("km")}
                  className={`rounded-[4px] px-2.5 py-1 transition ${
                    language === "km"
                      ? "bg-white text-[#191919] shadow-xs"
                      : "text-[#666B75] hover:text-[#191919]"
                  }`}
                >
                  ខ្មែរ
                </button>
              </div>
            </div>
          </div>

          {/* Centered Form */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="mx-auto my-auto w-full max-w-[420px] py-4 lg:py-2"
          >
            <div>
              <h1 className="font-display text-2xl font-extrabold tracking-[-0.025em] text-[#191919] sm:text-[28px]">
                {cardTitle}
              </h1>
              <p className="mt-1 text-sm text-[#666B75]">{cardSubtitle}</p>
            </div>

            {error && (
              <div
                role="alert"
                className="mt-4 rounded-lg border border-[#DC2626]/25 bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-medium text-[#DC2626]"
              >
                {error}
              </div>
            )}

            <div className="mt-5">{children}</div>

            <p className="mt-5 border-t border-[#E5E7EB] pt-4 text-center text-sm text-[#666B75]">
              {footerPrompt}{" "}
              <Link
                to={footerLinkTo}
                className="font-semibold text-[#E52D43] transition hover:text-[#C91F35] hover:underline"
              >
                {footerLinkText}
              </Link>
            </p>
          </motion.div>

          <p className="text-center text-[11px] text-[#666B75] lg:invisible">
            © 2026 Likhit Digital. All rights reserved. Powered by SimpleWay Digital Solutions.
          </p>
        </main>
      </div>
    </div>
  );
}

export default AuthShell;
