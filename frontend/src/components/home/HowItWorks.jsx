import { AnimatePresence, motion } from "framer-motion";
import { CalendarCheck, Eye, Palette, Send, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import showcaseCelebration from "../../assets/showcase-celebration.jpg";
import { useLanguage } from "../../contexts/LanguageContext";
import { usePublicSiteContent } from "../../hooks/usePublicSiteContent";

const copy = {
  en: {
    eyebrow: "Simple 5-Step Flow",
    headingTop: "How it works in",
    headingAccent: "5 easy steps",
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
        title: "Pick a template",
        description: "Browse ready-made designs for weddings, engagements, and birthdays.",
      },
      {
        num: "02",
        title: "Add your details",
        description: "Write your names in Khmer and English, add the time, venue map, and photos.",
      },
      {
        num: "03",
        title: "Preview on mobile",
        description: "Check how your invitation looks and reads in both Khmer and English before publishing.",
      },
      {
        num: "04",
        title: "Send your link",
        description: "Copy your unique link and share it directly on Telegram, Messenger, or SMS.",
      },
      {
        num: "05",
        title: "Track RSVPs & gifts",
        description: "See who is attending, seat counts, guest wishes, and gifts in real time.",
      },
    ],
  },
  km: {
    eyebrow: "៥ ជំហានងាយៗ",
    headingTop: "របៀបបង្កើតងាយៗ",
    headingAccent: "ក្នុង ៥ ជំហាន",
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
    }, 3000);
    return () => clearInterval(timer);
  }, [paused, t.steps.length]);

  const progressWidth = `${(activeStep / (t.milestones.length - 1)) * 100}%`;
  const currentStep = t.steps[activeStep] || t.steps[0];

  return (
    <section
      id="how-it-works"
      className="bg-white py-20 md:py-28"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 lg:grid-cols-12 lg:px-8">
        {/* Left: Showcase Photo + Floating Active Step Card + 5-Step Journey */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.55 }}
          className="lg:col-span-6"
        >
          <div className="relative overflow-hidden rounded-3xl border border-[var(--color-border)] bg-white p-2.5 shadow-[0_20px_55px_rgba(48,36,58,0.08)]">
            <img
              src={siteContent.howItWorksImage || showcaseCelebration}
              alt="Celebration planning with LIKHiT DIGITAL"
              className="aspect-[16/10] w-full rounded-2xl object-cover"
            />

            {/* Floating Live Step Pill */}
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStep.num}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
                className="mt-3 flex items-center justify-between gap-3 rounded-2xl bg-[var(--color-soft-lavender)]/65 px-4 py-3 sm:absolute sm:bottom-5 sm:left-5 sm:right-5 sm:mt-0 sm:bg-white/95 sm:shadow-[0_12px_30px_rgba(48,36,58,0.14)] sm:backdrop-blur-md"
              >
                <div className="flex items-center gap-3">
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-gradient-to-r from-[#8F78A8] to-[#76539A] text-xs font-bold text-white">
                    {currentStep.num}
                  </span>
                  <div>
                    <p className="text-xs font-bold text-[var(--color-text)]">
                      {currentStep.title}
                    </p>
                    <p className="line-clamp-1 text-[11px] text-[var(--color-text-body)]">
                      {currentStep.description}
                    </p>
                  </div>
                </div>
                <span className="hidden shrink-0 rounded-full bg-[#F3EDF8] px-2.5 py-1 text-[10px] font-semibold text-[#76539A] sm:inline-block">
                  {activeStep + 1} / {t.steps.length}
                </span>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* 5-Milestone Interactive Bar */}
          <div className="relative mt-6 rounded-3xl border border-[var(--color-border)] bg-[var(--color-soft-lavender)]/40 px-3 py-5 sm:px-6">
            <div className="relative grid grid-cols-5 gap-2 text-center">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-8 right-8 top-4.5 h-0.5 bg-[var(--color-border)]"
              >
                <motion.div
                  className="h-full bg-gradient-to-r from-[#8F78A8] to-[#76539A]"
                  animate={{ width: progressWidth }}
                  transition={{ duration: 0.4, ease: "easeInOut" }}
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
                    <motion.span
                      animate={{ scale: isActive ? 1.12 : 1 }}
                      transition={{ type: "spring", stiffness: 320, damping: 22 }}
                      className={`relative grid size-9 place-items-center rounded-full border text-xs transition-colors ${
                        isActive
                          ? "border-transparent bg-gradient-to-r from-[#8F78A8] to-[#76539A] text-white shadow-[0_6px_16px_rgba(118,83,154,0.3)]"
                          : isDone
                            ? "border-[var(--color-gold)] bg-[var(--color-gold)] text-[var(--color-text)]"
                            : "border-[var(--color-border)] bg-white text-[var(--color-text-secondary)] group-hover:border-[var(--color-primary)]"
                      }`}
                    >
                      <Icon size={15} />
                    </motion.span>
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

        {/* Right: Heading + Interactive 5-Step Cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.55, delay: 0.08 }}
          className="lg:col-span-6"
        >
          <p className="type-label uppercase tracking-[0.2em] text-[var(--color-gold-dark)]">
            {t.eyebrow}
          </p>
          <h2 className="type-section mt-2 text-[var(--color-text)]">
            {t.headingTop}{" "}
            <span className="font-editorial-accent font-normal text-[var(--color-primary)]">
              {t.headingAccent}
            </span>
          </h2>

          <div className="mt-7 space-y-3">
            {t.steps.map((step, idx) => {
              const isActive = idx === activeStep;
              return (
                <motion.button
                  key={step.num}
                  type="button"
                  onClick={() => setActiveStep(idx)}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-30px" }}
                  transition={{ duration: 0.35, delay: idx * 0.06 }}
                  className={`flex w-full items-start gap-4 rounded-2xl border p-4 text-left transition-all ${
                    isActive
                      ? "border-[#C8B5D8] bg-[#FAF7FD] shadow-[0_10px_28px_rgba(118,83,154,0.08)]"
                      : "border-transparent bg-white hover:border-[var(--color-border)] hover:bg-[var(--color-soft-lavender)]/30"
                  }`}
                >
                  <span
                    className={`grid size-9 shrink-0 place-items-center rounded-full text-xs font-bold transition-colors ${
                      isActive
                        ? "bg-gradient-to-r from-[#8F78A8] to-[#76539A] text-white shadow-xs"
                        : "bg-[var(--color-soft-lavender)] text-[var(--color-primary)]"
                    }`}
                  >
                    {step.num}
                  </span>
                  <div>
                    <h3 className="type-card text-base text-[var(--color-text)]">{step.title}</h3>
                    <p className="type-body mt-0.5 text-sm text-[var(--color-text-body)]">
                      {step.description}
                    </p>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </motion.div>
      </div>
    </section>
  );
}

export default HowItWorks;
