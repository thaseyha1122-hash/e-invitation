import { AnimatePresence, motion } from "framer-motion";
import { Plus } from "lucide-react";
import { useState } from "react";
import { useLanguage } from "../../contexts/LanguageContext";
import { usePublicSiteContent } from "../../hooks/usePublicSiteContent";
import SectionHeading from "./SectionHeading";

const copy = {
  en: {
    eyebrow: "FAQ",
    title: "Frequently Asked Questions",
    description: "Everything you need to know about creating your digital invitation.",
    faqs: [
      {
        q: "Can I create invitations in Khmer and English?",
        a: "Yes. Every Likhit Digital template supports Khmer, English, or both languages with an easy language switcher.",
      },
      {
        q: "Do guests need to download an app?",
        a: "No. Guests simply tap your invitation link in any mobile browser to view details and submit their RSVP.",
      },
      {
        q: "Can I manage multiple events?",
        a: "Yes. One customer account lets you create and manage multiple independent events such as an engagement, wedding, and birthday.",
      },
      {
        q: "Can I edit an invitation after publishing?",
        a: "Yes. You can update event times, venue details, and photos anytime from your dashboard, and your live link updates immediately.",
      },
      {
        q: "How do guests submit RSVPs?",
        a: "Guests fill out the built-in RSVP form right on your public invitation page—choosing attending or declined, seat count, and a wish.",
      },
      {
        q: "How do I make payments?",
        a: "Select a package and record your payment reference from your dashboard; our team verifies and activates your plan promptly.",
      },
      {
        q: "Can I share my invitation through Telegram or Messenger?",
        a: "Yes. Copy your unique shareable link from the dashboard and paste it directly into Telegram, Messenger, WhatsApp, or SMS.",
      },
    ],
  },
  km: {
    eyebrow: "សំណួរញឹកញាប់",
    title: "សំណួរដែលសួរញឹកញាប់",
    description: "ព័ត៌មានបន្ថែមអំពីការបង្កើតសំបុត្រអញ្ជើញឌីជីថលជាមួយ Likhit Digital។",
    faqs: [
      {
        q: "តើខ្ញុំអាចបង្កើតលិខិតអញ្ជើញជាភាសាខ្មែរ និងអង់គ្លេសបានទេ?",
        a: "បាន។ គំរូ Likhit Digital ទាំងអស់គាំទ្រភាសាខ្មែរ អង់គ្លេស ឬទាំងពីរភាសារួមគ្នា ជាមួយប៊ូតុងប្តូរភាសាងាយស្រួល។",
      },
      {
        q: "តើភ្ញៀវត្រូវទាញយកកម្មវិធីឬទេ?",
        a: "មិនចាំបាច់ទេ។ ភ្ញៀវគ្រាន់តែចុចតំណភ្ជាប់តាមកម្មវិធីរុករកលើទូរស័ព្ទ ដើម្បីមើលព័ត៌មាន និងបញ្ជាក់ RSVP។",
      },
      {
        q: "តើខ្ញុំអាចគ្រប់គ្រងកម្មវិធីច្រើនបានទេ?",
        a: "បាន។ គណនីតែមួយអាចបង្កើត និងគ្រប់គ្រងកម្មវិធីច្រើនដូចជា ពិធីភ្ជាប់ពាក្យ មង្គលការ និងខួបកំណើត។",
      },
      {
        q: "តើខ្ញុំអាចកែសម្រួលលិខិតអញ្ជើញបន្ទាប់ពីផ្សព្វផ្សាយរួចបានទេ?",
        a: "បាន។ អ្នកអាចកែម៉ោង ទីតាំង និងរូបភាពគ្រប់ពេលពីផ្ទាំងគ្រប់គ្រង ហើយតំណភ្ជាប់នឹងធ្វើបច្ចុប្បន្នភាពភ្លាមៗ។",
      },
      {
        q: "តើភ្ញៀវបញ្ជាក់ការចូលរួម (RSVP) យ៉ាងដូចម្តេច?",
        a: "ភ្ញៀវអាចបំពេញទម្រង់ RSVP ដោយផ្ទាល់លើទំព័រលិខិតអញ្ជើញសាធារណៈ ដោយជ្រើសការចូលរួម ចំនួនកៅអី និងពាក្យជូនពរ។",
      },
      {
        q: "តើខ្ញុំត្រូវបង់ប្រាក់យ៉ាងដូចម្តេច?",
        a: "អ្នកអាចជ្រើសរើសកញ្ចប់ និងបញ្ជូនលេខយោងការបង់ប្រាក់ពីផ្ទាំងគ្រប់គ្រង បន្ទាប់មកក្រុមការងារនឹងផ្ទៀងផ្ទាត់ជូនអ្នក។",
      },
      {
        q: "តើខ្ញុំអាចផ្ញើលិខិតអញ្ជើញតាម Telegram ឬ Messenger បានទេ?",
        a: "បាន។ គ្រាន់តែចម្លងតំណភ្ជាប់របស់អ្នកពីផ្ទាំងគ្រប់គ្រង រួចផ្ញើតាម Telegram, Messenger ឬ WhatsApp បានភ្លាមៗ។",
      },
    ],
  },
};

function FaqSection() {
  const { language } = useLanguage();
  const baseT = copy[language] || copy.en;
  const siteContent = usePublicSiteContent();
  const t = {
    ...baseT,
    title:
      language === "km"
        ? siteContent.faqTitleKm || baseT.title
        : siteContent.faqTitle || baseT.title,
    description:
      language === "km"
        ? siteContent.faqDescriptionKm || baseT.description
        : siteContent.faqDescription || baseT.description,
  };
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section
      id="faq"
      className="border-b border-[var(--color-border)] bg-white py-10 sm:py-12 lg:py-14"
    >
      <div className="mx-auto max-w-4xl px-5 lg:px-8">
        <SectionHeading eyebrow={t.eyebrow} title={t.title} description={t.description} />

        <div className="mt-8 space-y-3 lg:mt-10">
          {t.faqs.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={item.q}
                className={`rounded-lg border transition-colors ${
                  isOpen
                    ? "border-[var(--color-primary)]/40 bg-[var(--color-surface-muted)]"
                    : "border-[var(--color-border)] bg-white hover:border-[var(--color-text)]/25"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                  className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                  aria-expanded={isOpen}
                >
                  <div className="flex items-center gap-4">
                    <span
                      className={`hidden size-7 shrink-0 place-items-center rounded-sm text-xs font-bold sm:grid ${
                        isOpen
                          ? "bg-[var(--color-primary)] text-white"
                          : "bg-[var(--color-surface-muted)] text-[var(--color-text)]"
                      }`}
                    >
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span className="type-subheading text-base font-semibold text-[var(--color-text)] sm:text-lg">
                      {item.q}
                    </span>
                  </div>

                  <span
                    className={`grid size-8 shrink-0 place-items-center rounded-md border transition-all duration-200 ${
                      isOpen
                        ? "rotate-45 border-[var(--color-primary)] bg-[var(--color-primary)] text-white"
                        : "border-[var(--color-border)] bg-white text-[var(--color-text)]"
                    }`}
                  >
                    <Plus size={15} />
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.22, ease: "easeInOut" }}
                      className="overflow-hidden"
                    >
                      <p className="type-body px-6 pb-5 pt-0 text-sm text-[var(--color-text-muted)] sm:pl-[68px] sm:text-[15px]">
                        {item.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default FaqSection;
