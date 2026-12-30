import { motion } from "framer-motion";
import { ArrowRight, ChevronLeft, ChevronRight, Star } from "lucide-react";
import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import showcaseCelebration from "../../assets/showcase-celebration.jpg";
import { DEFAULT_TESTIMONIALS } from "../../config/publicSiteConfig";
import { useAuth } from "../../contexts/AuthContext";
import { useLanguage } from "../../contexts/LanguageContext";
import { usePublicSiteContent } from "../../hooks/usePublicSiteContent";

const copy = {
  en: {
    eyebrow: "Testimonials",
    testimonialsHeading: "What couples",
    testimonialsAccent: "say about us",
    ctaEyebrow: "Get Started",
    ctaHeading: "Ready to create your invitation?",
    ctaSub: "Set up your event and customize your invitation in just a few minutes.",
    ctaBtn: "Create Invitation",
    prevLabel: "Previous testimonial",
    nextLabel: "Next testimonial",
  },
  km: {
    eyebrow: "មតិអតិថិជន",
    testimonialsHeading: "មតិយោបល់ពី",
    testimonialsAccent: "អតិថិជនរបស់យើង",
    ctaEyebrow: "ចាប់ផ្តើម",
    ctaHeading: "តោះចាប់ផ្តើមបង្កើតថ្ងៃពិសេសជាមួយគ្នា",
    ctaSub: "ចាប់ផ្តើមរចនាលិខិតអញ្ជើញឌីជីថលរបស់អ្នកក្នុងប៉ុន្មាននាទី។",
    ctaBtn: "បង្កើតសំបុត្រអញ្ជើញ",
    prevLabel: "មតិមុន",
    nextLabel: "មតិបន្ទាប់",
  },
};

function FinalCtaSection() {
  const { user } = useAuth();
  const { language } = useLanguage();
  const base = copy[language] || copy.en;
  const siteContent = usePublicSiteContent();
  const isKm = language === "km";

  const scrollRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const rawTestimonials =
    Array.isArray(siteContent.testimonials) && siteContent.testimonials.length > 0
      ? siteContent.testimonials
      : DEFAULT_TESTIMONIALS;

  const quotes = rawTestimonials.map((item, idx) => ({
    id: item.id || `testimonial-${idx}`,
    rating: Math.max(1, Math.min(5, Number(item.rating) || 5)),
    text: (isKm ? item.textKm || item.text : item.text || item.textKm) || "",
    author: (isKm ? item.authorKm || item.author : item.author || item.authorKm) || "Guest",
    role: (isKm ? item.roleKm || item.role : item.role || item.roleKm) || "",
  }));

  const t = isKm
    ? {
        ...base,
        testimonialsHeading: siteContent.testimonialsHeadingKm || base.testimonialsHeading,
        testimonialsAccent: siteContent.testimonialsAccentKm || base.testimonialsAccent,
        ctaHeading: siteContent.ctaHeadingKm || base.ctaHeading,
        ctaSub: siteContent.ctaSubKm || base.ctaSub,
        ctaBtn: siteContent.ctaBtnKm || base.ctaBtn,
      }
    : {
        ...base,
        testimonialsHeading: siteContent.testimonialsHeading || base.testimonialsHeading,
        testimonialsAccent: siteContent.testimonialsAccent || base.testimonialsAccent,
        ctaHeading: siteContent.ctaHeading || base.ctaHeading,
        ctaSub: siteContent.ctaSub || base.ctaSub,
        ctaBtn: siteContent.ctaBtn || base.ctaBtn,
      };

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el || quotes.length === 0) return;
    const card = el.firstElementChild;
    const step = card ? card.getBoundingClientRect().width + 16 : el.clientWidth;
    if (!step) return;
    const next = Math.round(el.scrollLeft / step);
    setActiveIndex(Math.max(0, Math.min(quotes.length - 1, next)));
  };

  const scrollToIndex = (index) => {
    const el = scrollRef.current;
    if (!el || quotes.length === 0) return;
    const clamped = Math.max(0, Math.min(quotes.length - 1, index));
    const targetCard = el.children[clamped];
    if (targetCard) {
      el.scrollTo({ left: targetCard.offsetLeft - el.offsetLeft, behavior: "smooth" });
    }
    setActiveIndex(clamped);
  };

  return (
    <section className="bg-[var(--color-surface-muted)] py-10 sm:py-12 lg:py-14">
      {/* Testimonials */}
      <div className="mx-auto max-w-[1280px] px-5 lg:px-8">
        <div className="text-center">
          <p className="type-label inline-flex items-center gap-2.5 uppercase tracking-[0.16em] text-[var(--color-primary)]">
            <span className="h-[2px] w-5 bg-[var(--color-primary)]" aria-hidden="true" />
            <span>{t.eyebrow}</span>
          </p>
          <h2 className="type-section mt-4 text-[var(--color-text)]">
            {t.testimonialsHeading}{" "}
            <span className="text-[var(--color-primary)]">{t.testimonialsAccent}</span>
          </h2>
        </div>

        {/* Mobile: horizontal swipe carousel | Desktop (md+): 3-column grid */}
        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className="-mx-5 mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible md:px-0 md:pb-0 lg:mt-10"
        >
          {quotes.map((item, idx) => (
            <motion.article
              key={item.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.45, delay: Math.min(idx * 0.07, 0.21) }}
              className="flex w-[86%] shrink-0 snap-center flex-col justify-between rounded-lg border border-[var(--color-border)] bg-white p-6 sm:w-[70%] md:w-auto md:p-7"
            >
              <div>
                <div className="flex items-center gap-1 text-[var(--color-primary)]">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star
                      key={n}
                      size={13}
                      className={n <= item.rating ? "fill-current" : "opacity-25"}
                    />
                  ))}
                </div>
                <p className="type-body mt-5 text-[15px] leading-relaxed text-[var(--color-text)]">
                  &ldquo;{item.text}&rdquo;
                </p>
              </div>

              <div className="mt-6 flex items-center gap-3 border-t border-[var(--color-border)] pt-4">
                <span className="grid size-9 shrink-0 place-items-center rounded-md bg-[#191919] text-xs font-bold text-white">
                  {item.author.charAt(0)}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-[var(--color-text)]">{item.author}</p>
                  {item.role && (
                    <p className="truncate text-xs text-[var(--color-text-muted)]">{item.role}</p>
                  )}
                </div>
              </div>
            </motion.article>
          ))}
        </div>

        {/* Mobile slide controls */}
        {quotes.length > 1 && (
          <div className="mt-4 flex items-center justify-center gap-3 md:hidden">
            <button
              type="button"
              onClick={() => scrollToIndex(activeIndex - 1)}
              disabled={activeIndex === 0}
              aria-label={t.prevLabel}
              className="grid size-9 place-items-center rounded-full border border-[var(--color-border)] bg-white text-[var(--color-text)] shadow-xs transition hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] disabled:opacity-40"
            >
              <ChevronLeft size={16} />
            </button>

            <div className="flex items-center gap-1.5" role="tablist" aria-label="Testimonials">
              {quotes.map((item, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`${idx + 1} / ${quotes.length}`}
                    onClick={() => scrollToIndex(idx)}
                    className={`h-2 rounded-full transition-all ${
                      isActive
                        ? "w-6 bg-[var(--color-primary)]"
                        : "w-2 bg-[var(--color-border)] hover:bg-[var(--color-primary)]/40"
                    }`}
                  />
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => scrollToIndex(activeIndex + 1)}
              disabled={activeIndex === quotes.length - 1}
              aria-label={t.nextLabel}
              className="grid size-9 place-items-center rounded-full border border-[var(--color-border)] bg-white text-[var(--color-text)] shadow-xs transition hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] disabled:opacity-40"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        )}
      </div>

      {/* High-Contrast CTA Banner */}
      <div className="mx-auto mt-10 max-w-[1280px] px-5 lg:mt-12 lg:px-8">
        <div className="grid items-center gap-10 overflow-hidden rounded-lg bg-[#191919] p-8 text-white sm:p-10 lg:grid-cols-12 lg:p-14">
          <div className="lg:col-span-7">
            <p className="type-label inline-flex rounded-sm bg-[var(--color-primary)] px-3 py-1 uppercase tracking-[0.14em] text-white">
              {t.ctaEyebrow}
            </p>
            <h2 className="type-section mt-4 text-white">{t.ctaHeading}</h2>
            <p className="type-body mt-3 max-w-xl text-white/75">{t.ctaSub}</p>
            <Link
              to={user ? "/dashboard" : "/register"}
              className="type-nav mt-8 inline-flex min-h-[48px] items-center gap-2 rounded-md bg-[var(--color-primary)] px-7 py-3 font-semibold text-white transition hover:bg-[var(--color-primary-dark)]"
            >
              <span>{t.ctaBtn}</span>
              <ArrowRight size={16} />
            </Link>
          </div>

          <div className="lg:col-span-5">
            <img
              src={siteContent.ctaImage || showcaseCelebration}
              alt="Event celebration"
              className="aspect-[16/10] w-full rounded-md border border-white/10 object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

export default FinalCtaSection;
