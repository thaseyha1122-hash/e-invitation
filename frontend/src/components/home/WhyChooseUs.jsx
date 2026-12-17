import { motion } from "framer-motion";
import { CheckCircle2, Languages, Smartphone, Users } from "lucide-react";
import { useLanguage } from "../../contexts/LanguageContext";
import SectionHeading from "./SectionHeading";

const copy = {
  en: {
    eyebrow: "Why LIKHiT DIGITAL",
    title: "More Than Just an Invitation",
    benefits: [
      {
        title: "Bilingual Experience",
        description: "Beautiful Khmer and English invitations with an easy language switcher.",
        icon: Languages,
      },
      {
        title: "Made for Mobile",
        description: "Responsive invitations that work beautifully on phones and desktops.",
        icon: Smartphone,
      },
      {
        title: "Live RSVP Management",
        description: "Track guest responses and attending seats in your customer dashboard.",
        icon: CheckCircle2,
      },
      {
        title: "Complete Event Management",
        description: "Manage guests, gifts, and event expenses in one workspace.",
        icon: Users,
      },
    ],
  },
  km: {
    eyebrow: "ហេតុអ្វី LIKHiT DIGITAL",
    title: "លើសពីលិខិតអញ្ជើញធម្មតា",
    benefits: [
      {
        title: "បទពិសោធន៍ពីរភាសា",
        description: "លិខិតអញ្ជើញជាភាសាខ្មែរ និងអង់គ្លេសយ៉ាងស្អាត ជាមួយប៊ូតុងប្តូរភាសាងាយស្រួល។",
        icon: Languages,
      },
      {
        title: "រចនាសម្រាប់ទូរស័ព្ទដៃ",
        description: "លិខិតអញ្ជើញបង្ហាញបានយ៉ាងស្អាតទាំងលើទូរស័ព្ទដៃ និងកុំព្យូទ័រ។",
        icon: Smartphone,
      },
      {
        title: "គ្រប់គ្រង RSVP ភ្លាមៗ",
        description: "តាមដានការបញ្ជាក់របស់ភ្ញៀវ និងចំនួនកៅអីចូលរួមក្នុងផ្ទាំងគ្រប់គ្រងរបស់អ្នក។",
        icon: CheckCircle2,
      },
      {
        title: "គ្រប់គ្រងកម្មវិធីពេញលេញ",
        description: "គ្រប់គ្រងភ្ញៀវ ចំណងដៃ និងចំណាយកម្មវិធីក្នុងកន្លែងតែមួយ។",
        icon: Users,
      },
    ],
  },
};

function WhyChooseUs() {
  const { language } = useLanguage();
  const t = copy[language] || copy.en;

  return (
    <section className="bg-[var(--color-text)] py-24 text-white md:py-28">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <SectionHeading eyebrow={t.eyebrow} title={t.title} tone="dark" />
        <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {t.benefits.map(({ title, description, icon: Icon }, idx) => (
            <motion.article
              key={title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: idx * 0.08 }}
              className="rounded-3xl border border-white/12 bg-white/5 p-7 transition hover:border-[var(--color-gold)]/50 hover:bg-white/8"
            >
              <span className="grid size-11 place-items-center rounded-2xl bg-white/10 text-[var(--color-gold)]">
                <Icon size={21} />
              </span>
              <h3 className="type-card mt-6 text-white">{title}</h3>
              <p className="type-body mt-2.5 text-white/75">{description}</p>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default WhyChooseUs;
