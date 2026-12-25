import { AnimatePresence, motion } from "framer-motion";
import { CalendarCheck, Eye, Palette, Send, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import showcaseCelebration from "../../assets/showcase-celebration.jpg";
import { useLanguage } from "../../contexts/LanguageContext";
import { usePublicSiteContent } from "../../hooks/usePublicSiteContent";

const copy = {
  en: {
    eyebrow: "Our Process",
    headingTop: "How it works in",
    headingAccent: "5 simple steps",
    subtitle: "Go from blank page to a live bilingual invitation in minutes.",
    milestones: [
      { label: "Pick", icon: Sparkles },
      { label: "Edit", icon: Palette },
      { label: "Preview", icon: Eye },
      { label: "Share", icon: Send },
      { label: "Track", icon: CalendarCheck },
    ],
    steps: [
      {
        num: "01",
        title: "Choose a template",
        description: "Browse ready-made designs for weddings, engagements, and birthdays.",
      },
      {
        num: "02",
        title: "Add your details",
        description: "Enter names in Khmer and English, ceremony schedule, venue map, and photos.",
      },
      {
        num: "03",
        title: "Preview on mobile",
        description: "Check how your invitation reads in both languages before publishing.",
      },
      {
        num: "04",
        title: "Share one link",
        description: "Copy your unique link and send it on Telegram, Messenger, or SMS.",
      },
      {
        num: "05",
        title: "Track RSVPs & gifts",
        description: "Monitor attendance, seat counts, guest wishes, and gifts in real time.",
      },
    ],
  },
  km: {
    eyebrow: "ដំណើរការ",
    headingTop: "របៀបបង្កើតងាយៗ",
    headingAccent: "ក្នុង ៥ ជំហាន",
    subtitle: "រៀបចំសំបុត្រអញ្ជើញពីរភាសារបស់អ្នកបានយ៉ាងឆាប់រហ័ស និងស្រស់ស្អាត។",
    milestones: [
      { label: "ជ្រើសគំរូ", icon: Sparkles },
      { label: "រចនា", icon: Palette },
      { label: "មើលសាក", icon: Eye },
      { label: "ចែករំលែក", icon: Send },
      { label: "តាមដាន", icon: CalendarCheck },
    ],
    steps: [
      {
        num: "01",
        title: "ជ្រើសរើសគំរូដែលពេញចិត្ត",
        description: "ជ្រើសរើសម៉ូដលិខិតអញ្ជើញសម្រាប់ពិធីមង្គលការ ភ្ជាប់ពាក្យ ឬខួបកំណើត។",
      },
      {
        num: "02",
        title: "បំពេញព័ត៌មានកម្មវិធី",
        description: "បញ្ចូលឈ្មោះជាភាសាខ្មែរ និងអង់គ្លេស ម៉ោង ផែនទីទីតាំង និងរូបភាពស្អាតៗ។",
      },
      {
        num: "03",
        title: "មើលគំរូលើទូរស័ព្ទជាមុន",
        description: "ពិនិត្យមើលទម្រង់សំបុត្រអញ្ជើញជាភាសាខ្មែរ និងអង់គ្លេស មុនពេលផ្សព្វផ្សាយ។",
      },
      {
        num: "04",
        title: "ផ្ញើតំណភ្ជាប់ទៅភ្ញៀវ",
        description: "ចម្លងតំណភ្ជាប់ផ្ទាល់ខ្លួន ហើយផ្ញើតាម Telegram, Messenger ឬសារភ្លាមៗ។",
      },
      {
        num: "05",
        title: "តាមដានការចូលរួម និងចំណងដៃ",
        description: "មើលចំនួនភ្ញៀវចូលរួម កៅអី ពាក្យជូនពរ និងកត់ត្រាចំណងដៃក្នុងពេលជាក់ស្តែង។",
      },
    ],
  },
};

function HowItWorks() {
  const { language } = useLanguage();
  const t = copy[language] || copy.en;
  const siteContent = usePublicSiteContent();
  const [activeStep, setActiveStep] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return undefined;
    const timer = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % t.steps.length);
    }, 3600);
    return () => clearInterval(timer);
  }, [paused, t.steps.length]);

  const progressWidth = `${(activeStep / (t.milestones.length - 1)) * 100}%`;
  const currentStep = t.steps[activeStep] || t.steps[0];

  return (
    <section
      id="how-it-works"
      className="border-b border-[var(--color-border)] bg-[var(--color-surface-muted)] py-10 sm:py-12 lg:py-14"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="mx-auto max-w-[1280px] px-5 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="type-label inline-flex items-center gap-2.5 uppercase tracking-[0.16em] text-[var(--color-primary)]">
            <span className="h-[2px] w-5 bg-[var(--color-primary)]" aria-hidden="true" />
            <span>{t.eyebrow}</span>
          </p>
          <h2 className="type-section mt-4 text-[var(--color-text)]">
            {t.headingTop}{" "}
            <span className="text-[var(--color-primary)]">{t.headingAccent}</span>
          </h2>
          <p className="type-body mt-4 text-[var(--color-text-muted)]">{t.subtitle}</p>
        </div>

        <div className="mt-8 grid items-start gap-8 lg:mt-10 lg:grid-cols-12 lg:gap-10">
          {/* Left: Showcase Frame + Stepper */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-6"
          >
            <div className="rounded-lg border border-[var(--color-border)] bg-white p-2.5">
              <img
                src={siteContent.howItWorksImage || showcaseCelebration}
                alt="Event planning with Likhit Digital"
                className="aspect-[16/11] w-full rounded-md object-cover"
              />

              <AnimatePresence mode="wait">
                <motion.div
                  key={currentStep.num}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22 }}
                  className="mt-2.5 flex items-center justify-between gap-4 rounded-md border border-[var(--color-border)] bg-[var(--color-surface-muted)] px-4 py-3.5"
                >
                  <div className="flex items-center gap-3.5">
                    <span className="grid size-8 shrink-0 place-items-center rounded-md bg-[var(--color-primary)] text-xs font-bold text-white">
                      {currentStep.num}
                    </span>
                    <div>
                      <p className="text-sm font-bold text-[var(--color-text)]">
                        {currentStep.title}
                      </p>
                      <p className="mt-0.5 line-clamp-1 text-xs text-[var(--color-text-muted)]">
                        {currentStep.description}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 text-xs font-semibold text-[var(--color-text-muted)]">
                    {activeStep + 1} / {t.steps.length}
                  </span>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="relative mt-5 rounded-lg border border-[var(--color-border)] bg-white px-3 py-5 sm:px-6">
              <div className="relative grid grid-cols-5 gap-2 text-center">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-8 right-8 top-4.5 h-[2px] bg-[var(--color-border)]"
                >
                  <motion.div
                    className="h-full bg-[var(--color-primary)]"
                    animate={{ width: progressWidth }}
                    transition={{ duration: 0.35, ease: "easeInOut" }}
                  />
                </div>

                {t.milestones.map(({ label, icon: Icon }, idx) => {
                  const isActive = idx === activeStep;
                  const isDone = idx < activeStep;
                  return (
                    <button
                      key={label}
                      type="button"
                      onClick={() => setActiveStep(idx)}
                      className="group relative flex flex-col items-center focus:outline-none"
                    >
                      <span
                        className={`relative grid size-9 place-items-center rounded-md border transition-colors ${
                          isActive
                            ? "border-[var(--color-primary)] bg-[var(--color-primary)] text-white"
                            : isDone
                              ? "border-[var(--color-text)] bg-[var(--color-text)] text-white"
                              : "border-[var(--color-border)] bg-white text-[var(--color-text-muted)] group-hover:border-[var(--color-text)]"
                        }`}
                      >
                        <Icon size={15} />
                      </span>
                      <span
                        className={`mt-2 text-xs font-semibold transition-colors ${
                          isActive
                            ? "text-[var(--color-primary)]"
                            : "text-[var(--color-text-muted)] group-hover:text-[var(--color-text)]"
                        }`}
                      >
                        {label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.div>

          {/* Right: Step List Cards */}
          <div className="space-y-3 lg:col-span-6">
            {t.steps.map((step, idx) => {
              const isActive = idx === activeStep;
              return (
                <button
                  key={step.num}
                  type="button"
                  onClick={() => setActiveStep(idx)}
                  className={`flex w-full items-start gap-4 rounded-lg border p-5 text-left transition-all ${
                    isActive
                      ? "border-[var(--color-primary)] bg-white shadow-[0_8px_24px_rgba(25,25,25,0.06)]"
                      : "border-[var(--color-border)] bg-white hover:border-[var(--color-text)]/30"
                  }`}
                >
                  <span
                    className={`grid size-9 shrink-0 place-items-center rounded-md text-xs font-bold transition-colors ${
                      isActive
                        ? "bg-[var(--color-primary)] text-white"
                        : "bg-[var(--color-surface-muted)] text-[var(--color-text)]"
                    }`}
                  >
                    {step.num}
                  </span>
                  <div className="flex-1">
                    <h3 className="type-card text-base text-[var(--color-text)]">{step.title}</h3>
                    <p className="type-body mt-1 text-sm text-[var(--color-text-muted)]">
                      {step.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

export default HowItWorks;
