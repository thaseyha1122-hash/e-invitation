import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { useLanguage } from "../../contexts/LanguageContext";
import { usePublicSiteContent } from "../../hooks/usePublicSiteContent";
import SectionHeading from "./SectionHeading";

const copy = {
  en: {
    eyebrow: "Pricing",
    title: "Choose the Perfect Package",
    description: "Simple one-time packages with clear features and no hidden fees.",
    popular: "Most Popular",
    oneTime: "one-time",
    cta: "Create Your Invitation",
    plans: [
      {
        name: "Essential",
        price: "$12",
        description: "For a refined, single digital invitation.",
        features: ["One digital invitation", "Mobile-ready template", "Khmer and English support", "Shareable custom link"],
      },
      {
        name: "Celebration",
        price: "$25",
        description: "Our most popular complete wedding & event suite.",
        features: ["Everything in Essential", "Guest and RSVP management", "Photo gallery", "Countdown timer and map"],
        featured: true,
      },
      {
        name: "Premium",
        price: "$45",
        description: "For full event planning and guest management.",
        features: ["Everything in Celebration", "Gift and expense tracking", "CSV guest exports", "Priority support"],
      },
    ],
  },
  km: {
    eyebrow: "តម្លៃកញ្ចប់",
    title: "ជ្រើសរើសកញ្ចប់ដែលសមស្របបំផុត",
    description: "កញ្ចប់បង់ប្រាក់ម្តង គ្មានថ្លៃសេវាលាក់កំបាំងឡើយ។",
    popular: "ពេញនិយមបំផុត",
    oneTime: "បង់ម្តង",
    cta: "បង្កើតសំបុត្រអញ្ជើញ",
    plans: [
      {
        name: "Essential",
        price: "$12",
        description: "សម្រាប់លិខិតអញ្ជើញឌីជីថល ១ កម្មវិធី។",
        features: ["លិខិតអញ្ជើញ ១ កម្មវិធី", "គំរូស្អាតលើទូរស័ព្ទដៃ", "គាំទ្រភាសាខ្មែរ និងអង់គ្លេស", "តំណភ្ជាប់ផ្ទាល់ខ្លួន"],
      },
      {
        name: "Celebration",
        price: "$25",
        description: "កញ្ចប់ពេញនិយមបំផុតសម្រាប់ពិធីមង្គលការ។",
        features: ["រួមបញ្ចូលអត្ថប្រយោជន៍ Essential", "គ្រប់គ្រងភ្ញៀវ និង RSVP", "កម្រងរូបភាព", "រាប់ថយក្រោយ និងផែនទី"],
        featured: true,
      },
      {
        name: "Premium",
        price: "$45",
        description: "សម្រាប់ការរៀបចំកម្មវិធី និងថវិកាពេញលេញ។",
        features: ["រួមបញ្ចូលអត្ថប្រយោជន៍ Celebration", "កត់ត្រាចំណងដៃ និងចំណាយ", "ទាញយកបញ្ជីភ្ញៀវ CSV", "ជំនួយការប្រឹក្សាអាទិភាព"],
      },
    ],
  },
};

function PricingSection() {
  const { user } = useAuth();
  const { language } = useLanguage();
  const baseT = copy[language] || copy.en;
  const siteContent = usePublicSiteContent();
  const t = {
    ...baseT,
    title:
      language === "km"
        ? siteContent.pricingTitleKm || baseT.title
        : siteContent.pricingTitle || baseT.title,
    description:
      language === "km"
        ? siteContent.pricingDescriptionKm || baseT.description
        : siteContent.pricingDescription || baseT.description,
  };

  return (
    <section
      id="pricing"
      className="border-b border-[var(--color-border)] bg-[var(--color-surface-muted)] py-10 sm:py-12 lg:py-14"
    >
      <div className="mx-auto max-w-[1280px] px-5 lg:px-8">
        <SectionHeading eyebrow={t.eyebrow} title={t.title} description={t.description} />

        <div className="mt-8 grid items-stretch gap-6 lg:mt-10 lg:grid-cols-3">
          {t.plans.map((plan, idx) => (
            <motion.article
              key={plan.name}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.45, delay: idx * 0.07 }}
              className={`flex flex-col justify-between rounded-lg border p-8 sm:p-9 ${
                plan.featured
                  ? "border-[var(--color-primary)] bg-[#191919] text-white shadow-[0_20px_50px_rgba(25,25,25,0.16)]"
                  : "border-[var(--color-border)] bg-white text-[var(--color-text)]"
              }`}
            >
              <div>
                <div className="flex min-h-7 items-center justify-between gap-2">
                  <h3 className="type-subheading font-bold">{plan.name}</h3>
                  {plan.featured && (
                    <span className="rounded-sm bg-[var(--color-primary)] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-white">
                      {t.popular}
                    </span>
                  )}
                </div>

                <p
                  className={`type-body mt-2 text-sm ${
                    plan.featured ? "text-white/70" : "text-[var(--color-text-muted)]"
                  }`}
                >
                  {plan.description}
                </p>

                <div className="mt-7 flex items-baseline gap-2">
                  <p className="font-display text-5xl font-extrabold tracking-tight">
                    {plan.price}
                  </p>
                  <span
                    className={`text-xs font-medium ${
                      plan.featured ? "text-white/60" : "text-[var(--color-text-muted)]"
                    }`}
                  >
                    / {t.oneTime}
                  </span>
                </div>

                <ul className="mt-7 space-y-3.5 border-t border-current/12 pt-7">
                  {plan.features.map((feature) => (
                    <li
                      key={feature}
                      className={`type-body flex items-center gap-3 text-sm ${
                        plan.featured ? "text-white/90" : "text-[var(--color-text-secondary)]"
                      }`}
                    >
                      <Check
                        size={16}
                        className="shrink-0 text-[var(--color-primary)]"
                      />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                to={user ? "/dashboard" : "/register"}
                className={`type-nav mt-9 block rounded-md px-5 py-3.5 text-center font-semibold transition ${
                  plan.featured
                    ? "bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-dark)]"
                    : "border border-[var(--color-border)] bg-white text-[var(--color-text)] hover:border-[var(--color-text)]"
                }`}
              >
                {t.cta}
              </Link>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default PricingSection;
