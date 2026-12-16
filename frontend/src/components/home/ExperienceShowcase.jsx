import { AnimatePresence, motion } from "framer-motion";
import { CalendarDays, CheckCircle2, Clock, Image, Languages, MapPin } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import showcaseCelebration from "../../assets/showcase-celebration.jpg";
import { useLanguage } from "../../contexts/LanguageContext";
import { LavenderSprig } from "../templates/royal-lavender/FloralDecorations";
import SectionHeading from "./SectionHeading";

const copy = {
  en: {
    eyebrow: "Guest Experience Showcase",
    title: "See What Your Guests Will Experience",
    description: "Every EVORA invitation opens smoothly on any smartphone.",
    tryDemo: "Try Interactive Demo",
    tabs: [
      {
        id: "bilingual",
        label: "Khmer & English",
        icon: Languages,
        title: "Khmer and English language switching",
        description: "Switch effortlessly between Khmer and English typography with one tap.",
      },
      {
        id: "rsvp",
        label: "RSVP Submission",
        icon: CheckCircle2,
        title: "Instant RSVP submission",
        description: "Guests confirm attendance, seats, and wishes without creating an account.",
      },
      {
        id: "schedule",
        label: "Event Schedule",
        icon: Clock,
        title: "Clear ceremony timeline",
        description: "Present morning rituals and evening reception hours clearly.",
      },
      {
        id: "venue",
        label: "Venue & Map",
        icon: MapPin,
        title: "Venue details & Google Maps",
        description: "Help every guest navigate to your venue with one tap.",
      },
      {
        id: "gallery",
        label: "Photo Gallery",
        icon: Image,
        title: "Curated photo gallery",
        description: "Share pre-wedding portraits in a clean responsive lightbox.",
      },
    ],
  },
  km: {
    eyebrow: "បទពិសោធន៍ភ្ញៀវ",
    title: "ស្វែងយល់ពីអ្វីដែលភ្ញៀវរបស់អ្នកនឹងទទួលបាន",
    description: "លិខិតអញ្ជើញ EVORA ដំណើរការយ៉ាងរលូនលើទូរស័ព្ទដៃគ្រប់ប្រភេទ។",
    tryDemo: "សាកល្បងមើលគំរូផ្ទាល់",
    tabs: [
      {
        id: "bilingual",
        label: "ខ្មែរ និង អង់គ្លេស",
        icon: Languages,
        title: "ប្តូរភាសាខ្មែរ និងអង់គ្លេស",
        description: "ប្តូររវាងភាសាខ្មែរ និងអង់គ្លេសបានយ៉ាងងាយស្រួលដោយចុចតែម្តង។",
      },
      {
        id: "rsvp",
        label: "ការបញ្ជាក់ RSVP",
        icon: CheckCircle2,
        title: "បញ្ជាក់ការចូលរួមភ្លាមៗ",
        description: "ភ្ញៀវអាចបញ្ជាក់ការចូលរួម និងផ្ញើពាក្យជូនពរដោយមិនបាច់បង្កើតគណនី។",
      },
      {
        id: "schedule",
        label: "កម្មវិធីពេលវេលា",
        icon: Clock,
        title: "តារាងពេលវេលាច្បាស់លាស់",
        description: "បង្ហាញម៉ោងពិធីពេលព្រឹក និងពិសាភោជនាហារពេលល្ងាចយ៉ាងមានរបៀប។",
      },
      {
        id: "venue",
        label: "ទីតាំង និង ផែនទី",
        icon: MapPin,
        title: "ព័ត៌មានទីតាំង និង Google Maps",
        description: "ជួយឱ្យភ្ញៀវងាយស្រួលរកទីតាំងកម្មវិធីដោយចុចតែម្តង។",
      },
      {
        id: "gallery",
        label: "កម្រងរូបភាព",
        icon: Image,
        title: "កម្រងរូបភាពអនុស្សាវរីយ៍",
        description: "បង្ហាញរូបភាព Pre-wedding ដ៏ស្រស់ស្អាតពេញអេក្រង់។",
      },
    ],
  },
};

function PhoneScreenContent({ tabId }) {
  if (tabId === "rsvp") {
    return (
      <div className="flex h-full flex-col justify-between text-left">
        <div>
          <p className="text-[10px] uppercase tracking-[0.2em] text-white/80">RSVP</p>
          <p className="mt-1 font-serif text-xl font-semibold">Confirm Attendance</p>
        </div>
        <div className="space-y-2.5 rounded-xl bg-white/12 p-3 text-[11px]">
          <div className="rounded-lg bg-white/15 px-3 py-2 text-white/90">Chanthy Meas</div>
          <div className="flex justify-between rounded-lg bg-white/15 px-3 py-2 text-white/90">
            <span>2 Guests</span>
            <span className="text-[var(--color-gold)]">Attending</span>
          </div>
          <div className="rounded-lg bg-white/15 px-3 py-2 text-white/75 italic">
            "Wishing you a lifetime of joy!"
          </div>
        </div>
        <div className="rounded-full bg-[var(--color-gold)] py-2 text-center text-[11px] font-semibold text-[var(--color-text)]">
          Submit RSVP
        </div>
      </div>
    );
  }

  if (tabId === "schedule") {
    return (
      <div className="flex h-full flex-col justify-between text-left">
        <div>
          <p className="text-[10px] uppercase tracking-[0.2em] text-white/80">Timeline</p>
          <p className="mt-1 font-serif text-xl font-semibold">Wedding Schedule</p>
        </div>
        <div className="space-y-3 border-l border-white/30 pl-3 text-[11px]">
          <div>
            <p className="font-semibold text-[var(--color-gold)]">07:00 AM</p>
            <p className="text-white/90">Morning Blessing Ceremony</p>
          </div>
          <div>
            <p className="font-semibold text-[var(--color-gold)]">10:30 AM</p>
            <p className="text-white/90">Knot-Tying Ceremony</p>
          </div>
          <div>
            <p className="font-semibold text-[var(--color-gold)]">05:30 PM</p>
            <p className="text-white/90">Banquet Dinner &amp; Toast</p>
          </div>
        </div>
        <p className="text-center text-[10px] text-white/75">Sunday, 20 December 2026</p>
      </div>
    );
  }

  if (tabId === "venue") {
    return (
      <div className="flex h-full flex-col justify-between text-center">
        <div>
          <p className="text-[10px] uppercase tracking-[0.2em] text-white/80">Location</p>
          <p className="mt-1 font-serif text-xl font-semibold">Koh Pich Ballroom</p>
          <p className="mt-1 text-[10px] text-white/80">Phnom Penh, Cambodia</p>
        </div>
        <div className="grid aspect-[4/3] place-items-center rounded-xl border border-white/25 bg-white/10">
          <div className="flex flex-col items-center gap-1.5">
            <MapPin size={24} className="text-[var(--color-gold)]" />
            <span className="text-[10px] font-medium text-white/90">Google Maps Ready</span>
          </div>
        </div>
        <div className="rounded-full border border-white/30 bg-white/15 py-2 text-[11px] font-semibold">
          Get Directions →
        </div>
      </div>
    );
  }

  if (tabId === "gallery") {
    return (
      <div className="flex h-full flex-col justify-between text-center">
        <div>
          <p className="text-[10px] uppercase tracking-[0.2em] text-white/80">Moments</p>
          <p className="mt-1 font-serif text-xl font-semibold">Photo Story</p>
        </div>
        <div className="overflow-hidden rounded-xl border border-white/25">
          <img
            src={showcaseCelebration}
            alt="Celebration preview"
            className="aspect-[4/3] w-full object-cover"
          />
        </div>
        <p className="text-[10px] text-white/80">Tap any photo to open lightbox</p>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col items-center justify-between text-center">
      <div>
        <span className="inline-flex gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-semibold">
          ខ្មែរ / EN
        </span>
        <p className="mt-2 text-xs text-white/90">សិរីមង្គលអាពាហ៍ពិពាហ៍</p>
      </div>
      <div className="w-full border-y border-white/25 py-5">
        <p className="font-serif text-3xl font-semibold">Sokha &amp; Dara</p>
      </div>
      <div className="space-y-1.5 text-[11px] text-white/90">
        <p className="flex items-center justify-center gap-1.5">
          <CalendarDays size={13} className="text-[var(--color-gold)]" />
          Sunday, 20 Dec 2026
        </p>
        <p className="flex items-center justify-center gap-1.5">
          <MapPin size={13} className="text-[var(--color-gold)]" />
          Koh Pich, Phnom Penh
        </p>
      </div>
    </div>
  );
}

function ExperienceShowcase() {
  const { language } = useLanguage();
  const t = copy[language] || copy.en;
  const [activeIndex, setActiveIndex] = useState(0);
  const activeTab = t.tabs[activeIndex] || t.tabs[0];

  return (
    <section id="experience" className="border-t border-[var(--color-border)] bg-[var(--color-background)] py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <SectionHeading eyebrow={t.eyebrow} title={t.title} description={t.description} />

        <div className="mt-16 grid items-center gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          {/* Dynamic Smartphone Invitation Preview */}
          <div className="mx-auto w-full max-w-[290px]">
            <div className="rounded-[2.5rem] border-[7px] border-[var(--color-text)] bg-white p-2.5 shadow-[0_28px_70px_rgba(48,36,58,0.14)]">
              <div className="mx-auto mb-2.5 h-1.5 w-16 rounded-full bg-[var(--color-border)]" />
              <div className="relative overflow-hidden rounded-[1.75rem] bg-[var(--color-primary)] p-5 text-white">
                <LavenderSprig className="pointer-events-none absolute -left-8 -top-8 size-32 opacity-20" />
                <LavenderSprig className="pointer-events-none absolute -bottom-8 -right-8 size-32 rotate-180 opacity-20" />
                <div className="relative aspect-[9/14] rounded-2xl border border-white/25 p-4">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeTab.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.25 }}
                      className="h-full"
                    >
                      <PhoneScreenContent tabId={activeTab.id} />
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </div>

          {/* 5 Interactive Feature Highlights with Smooth layoutId Indicator */}
          <div className="space-y-4">
            <div className="space-y-2.5">
              {t.tabs.map((tab, idx) => {
                const Icon = tab.icon;
                const active = idx === activeIndex;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className="relative flex w-full items-start gap-4 rounded-2xl border border-[var(--color-border)] bg-white/70 p-4 text-left transition hover:bg-white"
                  >
                    {active && (
                      <motion.span
                        layoutId="showcaseActiveCard"
                        transition={{ type: "spring", stiffness: 320, damping: 28 }}
                        className="absolute inset-0 rounded-2xl border-2 border-[var(--color-primary)] bg-white shadow-xs"
                      />
                    )}
                    <span
                      className={`relative z-10 grid size-10 shrink-0 place-items-center rounded-xl transition-colors ${
                        active
                          ? "bg-[var(--color-primary)] text-white"
                          : "bg-[var(--color-soft-lavender)] text-[var(--color-primary)]"
                      }`}
                    >
                      <Icon size={18} />
                    </span>
                    <div className="relative z-10">
                      <h3 className="type-card text-[var(--color-text)]">{tab.title}</h3>
                      <p className="type-body mt-0.5 text-[var(--color-text-body)]">{tab.description}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="pt-2">
              <Link
                to="/templates/royal-lavender"
                className="type-nav inline-flex items-center justify-center rounded-full bg-[var(--color-primary)] px-7 py-3.5 font-semibold text-white shadow-xs hover:bg-[var(--color-primary-dark)]"
              >
                {t.tryDemo}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default ExperienceShowcase;
