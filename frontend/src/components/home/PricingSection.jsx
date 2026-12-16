import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { useLanguage } from "../../contexts/LanguageContext";
import SectionHeading from "./SectionHeading";

const copy = {
  en: {
    eyebrow: "Pricing",
    title: "Choose the Perfect Package",
    description: "Clear one-time packages with no hidden fees.",
    popular: "Most Popular",
    cta: "Create Your Invitation",
    plans: [
      {
        name: "Essential",
        price: "$12",
        description: "For a refined, single digital invitation.",
        features: ["One invitation", "Mobile-ready template", "Khmer and English support", "Shareable custom link"],
      },
      {
        name: "Celebration",
        price: "$25",
        description: "Our most popular complete wedding & event suite.",
        features: ["Everything in Essential", "Guest and RSVP management", "Photo gallery", "Countdown and map"],
        featured: true,
      },
      {
        name: "Premium",
        price: "$45",
        description: "For full event planning & budget management.",
        features: ["Everything in Celebration", "Gift and expense tracking", "CSV guest exports", "Priority support"],
      },
    ],
  },
  km: {
    eyebrow: "តម្លៃកញ្ចប់",
    title: "ជ្រើសរើសកញ្ចប់ដែលសមស្របបំផុត",
    description: "កញ្ចប់បង់ប្រាក់ម្តង គ្មានថ្លៃសេវាលាក់កំបាំងឡើយ។",
    popular: "ពេញនិយមបំផុត",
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
  const t = copy[language] || copy.en;

  return (
    <section id="pricing" className="border-t border-[var(--color-border)] bg-[var(--color-soft-lavender)]/45 py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <SectionHeading eyebrow={t.eyebrow} title={t.title} description={t.description} />
        <div className="mt-16 grid items-stretch gap-7 lg:grid-cols-3">
          {t.plans.map((plan, idx) => (
            <motion.article
              key={plan.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: idx * 0.1 }}
              className={`flex flex-col justify-between rounded-3xl border p-9 ${
                plan.featured
                  ? "border-[var(--color-primary)] bg-[var(--color-text)] text-white shadow-[0_24px_60px_rgba(48,36,58,0.16)]"
                  : "border-[var(--color-border)] bg-white text-[var(--color-text)]"
              }`}
            >
              <div>
                <div className="flex min-h-7 items-center justify-between gap-2">
                  <h3 className="type-subheading">{plan.name}</h3>
                  {plan.featured && (
                    <span className="type-label shrink-0 rounded-full bg-white/15 px-3 py-1 uppercase tracking-[0.12em] text-[var(--color-gold)]">
                      {t.popular}
                    </span>
                  )}
                </div>
                <p className={`type-body mt-2 ${plan.featured ? "text-white/75" : "text-[var(--color-text-body)]"}`}>
                  {plan.description}
                </p>
                <p className="mt-6 font-display text-4xl font-bold tracking-tight sm:text-5xl">{plan.price}</p>
                <ul className="mt-7 space-y-3.5 border-t border-current/12 pt-6">
                  {plan.features.map((feature) => (
                    <li
                      key={feature}
                      className={`type-body flex items-center gap-3 ${
                        plan.featured ? "text-white/90" : "text-[var(--color-text-body)]"
                      }`}
                    >
                      <Check
                        size={16}
                        className={plan.featured ? "shrink-0 text-[var(--color-gold)]" : "shrink-0 text-[var(--color-primary)]"}
                      />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                to={user ? "/dashboard" : "/register"}
                className={`type-nav mt-8 block rounded-full px-5 py-3.5 text-center font-semibold ${
                  plan.featured
                    ? "bg-[var(--color-gold)] text-[var(--color-text)] hover:bg-white"
                    : "bg-[var(--color-soft-lavender)] text-[var(--color-primary)] hover:bg-[var(--color-primary)] hover:text-white"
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
