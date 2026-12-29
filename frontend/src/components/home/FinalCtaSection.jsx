import { motion } from "framer-motion";
import { ArrowRight, Star } from "lucide-react";
import { Link } from "react-router-dom";
import showcaseCelebration from "../../assets/showcase-celebration.jpg";
import { useAuth } from "../../contexts/AuthContext";
import { useLanguage } from "../../contexts/LanguageContext";
import { usePublicSiteContent } from "../../hooks/usePublicSiteContent";

const copy = {
  en: {
    eyebrow: "Testimonials",
    testimonialsHeading: "What couples",
    testimonialsAccent: "say about us",
    quotes: [
      {
        text: "So easy to share our Khmer and English wedding invitation. Our guests loved the Google Map button and RSVP form.",
        author: "Sokha & Dara",
        role: "Phnom Penh Wedding",
      },
      {
        text: "Keeping track of guests and seats in one place saved us so much stress before our ceremony.",
        author: "Vanna & Pisey",
        role: "Siem Reap Ceremony",
      },
      {
        text: "Clean, fast, and looks sharp when shared on Telegram and Messenger.",
        author: "Rithy & Sreymom",
        role: "Koh Pich Reception",
      },
    ],
    ctaEyebrow: "Get Started",
    ctaHeading: "Ready to create your invitation?",
    ctaSub: "Set up your event and customize your invitation in just a few minutes.",
    ctaBtn: "Create Invitation",
  },
  km: {
    eyebrow: "មតិអតិថិជន",
    testimonialsHeading: "មតិយោបល់ពី",
    testimonialsAccent: "អតិថិជនរបស់យើង",
    quotes: [
      {
        text: "Likhit Digital ធ្វើឱ្យការផ្ញើលិខិតអញ្ជើញជាភាសាខ្មែរ និងអង់គ្លេសមានភាពងាយស្រួល។ ភ្ញៀវចូលចិត្តផែនទី និង RSVP ខ្លាំងណាស់!",
        author: "សុខា និង តារា",
        role: "ពិធីមង្គលការ ភ្នំពេញ",
      },
      {
        text: "ការគ្រប់គ្រងបញ្ជីភ្ញៀវក្នុងផ្ទាំងគ្រប់គ្រងតែមួយជួយសន្សំពេលវេលារបស់យើងបានច្រើនណាស់។",
        author: "វណ្ណា និង ពិសី",
        role: "ពិធីមង្គលការ សៀមរាប",
      },
      {
        text: "ស្អាត ទំនើប និងងាយស្រួលផ្ញើតាម Telegram និង Messenger។",
        author: "រិទ្ធី និង ស្រីមុំ",
        role: "ពិធីជប់លៀង កោះពេជ្រ",
      },
    ],
    ctaEyebrow: "ចាប់ផ្តើម",
    ctaHeading: "តោះចាប់ផ្តើមបង្កើតថ្ងៃពិសេសជាមួយគ្នា",
    ctaSub: "ចាប់ផ្តើមរចនាលិខិតអញ្ជើញឌីជីថលរបស់អ្នកក្នុងប៉ុន្មាននាទី។",
    ctaBtn: "បង្កើតសំបុត្រអញ្ជើញ",
  },
};

function FinalCtaSection() {
  const { user } = useAuth();
  const { language } = useLanguage();
  const base = copy[language] || copy.en;
  const siteContent = usePublicSiteContent();
  const t =
    language === "km"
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

        <div className="mt-8 grid gap-6 md:grid-cols-3 lg:mt-10">
          {t.quotes.map((item, idx) => (
            <motion.article
              key={item.author}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.45, delay: idx * 0.07 }}
              className="flex flex-col justify-between rounded-lg border border-[var(--color-border)] bg-white p-7"
            >
              <div>
                <div className="flex items-center gap-1 text-[var(--color-primary)]">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star key={n} size={13} className="fill-current" />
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
                <div>
                  <p className="text-sm font-bold text-[var(--color-text)]">{item.author}</p>
                  <p className="text-xs text-[var(--color-text-muted)]">{item.role}</p>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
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
