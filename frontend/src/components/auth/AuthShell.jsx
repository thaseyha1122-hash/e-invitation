import { motion } from "framer-motion";
import { ArrowLeft, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import authIllustration from "../../assets/auth-illustration.jpg";
import { useLanguage } from "../../contexts/LanguageContext";

export function AuthInput({ label, icon: Icon, rightSlot, className = "", ...props }) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-semibold text-[var(--color-text)]">
        {label}
      </label>
      <div className="flex items-center gap-2.5 rounded-xl border border-[#E6DFEC] bg-white px-2.5 py-2 transition-all focus-within:border-[var(--color-primary)] focus-within:ring-3 focus-within:ring-[var(--color-primary)]/15">
        {Icon && (
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-[#F5EFF8] text-[var(--color-primary)]">
            <Icon size={16} />
          </span>
        )}
        <input
          {...props}
          className={`w-full bg-transparent text-sm text-[var(--color-text)] placeholder:text-[#A49BAD] outline-none ${className}`}
        />
        {rightSlot}
      </div>
    </div>
  );
}

function AuthShell({
  heroTitle,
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

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-x-hidden bg-gradient-to-br from-[#F5EFF8] via-[#EFE9F6] to-[#E8DFF2] px-4 py-6 sm:px-6 lg:px-10">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-[1060px] overflow-hidden rounded-[28px] border border-white/90 bg-[#FAF6F2] shadow-[0_24px_70px_rgba(64,55,71,0.10)]"
      >
        <div className="grid lg:grid-cols-[1.06fr_0.94fr]">
          {/* Left Illustration & Welcome Column */}
          <div className="relative flex flex-col justify-between overflow-hidden bg-[#FAF6F2] p-6 sm:p-8 lg:min-h-[600px] lg:p-10">
            {/* Desktop Illustration Backdrop */}
            <img
              src={authIllustration}
              alt="LIKHiT DIGITAL workspace illustration"
              className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-[82%] w-full object-cover object-bottom lg:block"
            />
            <div className="pointer-events-none absolute inset-x-0 top-0 hidden h-56 bg-gradient-to-b from-[#FAF6F2] via-[#FAF6F2]/90 to-transparent lg:block" />

            {/* Top Brand & Utility Bar */}
            <div className="relative z-10 flex items-center justify-between gap-3">
              <Link to="/" className="group inline-flex items-center gap-2.5">
                <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-[#9D87B8] to-[#7F679A] text-white shadow-sm">
                  <Sparkles size={17} />
                </span>
                <div>
                  <span className="block text-sm font-bold tracking-[0.08em] text-[var(--color-text)]">
                    LIKHiT DIGITAL
                  </span>
                </div>
              </Link>

              <div className="flex items-center gap-2">
                <Link
                  to="/"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#E8E0EE] bg-white/80 px-3 py-1.5 text-xs font-medium text-[var(--color-text-secondary)] backdrop-blur-xs transition-colors hover:bg-white hover:text-[var(--color-text)]"
                >
                  <ArrowLeft size={13} />
                  <span>{language === "km" ? "ទំព័រដើម" : "Home"}</span>
                </Link>

                <div className="inline-flex rounded-full border border-[#E8E0EE] bg-white/85 p-0.5 text-xs font-semibold backdrop-blur-xs">
                  <button
                    type="button"
                    onClick={() => setLanguage("en")}
                    className={`rounded-full px-2.5 py-1 transition-colors ${
                      language === "en"
                        ? "bg-[var(--color-primary)] text-white"
                        : "text-[var(--color-text-body)] hover:text-[var(--color-text)]"
                    }`}
                  >
                    EN
                  </button>
                  <button
                    type="button"
                    onClick={() => setLanguage("km")}
                    className={`rounded-full px-2.5 py-1 transition-colors ${
                      language === "km"
                        ? "bg-[var(--color-primary)] text-white"
                        : "text-[var(--color-text-body)] hover:text-[var(--color-text)]"
                    }`}
                  >
                    ខ្មែរ
                  </button>
                </div>
              </div>
            </div>

            {/* Welcome Copy */}
            <div className="relative z-10 mt-7 max-w-sm lg:mb-auto lg:mt-10">
              <h2 className="text-2xl font-bold tracking-tight text-[var(--color-text)] sm:text-[2rem] sm:leading-tight">
                {heroTitle}
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#6E637A] sm:text-[15px]">
                {heroSubtitle}
              </p>
            </div>
          </div>

          {/* Right Floating Form Card */}
          <div className="flex items-center justify-center p-4 pt-0 sm:p-7 sm:pt-0 lg:p-8">
            <div className="w-full max-w-[430px] rounded-[24px] border border-[#EFEAF4] bg-white p-6 shadow-[0_14px_45px_rgba(64,55,71,0.07)] sm:p-8">
              <div className="text-center">
                <h1 className="text-xl font-bold tracking-tight text-[var(--color-text)] sm:text-2xl">
                  {cardTitle}
                </h1>
                <p className="mt-1.5 text-sm text-[#7A6F86]">{cardSubtitle}</p>
              </div>

              {error && (
                <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700 sm:text-sm">
                  {error}
                </div>
              )}

              <div className="mt-6">{children}</div>

              <p className="mt-6 border-t border-[#F1ECF5] pt-5 text-center text-sm text-[#7A6F86]">
                {footerPrompt}{" "}
                <Link
                  to={footerLinkTo}
                  className="font-semibold text-[var(--color-primary-dark)] hover:underline"
                >
                  {footerLinkText}
                </Link>
              </p>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export default AuthShell;
