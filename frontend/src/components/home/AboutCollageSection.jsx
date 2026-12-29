import { motion } from "framer-motion";
import { ArrowRight, Star } from "lucide-react";
import { Link } from "react-router-dom";
import heroEditorial from "../../assets/hero-editorial.jpg";
import showcaseCelebration from "../../assets/showcase-celebration.jpg";
import { useLanguage } from "../../contexts/LanguageContext";
import { usePublicSiteContent } from "../../hooks/usePublicSiteContent";

const copy = {
  en: {
    eyebrow: "About Likhit Digital",
    headingTop: "Built for real",
    headingAccent: "celebrations",
    body: "Planning a wedding or family event is busy enough. Likhit Digital brings your bilingual invitation, ceremony schedule, Google Maps directions, and RSVP forms together in one fast link.",
    author: "Likhit Digital · Simple Way Digital Solution · Phnom Penh",
    cta: "Browse Templates",
    quote:
      "\"Our guests loved how fast it was to open the invitation on Telegram, check the map, and confirm their seats.\"",
    reviewer: "Sokha & Dara · Phnom Penh",
  },
  km: {
    eyebrow: "អំពី Likhit Digital",
    headingTop: "រចនាឡើងសម្រាប់",
    headingAccent: "ថ្ងៃពិសេសទំនើប",
    body: "យើងជួយឱ្យគូស្វាមីភរិយា និងគ្រួសាររៀបចំលិខិតអញ្ជើញឌីជីថលប្រកបដោយភាពទំនើប និងងាយស្រួល។ រួមបញ្ចូលទាំងភាសាខ្មែរ អង់គ្លេស ផែនទី និង RSVP ក្នុងតំណភ្ជាប់តែមួយ។",
    author: "Likhit Digital · Simple Way Digital Solution · រាជធានីភ្នំពេញ",
    cta: "ស្វែងរកគំរូ",
    quote:
      "\"នេះជាសំបុត្រអញ្ជើញឌីជីថលដ៏ស្រស់ស្អាតបំផុត។ ជួយឱ្យការអញ្ជើញភ្ញៀវរបស់យើងមានភាពងាយស្រួលបំផុត។\"",
    reviewer: "សុខា និង តារា · ភ្នំពេញ",
  },
};

function AboutCollageSection() {
  const { language } = useLanguage();
  const base = copy[language] || copy.en;
  const siteContent = usePublicSiteContent();
  const t =
    language === "km"
      ? {
          ...base,
          headingTop: siteContent.aboutHeadingTopKm || base.headingTop,
          headingAccent: siteContent.aboutHeadingAccentKm || base.headingAccent,
          body: siteContent.aboutBodyKm || base.body,
          quote: siteContent.aboutQuoteKm || base.quote,
        }
      : {
          ...base,
          headingTop: siteContent.aboutHeadingTop || base.headingTop,
          headingAccent: siteContent.aboutHeadingAccent || base.headingAccent,
          body: siteContent.aboutBody || base.body,
          quote: siteContent.aboutQuote || base.quote,
        };
  const img1 = siteContent.aboutImage1 || showcaseCelebration;
  const img2 = siteContent.aboutImage2 || heroEditorial;

  return (
    <section className="border-b border-[var(--color-border)] bg-[var(--color-surface-muted)] py-10 sm:py-12 lg:py-14">
      <div className="mx-auto grid max-w-[1280px] items-center gap-14 px-5 lg:grid-cols-12 lg:px-8">
        {/* Left 2-Photo Grid + Quote Card */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.5 }}
          className="relative lg:col-span-6"
        >
          <div className="grid grid-cols-2 gap-4">
            <img
              src={img1}
              alt="Event celebration banquet"
              className="aspect-[4/5] w-full rounded-lg border border-[var(--color-border)] object-cover"
            />
            <img
              src={img2}
              alt="Digital invitation showcase"
              className="mt-8 aspect-[4/5] w-full rounded-lg border border-[var(--color-border)] object-cover"
            />
          </div>

          <div className="relative z-10 mx-auto -mt-10 w-[92%] rounded-lg border border-[var(--color-border)] bg-white p-5 shadow-[0_12px_32px_rgba(25,25,25,0.08)] sm:ml-auto sm:mr-4 sm:w-80">
            <p className="text-sm leading-relaxed text-[var(--color-text)]">{t.quote}</p>
            <div className="mt-4 flex items-center justify-between border-t border-[var(--color-border)] pt-3">
              <span className="text-xs font-semibold text-[var(--color-text-muted)]">
                {t.reviewer}
              </span>
              <span className="flex items-center gap-0.5 text-[var(--color-primary)]">
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star key={n} size={12} className="fill-current" />
                ))}
              </span>
            </div>
          </div>
        </motion.div>

        {/* Right Copy Block */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.5, delay: 0.08 }}
          className="lg:col-span-5 lg:col-start-8"
        >
          <p className="type-label inline-flex items-center gap-2.5 uppercase tracking-[0.16em] text-[var(--color-primary)]">
            <span className="h-[2px] w-5 bg-[var(--color-primary)]" aria-hidden="true" />
            <span>{t.eyebrow}</span>
          </p>
          <h2 className="type-section mt-4 text-[var(--color-text)]">
            {t.headingTop}{" "}
            <span className="text-[var(--color-primary)]">{t.headingAccent}</span>
          </h2>
          <p className="type-body mt-5 text-[var(--color-text-muted)]">{t.body}</p>
          <p className="type-label mt-6 uppercase tracking-[0.1em] text-[var(--color-text-secondary)]">
            {t.author}
          </p>
          <Link
            to="/templates"
            className="type-nav mt-7 inline-flex min-h-[46px] items-center gap-2 rounded-md bg-[var(--color-text)] px-6 py-2.5 font-semibold text-white transition hover:bg-[var(--color-primary)]"
          >
            <span>{t.cta}</span>
            <ArrowRight size={15} />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}

export default AboutCollageSection;
