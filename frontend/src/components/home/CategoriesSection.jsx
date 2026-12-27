import { motion } from "framer-motion";
import { ArrowRight, Baby, Cake, CalendarHeart, Gem, Heart, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import occasionBirthday from "../../assets/occasion-birthday.jpg";
import occasionEngagement from "../../assets/occasion-engagement.jpg";
import showcaseCelebration from "../../assets/showcase-celebration.jpg";
import { useLanguage } from "../../contexts/LanguageContext";
import { usePublicSiteContent } from "../../hooks/usePublicSiteContent";

const copy = {
  en: {
    eyebrow: "Event Categories",
    headingTop: "Invitations for",
    headingAccent: "every event",
    body: "From traditional Khmer weddings to engagements, birthdays, and family milestones.",
    cta: "See All Events",
    cards: [
      { title: "Weddings", count: "Traditional & Modern", slug: "wedding", image: showcaseCelebration },
      { title: "Engagements", count: "Intimate Ceremonies", slug: "engagement", image: occasionEngagement },
      { title: "Birthdays & Galas", count: "Parties & Milestones", slug: "birthday", image: occasionBirthday },
    ],
    mobileCategories: [
      { title: "Wedding", slug: "wedding", icon: Heart },
      { title: "Engagement", slug: "engagement", icon: Gem },
      { title: "Birthday", slug: "birthday", icon: Cake },
      { title: "Baby Shower", slug: "baby-shower", icon: Baby },
      { title: "Anniversary", slug: "anniversary", icon: CalendarHeart },
      { title: "Celebrations", slug: "celebration", icon: Sparkles },
    ],
  },
  km: {
    eyebrow: "ប្រភេទកម្មវិធី",
    headingTop: "សម្រាប់គ្រប់កម្មវិធី",
    headingAccent: "ទូទាំងប្រទេសកម្ពុជា",
    body: "ចាប់ពីពិធីមង្គលការប្រពៃណីខ្មែរ រហូតដល់ពិធីភ្ជាប់ពាក្យ ខួបកំណើត និងឱកាសពិសេសនានា។",
    cta: "មើលកម្មវិធីទាំងអស់",
    cards: [
      { title: "មង្គលការ", count: "ប្រពៃណី និង ទំនើប", slug: "wedding", image: showcaseCelebration },
      { title: "ភ្ជាប់ពាក្យ", count: "ពិធីចងសម្ព័ន្ធមេត្រី", slug: "engagement", image: occasionEngagement },
      { title: "ខួបកំណើត និង ជប់លៀង", count: "កម្មវិធីអបអរសាទរ", slug: "birthday", image: occasionBirthday },
    ],
    mobileCategories: [
      { title: "មង្គលការ", slug: "wedding", icon: Heart },
      { title: "ភ្ជាប់ពាក្យ", slug: "engagement", icon: Gem },
      { title: "ខួបកំណើត", slug: "birthday", icon: Cake },
      { title: "បង្កក់កូន", slug: "baby-shower", icon: Baby },
      { title: "ខួបអាពាហ៍ពិពាហ៍", slug: "anniversary", icon: CalendarHeart },
      { title: "កម្មវិធីផ្សេងៗ", slug: "celebration", icon: Sparkles },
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
      language === "km"
        ? siteContent.categoriesHeadingTopKm || base.headingTop
        : siteContent.categoriesHeadingTop || base.headingTop,
    headingAccent:
      language === "km"
        ? siteContent.categoriesHeadingAccentKm || base.headingAccent
        : siteContent.categoriesHeadingAccent || base.headingAccent,
    body:
      language === "km"
        ? siteContent.categoriesBodyKm || base.body
        : siteContent.categoriesBody || base.body,
    cards: base.cards.map((card) => ({
      ...card,
      image: imageOverrides[card.slug] || card.image,
    })),
  };

  return (
    <section
      id="categories"
      className="border-b border-[var(--color-border)] bg-white py-10 sm:py-12 lg:py-14"
    >
      <div className="mx-auto grid max-w-[1280px] items-center gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.4 }}
          className="lg:col-span-4"
        >
          <p className="type-label inline-flex items-center gap-2.5 uppercase tracking-[0.16em] text-[var(--color-primary)]">
            <span className="h-[2px] w-5 bg-[var(--color-primary)]" aria-hidden="true" />
            <span>{t.eyebrow}</span>
          </p>
          <h2 className="type-section mt-3 text-[var(--color-text)] sm:mt-4">
            {t.headingTop}{" "}
            <span className="text-[var(--color-primary)]">{t.headingAccent}</span>
          </h2>
          <p className="type-body mt-2.5 text-sm text-[var(--color-text-muted)] sm:mt-4 sm:text-base">
            {t.body}
          </p>
          <Link
            to="/templates"
            className="type-nav mt-5 hidden min-h-[46px] items-center gap-2 rounded-md border border-[var(--color-border)] bg-white px-6 py-2.5 font-semibold text-[var(--color-text)] transition hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] sm:mt-7 sm:inline-flex"
          >
            <span>{t.cta}</span>
            <ArrowRight size={15} />
          </Link>
        </motion.div>

        <div className="lg:col-span-8">
          {/* Mobile Compact 2-Column Event Grid */}
          <div className="grid grid-cols-2 gap-2.5 sm:hidden">
            {t.mobileCategories.map(({ title, slug, icon: Icon }) => (
              <Link
                key={slug}
                to={`/templates?category=${encodeURIComponent(slug)}`}
                className="flex min-h-[58px] items-center gap-3 rounded-lg border border-[var(--color-border)] bg-white px-3.5 py-3 transition active:scale-[0.98] active:border-[var(--color-primary)] active:bg-[var(--color-accent)] hover:border-[var(--color-primary)]/40 hover:bg-[var(--color-accent)]/60"
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-md bg-[var(--color-accent)] text-[var(--color-primary)]">
                  <Icon size={17} />
                </span>
                <span className="truncate text-[13px] font-semibold text-[var(--color-text)]">
                  {title}
                </span>
              </Link>
            ))}
          </div>

          <Link
            to="/templates"
            className="type-nav mt-4 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md border border-[var(--color-border)] bg-white px-4 py-2 text-sm font-semibold text-[var(--color-text)] transition active:bg-[var(--color-accent)] sm:hidden"
          >
            <span>{t.cta}</span>
            <ArrowRight size={14} />
          </Link>

          {/* Tablet / Desktop Portrait Cards */}
          <div className="hidden gap-5 sm:grid sm:grid-cols-3">
            {t.cards.map((card, idx) => (
              <motion.div
                key={card.slug}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.45, delay: idx * 0.07 }}
              >
                <Link
                  to={`/templates?category=${encodeURIComponent(card.slug)}`}
                  className="group relative block aspect-[3/4] overflow-hidden rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-muted)]"
                >
                  <img
                    src={card.image}
                    alt={card.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#191919]/85 via-[#191919]/20 to-transparent" />
                  <div className="absolute bottom-5 left-5 right-5 text-white">
                    <span className="inline-block h-[2px] w-6 bg-[var(--color-primary)]" />
                    <h3 className="type-subheading mt-2 text-white">{card.title}</h3>
                    <p className="mt-0.5 text-xs text-white/80">{card.count}</p>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default CategoriesSection;
