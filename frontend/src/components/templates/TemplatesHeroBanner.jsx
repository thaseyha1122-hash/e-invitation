import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowRight, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import templateEmeraldPalace from "../../assets/template-emerald-palace.png";
import templateKhmerHeritage from "../../assets/template-khmer-heritage.jpg";
import templateRoyalLavender from "../../assets/template-royal-lavender.jpg";
import templateScratchOfLove from "../../assets/template-scratch-of-love.jpg";

const bannerCopy = {
  en: {
    eyebrow: "Designed for Every Occasion",
    titleBefore: "Find the ",
    titleHighlight: "Perfect Design",
    titleAfter: " for Your Special Moments.",
    description:
      "Explore our curated collection of beautifully crafted digital templates, designed to make every occasion unforgettable.",
    ctaPrimary: "Explore Templates",
    ctaSecondary: "Discover Collections",
    tagline: "Thoughtfully designed. Beautifully delivered.",
  },
  km: {
    eyebrow: "រចនាឡើងសម្រាប់គ្រប់ឱកាសពិសេស",
    titleBefore: "ស្វែងរក ",
    titleHighlight: "គំរូដ៏ល្អឥតខ្ចោះ",
    titleAfter: " សម្រាប់ថ្ងៃពិសេសរបស់អ្នក។",
    description:
      "ស្វែងរកកម្រងសំបុត្រអញ្ជើញឌីជីថលដែលរចនាឡើងយ៉ាងប្រណីត ដើម្បីធ្វើឱ្យគ្រប់កម្មវិធីរបស់អ្នកកាន់តែគួរឱ្យចងចាំ។",
    ctaPrimary: "មើលគំរូទាំងអស់",
    ctaSecondary: "ស្វែងយល់ពីកម្រងរចនា",
    tagline: "រចនាដោយយកចិត្តទុកដាក់។ ផ្ញើជូនដោយភាពប្រណីត។",
  },
};

const PREVIEW_CARDS = [
  {
    id: "royal-lavender",
    to: "/templates/royal-lavender",
    image: templateRoyalLavender,
    label: "Wedding",
    title: "Royal Lavender",
    names: "Sokha & Dara",
    date: "20.12.2026",
    className:
      "left-0 top-6 z-20 w-[56%] max-w-[245px] -rotate-3 sm:left-4 sm:top-8 lg:left-2 lg:w-[235px]",
    floatY: [0, -8, 0],
    duration: 5.5,
  },
  {
    id: "emerald-palace",
    to: "/templates/emerald-palace",
    image: templateEmeraldPalace,
    label: "Traditional",
    title: "Emerald Palace",
    names: "Vanna & Pisey",
    date: "14.01.2027",
    className:
      "right-0 top-0 z-30 w-[60%] max-w-[265px] rotate-2 sm:right-6 sm:top-2 lg:right-4 lg:w-[255px]",
    floatY: [0, 9, 0],
    duration: 6.2,
  },
  {
    id: "khmer-heritage",
    to: "/templates",
    image: templateKhmerHeritage,
    label: "Heritage",
    title: "Khmer Heritage",
    names: "Rithy & Sreymom",
    date: "08.02.2027",
    className:
      "bottom-0 left-[12%] z-10 w-[52%] max-w-[225px] -rotate-1 sm:left-[18%] lg:left-[16%] lg:w-[215px]",
    floatY: [0, -6, 0],
    duration: 6.8,
  },
  {
    id: "scratch-of-love",
    to: "/templates/scratch-of-love",
    image: templateScratchOfLove,
    label: "Celebration",
    title: "Scratch of Love",
    names: "Dara & Kunthea",
    date: "28.03.2027",
    className:
      "bottom-2 right-[6%] z-20 hidden w-[46%] max-w-[205px] rotate-3 sm:block lg:right-[2%] lg:w-[195px]",
    floatY: [0, 7, 0],
    duration: 5.9,
  },
];

function TemplatesHeroBanner({ language = "en", onExplore, onDiscover }) {
  const prefersReduced = useReducedMotion();
  const t = bannerCopy[language] || bannerCopy.en;

  const containerVariants = {
    hidden: {},
    visible: {
      transition: { staggerChildren: prefersReduced ? 0 : 0.08 },
    },
  };

  const itemVariants = {
    hidden: prefersReduced ? { opacity: 1 } : { opacity: 0, y: 18 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: prefersReduced ? 0 : 0.55, ease: [0.22, 1, 0.36, 1] },
    },
  };

  return (
    <section
      aria-label="Templates hero banner"
      className="relative overflow-x-clip border-b border-[var(--color-border)] bg-white"
    >
      {/* Subtle Background Accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 78% 42%, #FFF7F8 0%, rgba(255,247,248,0.5) 36%, rgba(255,255,255,0) 68%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-1/2 hidden h-[520px] w-[520px] -translate-y-1/2 rounded-full border border-[var(--color-primary)]/10 lg:block"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 top-1/2 hidden h-[360px] w-[360px] -translate-y-1/2 rounded-full border border-[var(--color-border)] lg:block"
      />

      <div className="relative mx-auto grid max-w-[1280px] items-center gap-12 px-5 py-10 sm:px-6 sm:py-12 lg:grid-cols-12 lg:gap-10 lg:px-10 lg:py-16">
        {/* Left: Bold Editorial Copy */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={containerVariants}
          className="lg:col-span-6"
        >
          <motion.p
            variants={itemVariants}
            className="type-label inline-flex items-center gap-2.5 uppercase tracking-[0.18em] text-[var(--color-primary)]"
          >
            <span className="h-[2px] w-6 bg-[var(--color-primary)]" aria-hidden="true" />
            <span>{t.eyebrow}</span>
          </motion.p>

          <motion.h1
            variants={itemVariants}
            className="type-hero mt-5 text-balance text-[var(--color-text)]"
          >
            {t.titleBefore}
            <span className="text-[var(--color-primary)]">{t.titleHighlight}</span>
            {t.titleAfter}
          </motion.h1>

          <motion.p
            variants={itemVariants}
            className="type-body mt-5 max-w-xl text-base text-[var(--color-text-muted)] sm:text-lg"
          >
            {t.description}
          </motion.p>

          <motion.div
            variants={itemVariants}
            className="mt-8 flex flex-wrap items-center gap-3.5"
          >
            <button
              type="button"
              onClick={onExplore}
              className="type-nav group inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-md bg-[var(--color-primary)] px-7 py-3 font-semibold text-white transition hover:bg-[var(--color-primary-dark)] sm:w-auto"
            >
              <span>{t.ctaPrimary}</span>
              <ArrowDown
                size={16}
                className="transition-transform duration-200 group-hover:translate-y-0.5"
              />
            </button>

            <button
              type="button"
              onClick={onDiscover}
              className="type-nav group inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-md border border-[var(--color-border)] bg-white px-7 py-3 font-semibold text-[var(--color-text)] transition hover:border-[var(--color-text)] sm:w-auto"
            >
              <span>{t.ctaSecondary}</span>
              <ArrowRight
                size={16}
                className="transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </button>
          </motion.div>

          <motion.div
            variants={itemVariants}
            className="mt-8 inline-flex items-center gap-2.5 border-t border-[var(--color-border)] pt-5 text-sm font-medium text-[var(--color-text-secondary)]"
          >
            <Sparkles size={15} className="shrink-0 text-[var(--color-primary)]" />
            <span>{t.tagline}</span>
          </motion.div>
        </motion.div>

        {/* Right: Layered Floating Digital Invitation Previews */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: prefersReduced ? 0 : 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="relative mx-auto w-full max-w-[540px] lg:col-span-6 lg:max-w-none"
        >
          <div className="relative mx-auto h-[370px] w-full sm:h-[440px] lg:h-[470px]">
            {PREVIEW_CARDS.map((card, index) => (
              <motion.div
                key={card.id}
                animate={
                  prefersReduced
                    ? undefined
                    : { y: card.floatY }
                }
                transition={
                  prefersReduced
                    ? undefined
                    : {
                        duration: card.duration,
                        repeat: Infinity,
                        ease: "easeInOut",
                        delay: index * 0.35,
                      }
                }
                className={`group absolute ${card.className}`}
              >
                <Link
                  to={card.to}
                  aria-label={`Preview ${card.title}`}
                  className="block overflow-hidden rounded-xl border border-[var(--color-border)] bg-white p-2 shadow-[0_20px_48px_rgba(25,25,25,0.12)] transition duration-300 hover:z-40 hover:-translate-y-1.5 hover:rotate-0 hover:border-[var(--color-primary)]/40 hover:shadow-[0_28px_60px_rgba(25,25,25,0.18)]"
                >
                  <div className="relative aspect-[4/5] w-full overflow-hidden rounded-lg bg-[#191919]">
                    <img
                      src={card.image}
                      alt={card.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#191919]/82 via-[#191919]/15 to-transparent" />

                    <span className="absolute left-2.5 top-2.5 rounded-sm bg-white/92 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.14em] text-[var(--color-primary)] backdrop-blur-xs">
                      {card.label}
                    </span>

                    <div className="pointer-events-none absolute inset-x-3 bottom-3 text-center text-white">
                      <p className="font-display text-sm font-bold leading-tight sm:text-base">
                        {card.names}
                      </p>
                      <p className="mt-0.5 text-[10px] tracking-[0.14em] text-white/80">
                        {card.date}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between px-1.5 pb-0.5 pt-2">
                    <span className="truncate text-xs font-bold text-[var(--color-text)]">
                      {card.title}
                    </span>
                    <ArrowRight
                      size={12}
                      className="shrink-0 text-[var(--color-primary)] transition-transform duration-200 group-hover:translate-x-0.5"
                    />
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}

export default TemplatesHeroBanner;
