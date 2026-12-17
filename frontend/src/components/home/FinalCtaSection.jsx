import { motion } from "framer-motion";
import { ArrowRight, Quote, Star } from "lucide-react";
import { Link } from "react-router-dom";
import showcaseCelebration from "../../assets/showcase-celebration.jpg";
import { useAuth } from "../../contexts/AuthContext";
import { useLanguage } from "../../contexts/LanguageContext";
import { usePublicSiteContent } from "../../hooks/usePublicSiteContent";

const copy = {
  en: {
    testimonialsHeading: "What couples",
    testimonialsAccent: "say about us",
    quotes: [
      {
        text: "So easy to share our Khmer and English wedding invitation. Our guests loved the Google Map button and RSVP form!",
        author: "Sokha & Dara",
        role: "Phnom Penh Wedding",
      },
      {
        text: "Keeping track of guests and seats in one place saved us so much stress before our ceremony.",
        author: "Vanna & Pisey",
        role: "Siem Reap Ceremony",
      },
      {
        text: "Clean, fast, and looks great when shared on Telegram and Messenger.",
        author: "Rithy & Sreymom",
        role: "Koh Pich Reception",
      },
    ],
    ctaHeading: "Ready to create your invitation?",
    ctaSub: "Set up your event and customize your invitation in just a few minutes.",
    ctaBtn: "Get Started",
  },
  km: {
    testimonialsHeading: "មតិយោបល់ពី",
    testimonialsAccent: "អតិថិជនរបស់យើង",
    quotes: [
      {
        text: "EVORA ធ្វើឱ្យការផ្ញើលិខិតអញ្ជើញជាភាសាខ្មែរ និងអង់គ្លេសមានភាពងាយស្រួល។ ភ្ញៀវចូលចិត្តផែនទី និង RSVP ខ្លាំងណាស់!",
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
    language === "en"
      ? {
          ...base,
          ctaHeading: siteContent.ctaHeading || base.ctaHeading,
          ctaSub: siteContent.ctaSub || base.ctaSub,
          ctaBtn: siteContent.ctaBtn || base.ctaBtn,
        }
      : base;

  return (
    <section className="bg-white pt-16 md:pt-24">
      {/* Testimonials Row */}
      <div className="mx-auto max-w-7xl px-5 pb-20 lg:px-8">
        <div className="flex flex-col items-center text-center">
          <span className="grid size-11 place-items-center rounded-2xl bg-[var(--color-soft-lavender)] text-[var(--color-primary)]">
            <Quote size={18} />
          </span>
          <h2 className="type-section mt-4 text-[var(--color-text)]">
            {t.testimonialsHeading}{" "}
            <span className="font-editorial-accent font-normal text-[var(--color-primary)]">
              {t.testimonialsAccent}
            </span>
          </h2>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {t.quotes.map((item, idx) => (
            <motion.article
              key={item.author}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.45, delay: idx * 0.08 }}
              className="flex flex-col justify-between rounded-3xl border border-[var(--color-border)] bg-white p-7 shadow-[0_10px_30px_rgba(48,36,58,0.04)] transition duration-300 hover:-translate-y-1 hover:border-[var(--color-secondary)] hover:shadow-[0_18px_45px_rgba(48,36,58,0.08)]"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1 text-[var(--color-gold)]">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star key={n} size={13} className="fill-current" />
                    ))}
                  </div>
                  <span className="grid size-8 place-items-center rounded-full bg-[var(--color-soft-lavender)] text-[var(--color-primary)]">
                    <Quote size={13} />
                  </span>
                </div>
                <p className="type-body mt-5 leading-relaxed text-[var(--color-text-body)]">
                  &ldquo;{item.text}&rdquo;
                </p>
              </div>

              <div className="mt-6 flex items-center gap-3 border-t border-[var(--color-border)] pt-4">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#8F78A8] to-[#76539A] text-xs font-bold text-white">
                  {item.author.charAt(0)}
                </span>
                <div>
                  <p className="text-xs font-bold text-[var(--color-text)]">{item.author}</p>
                  <p className="text-[11px] text-[var(--color-text-muted)]">{item.role}</p>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>

      {/* Clean Light Banner CTA */}
      <div className="mx-auto max-w-7xl px-5 pb-16 lg:px-8">
        <div className="grid items-center gap-8 overflow-hidden rounded-3xl border border-[var(--color-border)] bg-[#F7F4FA] p-6 shadow-[0_16px_45px_rgba(64,55,71,0.06)] sm:p-10 lg:grid-cols-12 lg:p-12">
          <div className="lg:col-span-7">
            <h2 className="type-section text-[var(--color-text)]">{t.ctaHeading}</h2>
            <p className="type-body mt-3 max-w-xl text-[var(--color-text-body)]">{t.ctaSub}</p>
            <Link
              to={user ? "/dashboard" : "/register"}
              className="type-nav mt-7 inline-flex items-center gap-2 rounded-full bg-[var(--color-primary)] px-7 py-3.5 font-semibold text-white shadow-[0_10px_25px_rgba(143,120,168,0.28)] transition hover:bg-[var(--color-primary-dark)]"
            >
              {t.ctaBtn} <ArrowRight size={16} />
            </Link>
          </div>

          <div className="lg:col-span-5">
            <img
              src={siteContent.ctaImage || showcaseCelebration}
              alt="Luxury wedding reception"
              className="aspect-[16/10] w-full rounded-2xl object-cover shadow-sm"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

export default FinalCtaSection;
