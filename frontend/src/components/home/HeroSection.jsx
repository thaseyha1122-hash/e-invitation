import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, Globe, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import heroEditorial from "../../assets/hero-editorial.jpg";
import showcaseCelebration from "../../assets/showcase-celebration.jpg";
import { useAuth } from "../../contexts/AuthContext";
import { useLanguage } from "../../contexts/LanguageContext";
import { usePublicSiteContent } from "../../hooks/usePublicSiteContent";

const heroCopy = {
  en: {
    badge: "Digital Invitations for Cambodia",
    titleHighlight: "Beautiful",
    titleRest: "Digital Invitations Made Simple",
    subtitle:
      "Create your invitation in Khmer or English in just a few minutes. Share one link with your guests and easily see who is coming.",
    ctaPrimary: "Create Invitation",
    ctaSecondary: "View All Templates",
    pillTop: "Khmer & English",
    pillBottom: "Live Guest RSVPs",
  },
  km: {
    badge: "សំបុត្រអញ្ជើញឌីជីថលសម្រាប់កម្ពុជា",
    titleHighlight: "សំបុត្រអញ្ជើញ",
    titleRest: "ឌីជីថលដ៏ស្រស់ស្អាត និងងាយស្រួល",
    subtitle:
      "បង្កើតសំបុត្រអញ្ជើញជាភាសាខ្មែរ ឬអង់គ្លេសក្នុងប៉ុន្មាននាទី។ ផ្ញើតំណភ្ជាប់តែមួយទៅកាន់ភ្ញៀវ និងមើលថាតើអ្នកណានឹងចូលរួមបានភ្លាមៗ។",
    ctaPrimary: "បង្កើតសំបុត្រអញ្ជើញ",
    ctaSecondary: "មើលគំរូទាំងអស់",
    pillTop: "ភាសាខ្មែរ & អង់គ្លេស",
    pillBottom: "តាមដានការចូលរួមផ្ទាល់",
  },
};

function HeroSection() {
  const { user } = useAuth();
  const { language } = useLanguage();
  const base = heroCopy[language] || heroCopy.en;
  const siteContent = usePublicSiteContent();

  const mainImage = siteContent.heroMainImage || heroEditorial;
  const secondaryImage = siteContent.heroSecondaryImage || showcaseCelebration;

  const t =
    language === "en"
      ? {
          ...base,
          badge: siteContent.heroBadge || base.badge,
          titleHighlight: siteContent.heroTitleHighlight || base.titleHighlight,
          titleRest: siteContent.heroTitleRest || base.titleRest,
          subtitle: siteContent.heroSubtitle || base.subtitle,
          ctaPrimary: siteContent.heroCta || base.ctaPrimary,
        }
      : base;

  return (
    <section
      id="home"
      className="relative overflow-hidden bg-[var(--color-soft-lavender)]/45 py-12 md:py-16 lg:py-20"
    >
      {/* Subtle decorative dot accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-4 h-24 w-40 -translate-x-1/2 opacity-35"
        style={{
          backgroundImage: "radial-gradient(#8F78A8 1.5px, transparent 1.5px)",
          backgroundSize: "12px 12px",
        }}
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 lg:grid-cols-12 lg:gap-8 lg:px-8">
        {/* Left Copy Column */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={{
            hidden: {},
            visible: { transition: { staggerChildren: 0.09 } },
          }}
          className="lg:col-span-6"
        >
          <motion.div
            variants={{
              hidden: { opacity: 0, y: 12 },
              visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: "easeOut" } },
            }}
            className="inline-flex items-center gap-2.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-[var(--color-text)] shadow-[0_6px_20px_rgba(64,55,71,0.06)]"
          >
            <span className="grid size-6 place-items-center rounded-full bg-[#F5EFF8] text-[var(--color-primary)]">
              <Sparkles size={13} />
            </span>
            <span>{t.badge}</span>
          </motion.div>

          <motion.h1
            variants={{
              hidden: { opacity: 0, y: 18 },
              visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: "easeOut" } },
            }}
            className="type-hero mt-6 text-[var(--color-text)]"
          >
            <span className="font-editorial-accent font-normal text-[var(--color-primary)]">
              {t.titleHighlight}
            </span>{" "}
            {t.titleRest}
          </motion.h1>

          <motion.p
            variants={{
              hidden: { opacity: 0, y: 14 },
              visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
            }}
            className="type-body mt-5 max-w-lg text-[var(--color-text-body)]"
          >
            {t.subtitle}
          </motion.p>

          <motion.div
            variants={{
              hidden: { opacity: 0, y: 14 },
              visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
            }}
            className="mt-8 flex flex-wrap items-center gap-5"
          >
            <Link
              to={user ? "/dashboard" : "/register"}
              className="type-nav inline-flex items-center gap-2.5 rounded-full bg-[var(--color-primary)] px-7 py-3.5 font-semibold text-white shadow-[0_10px_25px_rgba(143,120,168,0.32)] transition hover:-translate-y-0.5 hover:bg-[var(--color-primary-dark)]"
            >
              <span>{t.ctaPrimary}</span>
              <ArrowRight size={16} />
            </Link>

            <Link
              to="/templates"
              className="type-nav border-b-2 border-[var(--color-text)]/25 pb-0.5 font-semibold text-[var(--color-text)] transition hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
            >
              {t.ctaSecondary}
            </Link>
          </motion.div>
        </motion.div>

        {/* Right Dual Oval Photo Showcase + Floating Pills */}
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.55, delay: 0.08 }}
          className="relative flex items-center justify-center lg:col-span-6 lg:justify-end"
        >
          <div className="relative flex items-end gap-4 sm:gap-6">
            {/* Main Large Oval Frame */}
            <div className="relative">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-2.5 -top-2.5 h-full w-full rounded-full border border-[var(--color-primary)]/45"
              />
              <div className="relative h-[320px] w-[225px] overflow-hidden rounded-full bg-white p-1.5 shadow-[0_24px_55px_rgba(64,55,71,0.12)] sm:h-[390px] sm:w-[275px]">
                <img
                  src={mainImage}
                  alt="LIKHiT DIGITAL luxury wedding stationery"
                  className="h-full w-full rounded-full object-cover"
                />
              </div>

              {/* Floating Top-Right Pill */}
              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="absolute -right-6 top-10 z-20 flex items-center gap-2 rounded-full bg-white py-2 pl-2.5 pr-4 text-xs font-semibold text-[var(--color-text)] shadow-[0_10px_30px_rgba(64,55,71,0.12)] sm:-right-10"
              >
                <span className="grid size-7 place-items-center rounded-full bg-[var(--color-primary)] text-white">
                  <Globe size={13} />
                </span>
                <span>{t.pillTop}</span>
              </motion.div>

              {/* Floating Bottom-Left Pill */}
              <motion.div
                animate={{ y: [0, 6, 0] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut", delay: 0.4 }}
                className="absolute -left-4 bottom-8 z-20 flex items-center gap-2 rounded-full bg-white py-2 pl-2.5 pr-4 text-xs font-semibold text-[var(--color-text)] shadow-[0_10px_30px_rgba(64,55,71,0.12)] sm:-left-10"
              >
                <span className="grid size-7 place-items-center rounded-full bg-[var(--color-gold)] text-white">
                  <CheckCircle2 size={13} />
                </span>
                <span>{t.pillBottom}</span>
              </motion.div>
            </div>

            {/* Secondary Smaller Oval Frame */}
            <div className="relative hidden pb-3 sm:block">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-2 -top-2 h-[220px] w-[155px] rounded-full border border-[var(--color-primary)]/40"
              />
              <div className="relative h-[220px] w-[155px] overflow-hidden rounded-full bg-white p-1.5 shadow-[0_18px_40px_rgba(64,55,71,0.10)]">
                <img
                  src={secondaryImage}
                  alt="Wedding celebration reception"
                  className="h-full w-full rounded-full object-cover"
                />
              </div>
              <span
                aria-hidden="true"
                className="absolute -left-3 bottom-6 size-3.5 rounded-full bg-[var(--color-gold)]"
              />
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

export default HeroSection;
