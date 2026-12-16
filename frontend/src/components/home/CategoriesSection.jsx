import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import occasionBirthday from "../../assets/occasion-birthday.jpg";
import occasionEngagement from "../../assets/occasion-engagement.jpg";
import showcaseCelebration from "../../assets/showcase-celebration.jpg";
import { useLanguage } from "../../contexts/LanguageContext";
import { usePublicSiteContent } from "../../hooks/usePublicSiteContent";

const copy = {
  en: {
    headingTop: "Invitations for",
    headingAccent: "every event",
    body: "From traditional Khmer weddings to engagement parties and birthdays, pick a style that fits your day.",
    cta: "See All Events",
    cards: [
      { title: "Weddings", count: "Traditional & Modern", slug: "wedding", image: showcaseCelebration },
      { title: "Engagements", count: "Intimate Ceremonies", slug: "engagement", image: occasionEngagement },
      { title: "Birthdays & Galas", count: "Parties & Milestones", slug: "birthday", image: occasionBirthday },
    ],
  },
  km: {
    headingTop: "សម្រាប់គ្រប់កម្មវិធី",
    headingAccent: "ទូទាំងប្រទេសកម្ពុជា",
    body: "ចាប់ពីពិធីមង្គលការប្រពៃណីខ្មែរ រហូតដល់ពិធីភ្ជាប់ពាក្យ និងខួបកំណើត យើងមានគំរូស្អាតៗសម្រាប់គ្រប់ឱកាស។",
    cta: "មើលកម្មវិធីទាំងអស់",
    cards: [
      { title: "មង្គលការ", count: "ប្រពៃណី និង ទំនើប", slug: "wedding", image: showcaseCelebration },
      { title: "ភ្ជាប់ពាក្យ", count: "ពិធីចងសម្ព័ន្ធមេត្រី", slug: "engagement", image: occasionEngagement },
      { title: "ខួបកំណើត និង ជប់លៀង", count: "កម្មវិធីអបអរសាទរ", slug: "birthday", image: occasionBirthday },
    ],
  },
};

function CategoriesSection() {
  const { language } = useLanguage();
  const base = copy[language] || copy.en;
  const siteContent = usePublicSiteContent();
  const imageOverrides = {
    wedding: siteContent.occasionWeddingImage,
    engagement: siteContent.occasionEngagementImage,
    birthday: siteContent.occasionBirthdayImage,
  };
  const t = {
    ...base,
    headingTop:
      language === "en" && siteContent.categoriesHeadingTop
        ? siteContent.categoriesHeadingTop
        : base.headingTop,
    headingAccent:
      language === "en" && siteContent.categoriesHeadingAccent
        ? siteContent.categoriesHeadingAccent
        : base.headingAccent,
    body:
      language === "en" && siteContent.categoriesBody ? siteContent.categoriesBody : base.body,
    cards: base.cards.map((card) => ({
      ...card,
      image: imageOverrides[card.slug] || card.image,
    })),
  };

  return (
    <section id="categories" className="bg-[#FAF7F2] py-20 md:py-24">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 lg:grid-cols-12 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.55 }}
          className="lg:col-span-4"
        >
          <h2 className="type-section text-[var(--color-text)]">
            {t.headingTop}
            <br />
            <span className="text-[var(--color-primary)]">{t.headingAccent}</span>
          </h2>
          <p className="type-body mt-4 text-[var(--color-text-body)]">{t.body}</p>
          <Link
            to="/templates"
            className="type-nav mt-7 inline-flex items-center gap-2 rounded-sm bg-[var(--color-gold)] px-6 py-3 font-semibold text-[var(--color-text)] hover:bg-[var(--color-text)] hover:text-white"
          >
            {t.cta} <ArrowRight size={15} />
          </Link>
        </motion.div>

        <div className="lg:col-span-8">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {t.cards.map((card, idx) => (
              <motion.div
                key={card.slug}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.5, delay: idx * 0.08 }}
              >
                <Link
                  to={`/templates?category=${encodeURIComponent(card.slug)}`}
                  className="group relative block aspect-[3/4] overflow-hidden shadow-sm"
                >
                  <img
                    src={card.image}
                    alt={card.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1F1726]/85 via-[#1F1726]/20 to-transparent" />
                  <div className="absolute bottom-5 left-5 right-5 text-white">
                    <h3 className="type-subheading text-white">{card.title}</h3>
                    <p className="mt-1 text-xs text-white/80">{card.count}</p>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>

          <div className="mt-5 flex items-center justify-end gap-3 text-xs font-semibold text-[var(--color-text-muted)]">
            <span className="h-0.5 w-16 bg-[var(--color-gold)]" />
            <span className="text-[var(--color-text)]">1</span>
            <span>2</span>
            <span>3</span>
          </div>
        </div>
      </div>
    </section>
  );
}

export default CategoriesSection;
