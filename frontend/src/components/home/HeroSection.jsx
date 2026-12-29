import { motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, CheckCircle2, Globe } from "lucide-react";
import { Link } from "react-router-dom";
import heroEditorial from "../../assets/hero-editorial.jpg";
import showcaseCelebration from "../../assets/showcase-celebration.jpg";
import { useAuth } from "../../contexts/AuthContext";
import { useLanguage } from "../../contexts/LanguageContext";
import { usePublicSiteContent } from "../../hooks/usePublicSiteContent";

const heroCopy = {
  en: {
    badge: "Digital Invitations for Cambodia",
    titleHighlight: "Modern",
    titleRest: "Digital Invitations Built for Real Events",
    subtitle:
      "Create your bilingual Khmer or English invitation in minutes. Share one fast link with guests and track every RSVP in real time.",
    ctaPrimary: "Create Invitation",
    ctaSecondary: "Explore Templates",
    pillTop: "Khmer & English",
    pillBottom: "Live Guest RSVPs",
  },
  km: {
    badge: "សំបុត្រអញ្ជើញឌីជីថលសម្រាប់កម្ពុជា",
    titleHighlight: "សំបុត្រអញ្ជើញ",
    titleRest: "ឌីជីថលទំនើប និងងាយស្រួលប្រើ",
    subtitle:
      "បង្កើតសំបុត្រអញ្ជើញជាភាសាខ្មែរ ឬអង់គ្លេសក្នុងប៉ុន្មាននាទី។ ផ្ញើតំណភ្ជាប់តែមួយទៅកាន់ភ្ញៀវ និងតាមដានការចូលរួមបានភ្លាមៗ។",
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
  const isReversed = siteContent.sectionLayouts?.hero === "reversed";

  const t =
    language === "km"
      ? {
          ...base,
          badge: siteContent.heroBadgeKm || base.badge,
          titleHighlight: siteContent.heroTitleHighlightKm || base.titleHighlight,
          titleRest: siteContent.heroTitleRestKm || base.titleRest,
          subtitle: siteContent.heroSubtitleKm || base.subtitle,
          ctaPrimary: siteContent.heroCtaKm || base.ctaPrimary,
        }
      : {
          ...base,
          badge: siteContent.heroBadge || base.badge,
          titleHighlight: siteContent.heroTitleHighlight || base.titleHighlight,
          titleRest: siteContent.heroTitleRest || base.titleRest,
          subtitle: siteContent.heroSubtitle || base.subtitle,
          ctaPrimary: siteContent.heroCta || base.ctaPrimary,
        };

  return (
    <section
      id="home"
      className="relative overflow-hidden border-b border-[var(--color-border)] bg-white py-10 sm:py-12 lg:py-14"
    >
      {/* Subtle architectural grid background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage:
            "linear-gradient(to right, #E5E7EB 1px, transparent 1px), linear-gradient(to bottom, #E5E7EB 1px, transparent 1px)",
          backgroundSize: "64px 64px",
          maskImage: "radial-gradient(ellipse at 70% 40%, black 20%, transparent 72%)",
          WebkitMaskImage: "radial-gradient(ellipse at 70% 40%, black 20%, transparent 72%)",
        }}
      />

      <div className="relative mx-auto grid max-w-[1280px] items-center gap-12 px-5 lg:grid-cols-12 lg:gap-12 lg:px-8">
        {/* Left Copy Column */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={{
            hidden: {},
            visible: { transition: { staggerChildren: 0.07 } },
          }}
          className={`lg:col-span-6 ${isReversed ? "lg:order-2" : ""}`}
        >
          <motion.div
            variants={{
              hidden: { opacity: 0, y: 10 },
              visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } },
            }}
            className="type-label inline-flex items-center gap-2.5 uppercase tracking-[0.16em] text-[var(--color-primary)]"
          >
            <span className="h-[2px] w-6 bg-[var(--color-primary)]" aria-hidden="true" />
            <span>{t.badge}</span>
          </motion.div>

          <motion.h1
            variants={{
              hidden: { opacity: 0, y: 16 },
              visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
            }}
            className="type-hero mt-6 text-[var(--color-text)]"
          >
            <span className="text-[var(--color-primary)]">{t.titleHighlight}</span>{" "}
            {t.titleRest}
          </motion.h1>

          <motion.p
            variants={{
              hidden: { opacity: 0, y: 12 },
              visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: "easeOut" } },
            }}
            className="type-body mt-5 max-w-lg text-lg text-[var(--color-text-muted)]"
          >
            {t.subtitle}
          </motion.p>

          <motion.div
            variants={{
              hidden: { opacity: 0, y: 12 },
              visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: "easeOut" } },
            }}
            className="mt-8 flex flex-wrap items-center gap-3.5"
          >
            <Link
              to={user ? "/dashboard" : "/register"}
              className="type-nav group inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-md bg-[var(--color-primary)] px-7 py-3 font-semibold text-white transition hover:bg-[var(--color-primary-dark)] sm:w-auto"
            >
              <span>{t.ctaPrimary}</span>
              <ArrowRight
                size={16}
                className="transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </Link>

            <Link
              to="/templates"
              className="type-nav group inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-md border border-[var(--color-border)] bg-white px-7 py-3 font-semibold text-[var(--color-text)] transition hover:border-[var(--color-text)] sm:w-auto"
            >
              <span>{t.ctaSecondary}</span>
              <ArrowUpRight
                size={16}
                className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </Link>
          </motion.div>

          {/* Clean Feature Strip */}
          <motion.div
            variants={{
              hidden: { opacity: 0 },
              visible: { opacity: 1, transition: { duration: 0.5, delay: 0.2 } },
            }}
            className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-[var(--color-border)] pt-6 text-sm font-medium text-[var(--color-text-secondary)]"
          >
            <span className="inline-flex items-center gap-2">
              <Globe size={16} className="text-[var(--color-primary)]" />
              <span>{t.pillTop}</span>
            </span>
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 size={16} className="text-[var(--color-primary)]" />
              <span>{t.pillBottom}</span>
            </span>
          </motion.div>
        </motion.div>

        {/* Right Modern Layered Visual Showcase */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.08 }}
          className={`relative lg:col-span-6 ${isReversed ? "lg:order-1" : ""}`}
        >
          <div className="relative mx-auto grid max-w-[540px] grid-cols-12 items-end gap-4">
            <div className="relative col-span-8">
              <div
                aria-hidden="true"
                className="absolute -right-3 -top-3 h-full w-full rounded-lg border-2 border-[var(--color-primary)]/25"
              />
              <div
                aria-hidden="true"
                className="absolute -bottom-3 -left-3 h-20 w-20 rounded-bl-lg bg-[var(--color-accent)]"
              />
              <div className="relative overflow-hidden rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-muted)]">
                <img
                  src={mainImage}
                  alt="Likhit Digital invitation preview"
                  className="aspect-[4/5] w-full object-cover"
                />
              </div>
            </div>

            <div className="col-span-4 space-y-4">
              <div className="overflow-hidden rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-muted)]">
                <img
                  src={secondaryImage}
                  alt="Event celebration preview"
                  className="aspect-[4/5] w-full object-cover"
                />
              </div>
              <div className="rounded-lg border border-[var(--color-border)] bg-[#191919] p-4 text-white">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--color-primary)]">
                  Live RSVP
                </p>
                <p className="mt-1 text-sm font-semibold leading-snug">
                  Mobile-ready links for every guest
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

export default HeroSection;
