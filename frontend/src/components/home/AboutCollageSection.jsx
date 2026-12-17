import { motion } from "framer-motion";
import { ArrowRight, Star } from "lucide-react";
import { Link } from "react-router-dom";
import heroEditorial from "../../assets/hero-editorial.jpg";
import showcaseCelebration from "../../assets/showcase-celebration.jpg";
import { useLanguage } from "../../contexts/LanguageContext";
import { usePublicSiteContent } from "../../hooks/usePublicSiteContent";

const copy = {
  en: {
    headingTop: "Made for real",
    headingAccent: "celebrations",
    body: "Planning a wedding or family party is busy enough. EVORA helps you share event details, Google Maps directions, and RSVP forms in one clean link—no design skills needed.",
    author: "LIKHiT DIGITAL · Phnom Penh, Cambodia",
    cta: "Browse Templates",
    quote:
      "\"Our guests loved how easy it was to open the invitation on Telegram, check the map, and confirm their seats.\"",
    reviewer: "Sokha & Dara · Phnom Penh",
  },
  km: {
    headingTop: "រចនាឡើងសម្រាប់",
    headingAccent: "ថ្ងៃពិសេសទំនើប",
    body: "យើងជួយឱ្យគូស្វាមីភរិយា និងគ្រួសាររៀបចំលិខិតអញ្ជើញឌីជីថលប្រកបដោយភាពប្រណីត។ មិនថាពិធីមង្គលការប្រពៃណី ឬពិធីជប់លៀងតូចៗ EVORA រួមបញ្ចូលភាពស្រស់ស្អាត និងភាពងាយស្រួល។",
    author: "DigitX Technology · រាជធានីភ្នំពេញ",
    cta: "ស្វែងរកគំរូ",
    quote:
      "\"នេះជាសំបុត្រអញ្ជើញឌីជីថលដ៏ស្រស់ស្អាតបំផុត។ EVORA ជួយឱ្យការអញ្ជើញភ្ញៀវរបស់យើងមានភាពងាយស្រួលបំផុត។\"",
    reviewer: "សុខា និង តារា · ភ្នំពេញ",
  },
};

function AboutCollageSection() {
  const { language } = useLanguage();
  const base = copy[language] || copy.en;
  const siteContent = usePublicSiteContent();
  const t =
    language === "en"
      ? {
          ...base,
          headingTop: siteContent.aboutHeadingTop || base.headingTop,
          headingAccent: siteContent.aboutHeadingAccent || base.headingAccent,
          body: siteContent.aboutBody || base.body,
          quote: siteContent.aboutQuote || base.quote,
        }
      : base;
  const img1 = siteContent.aboutImage1 || showcaseCelebration;
  const img2 = siteContent.aboutImage2 || heroEditorial;

  return (
    <section className="bg-white py-16 md:py-24">
      <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 lg:grid-cols-12 lg:px-8">
        {/* Left 2-Photo Collage + Overlapping Review Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6 }}
          className="relative lg:col-span-6"
        >
          <div className="grid grid-cols-2 gap-4">
            <img
              src={img1}
              alt="Wedding banquet table"
              className="aspect-[4/5] w-full object-cover shadow-sm"
            />
            <img
              src={img2}
              alt="Ivory invitation stationery"
              className="mt-8 aspect-[4/5] w-full object-cover shadow-sm"
            />
          </div>

          <div className="relative z-10 mx-auto -mt-12 w-[90%] border border-[var(--color-border)] bg-white p-5 shadow-[0_20px_50px_rgba(48,36,58,0.1)] sm:ml-auto sm:mr-4 sm:w-80">
            <p className="text-xs leading-6 text-[var(--color-text-body)]">{t.quote}</p>
            <div className="mt-3 flex items-center justify-between border-t border-[var(--color-border)] pt-3">
              <span className="text-[11px] font-semibold text-[var(--color-text)]">{t.reviewer}</span>
              <span className="flex items-center gap-0.5 text-[var(--color-gold)]">
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star key={n} size={11} className="fill-current" />
                ))}
              </span>
            </div>
          </div>
        </motion.div>

        {/* Right Copy Block */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="lg:col-span-5 lg:col-start-8"
        >
          <h2 className="type-section text-[var(--color-text)]">
            {t.headingTop}
            <br />
            <span className="text-[var(--color-primary)]">{t.headingAccent}</span>
          </h2>
          <p className="type-body mt-5 text-[var(--color-text-body)]">{t.body}</p>
          <p className="type-label mt-6 text-[var(--color-text)]">{t.author}</p>
          <Link
            to="/templates"
            className="type-nav mt-6 inline-flex items-center gap-2 rounded-sm bg-[var(--color-gold)] px-6 py-3 font-semibold text-[var(--color-text)] hover:bg-[var(--color-text)] hover:text-white"
          >
            {t.cta} <ArrowRight size={15} />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}

export default AboutCollageSection;
