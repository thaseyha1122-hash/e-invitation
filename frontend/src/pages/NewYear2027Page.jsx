import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Briefcase,
  Eye,
  Heart,
  Home,
  Palette,
  PartyPopper,
  PenLine,
  Search,
  Send,
  Sparkles,
  Star,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import PublicFooter from "../components/layout/PublicFooter";
import PublicNavbar from "../components/layout/PublicNavbar";
import FireworksCanvas from "../components/newyear/FireworksCanvas";
import FestiveAmbientOverlay from "../components/newyear/FestiveAmbientOverlay";
import FloatingCheersButton from "../components/newyear/FloatingCheersButton";
import FloatingFireworksButton from "../components/newyear/FloatingFireworksButton";
import GreetingCardPreview from "../components/newyear/GreetingCardPreview";
import NewYearCountdownSection, {
  HeroCountdown,
} from "../components/newyear/NewYearCountdownSection";
import heroBgImage from "../assets/newyear-2027-hero-bg.jpg";
import heroCardImage from "../assets/newyear-2027-hero-card.jpg";
import ctaBgImage from "../assets/newyear-2027-cta-bg.jpg";
import cheersBannerImg from "../assets/ny2027-demo-mem-friends.jpg";
import catLoveImg from "../assets/template-scratch-of-love.jpg";
import catFamilyImg from "../assets/showcase-celebration.jpg";
import catFriendsImg from "../assets/occasion-birthday.jpg";
import catSpecialImg from "../assets/occasion-engagement.jpg";
import catColleaguesImg from "../assets/hero-editorial.jpg";

const CATEGORY_IMAGES = {
  love: catLoveImg,
  family: catFamilyImg,
  parents: heroCardImage,
  friends: catFriendsImg,
  "special-someone": catSpecialImg,
  colleagues: catColleaguesImg,
  everyone: ctaBgImage,
};
import {
  NEW_YEAR_CATEGORIES,
  NEW_YEAR_TEMPLATES,
  getCategoryLabel,
} from "../config/newYear2027";
import { useLanguage } from "../contexts/LanguageContext";

const CATEGORY_ICONS = {
  love: Heart,
  family: Home,
  parents: UserCheck,
  friends: Users,
  "special-someone": Star,
  colleagues: Briefcase,
  everyone: Sparkles,
};

const CATEGORY_DESCRIPTIONS = {
  love: { en: "Romantic notes for your partner", km: "សារផ្អែមល្ហែមជូនគូស្នេហ៍" },
  family: { en: "Warm wishes for home", km: "ពរជ័យកក់ក្តៅជូនក្រុមគ្រួសារ" },
  parents: { en: "Gratitude & health blessings", km: "កតញ្ញូ និងពរជ័យសុខភាព" },
  friends: { en: "Cheers & fun memories", km: "ភាពរីករាយ និងអនុស្សាវរីយ៍" },
  "special-someone": { en: "Sweet words for someone rare", km: "ពាក្យពិសេសជូនមនុស្សពិសេស" },
  colleagues: { en: "Thank you & success wishes", km: "អរគុណ និងជូនពរជោគជ័យ" },
  everyone: { en: "Joyful greetings for all", km: "សារជូនពរសម្រាប់អ្នកទាំងអស់គ្នា" },
};

const FLOATING_PARTICLES = [
  { left: "6%", top: "24%", size: 5, color: "#D6B56D", duration: 6.5, delay: 0 },
  { left: "16%", top: "70%", size: 4, color: "#DC2626", duration: 7.4, delay: 0.7 },
  { left: "32%", top: "16%", size: 4, color: "#D6B56D", duration: 6.2, delay: 1.2 },
  { left: "46%", top: "78%", size: 5, color: "#D6B56D", duration: 8.0, delay: 0.4 },
  { left: "64%", top: "22%", size: 4, color: "#DC2626", duration: 7.0, delay: 1.0 },
  { left: "80%", top: "14%", size: 5, color: "#D6B56D", duration: 6.8, delay: 0.5 },
  { left: "88%", top: "68%", size: 4, color: "#DC2626", duration: 7.6, delay: 1.5 },
  { left: "93%", top: "38%", size: 4, color: "#D6B56D", duration: 6.4, delay: 0.2 },
];

const YEAR_DIGITS = ["2", "0", "2", "7"];
const FESTIVE_LIGHT_COLORS = ["#DC2626", "#D6B56D", "#991B1B", "#E6C77E"];

function NewYear2027Page() {
  const { language } = useLanguage();
  const isKm = language === "km";
  const prefersReduced = useReducedMotion();

  const [selectedCategory, setSelectedCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [previewTemplate, setPreviewTemplate] = useState(null);
  const [celebrateCount, setCelebrateCount] = useState(0);
  const [cheersCount, setCheersCount] = useState(0);
  const [heroBurst, setHeroBurst] = useState(null);
  const heroLastHoverRef = useRef(0);
  const heroAudioRef = useRef(null);
  const heroAudioStopTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (heroAudioStopTimerRef.current) {
        window.clearTimeout(heroAudioStopTimerRef.current);
      }
      if (heroAudioRef.current) {
        heroAudioRef.current.pause();
        heroAudioRef.current = null;
      }
    };
  }, []);

  const playHeroFireworkSound = () => {
    if (!heroAudioRef.current) {
      const audio = new Audio("/audio/fireworks-celebration.wav");
      audio.preload = "none";
      audio.volume = 0.55;
      heroAudioRef.current = audio;
    }
    const audio = heroAudioRef.current;
    if (heroAudioStopTimerRef.current) {
      window.clearTimeout(heroAudioStopTimerRef.current);
    }
    audio.pause();
    audio.currentTime = 0.28; // jump right into the crisp burst boom!
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {});
    }
    heroAudioStopTimerRef.current = window.setTimeout(() => {
      audio.pause();
      audio.currentTime = 0;
    }, 1250);
  };

  const fireHeroBurst = (e, big = false) => {
    if (prefersReduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const r = Math.random();
    const shape = big ? (r < 0.35 ? "heart" : r < 0.7 ? "palm" : "circle") : "circle";
    setHeroBurst({ id: `${Date.now()}-${Math.random()}`, x, y, shape, big });
  };

  const handleHeroPointerMove = (e) => {
    if (e.pointerType !== "mouse") return;
    const now = performance.now();
    if (now - heroLastHoverRef.current < 420) return;
    heroLastHoverRef.current = now;
    fireHeroBurst(e, false);
  };

  const handleHeroClick = (e) => {
    // Don't hijack clicks on buttons or links inside the hero
    if (e.target.closest("a, button")) return;
    fireHeroBurst(e, true);
    playHeroFireworkSound();
  };

  const filteredTemplates = useMemo(() => {
    const q = search.trim().toLowerCase();
    return NEW_YEAR_TEMPLATES.filter((tpl) => {
      if (selectedCategory !== "all" && !tpl.categories.includes(selectedCategory)) {
        return false;
      }
      if (!q) return true;
      return (
        tpl.name.toLowerCase().includes(q) ||
        tpl.nameKm.toLowerCase().includes(q) ||
        tpl.description.toLowerCase().includes(q) ||
        tpl.categories.some((c) => c.includes(q))
      );
    });
  }, [selectedCategory, search]);

  const scrollToTemplates = () => {
    document.getElementById("ny-templates")?.scrollIntoView({ behavior: "smooth" });
  };

  const displaySerif = isKm
    ? "'Noto Serif Khmer', 'Kantumruy Pro', serif"
    : "'Cormorant Garamond', 'Playfair Display', Georgia, serif";

  const steps = [
    {
      num: "01",
      icon: Palette,
      title: isKm ? "ជ្រើសរើសរចនាប័ទ្ម" : "Choose Your Design",
      desc: isKm
        ? "ជ្រើសរើសពីគំរូកាតជូនពរឆ្នាំថ្មីទាំង ៦។"
        : "Select from six festive designs.",
    },
    {
      num: "02",
      icon: PenLine,
      title: isKm ? "កែសម្រួលសារជូនពរ" : "Personalize Your Wishes",
      desc: isKm
        ? "បញ្ចូលឈ្មោះ សរសេរសារជាភាសាខ្មែរ ឬអង់គ្លេស និងបន្ថែមរូបថត។"
        : "Add names, edit your message in Khmer or English, and add an optional photo.",
    },
    {
      num: "03",
      icon: Send,
      title: isKm ? "ចែករំលែកសុភមង្គល" : "Share Your Happiness",
      desc: isKm
        ? "ចម្លងតំណភ្ជាប់ ឬផ្ញើតាម Telegram និង Messenger។"
        : "Copy your unique link or share through Telegram and Messenger.",
    },
  ];

  return (
    <div className="relative min-h-screen overflow-x-clip bg-white text-[#171717]">
      {/* Global Falling Petals (ផ្កាធ្លាក់) + soft ambient fireworks */}
      <FestiveAmbientOverlay />

      {/* Interactive Floating Cheers Button (stacked cleanly above Fireworks) */}
      <FloatingCheersButton
        language={language}
        externalTrigger={cheersCount}
        stackedAboveFireworks
        showMuteToggle
      />

      {/* Interactive Floating Fireworks Button + Celebration Sound */}
      <FloatingFireworksButton language={language} externalTrigger={celebrateCount} />

      <PublicNavbar />

      {/* 1. Rich Crimson-Red Celebration Hero (matches Likhit Digital brand) */}
      <section
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") fireHeroBurst(e, false);
        }}
        onPointerMove={handleHeroPointerMove}
        onClick={handleHeroClick}
        className="relative cursor-pointer overflow-hidden border-b border-[#7F1D1D]/20 bg-[#991B1B] py-14 text-white sm:py-20 lg:py-24"
      >
        {/* Luxury deep crimson & gold fireworks photography */}
        <img
          src={ctaBgImage}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
        />
        {/* Clean deep crimson overlay for high text contrast */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#7F1D1D]/80 via-[#991B1B]/55 to-[#7F1D1D]/30"
        />
        <FireworksCanvas
          colors={["#FDE68A", "#FFFFFF", "#D6B56D", "#FCA5A5"]}
          intensity="subtle"
          burstRequest={heroBurst}
          className="opacity-85"
        />

        {!prefersReduced &&
          FLOATING_PARTICLES.map((p, idx) => (
            <motion.span
              key={idx}
              aria-hidden="true"
              className="pointer-events-none absolute rounded-full"
              style={{
                left: p.left,
                top: p.top,
                width: p.size,
                height: p.size,
                backgroundColor: idx % 2 === 0 ? "#FDE68A" : "#FFFFFF",
              }}
              animate={{ y: [0, -16, 0], opacity: [0.18, 0.65, 0.18] }}
              transition={{
                duration: p.duration,
                delay: p.delay,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
          ))}

        <div className="relative z-10 mx-auto grid max-w-[1280px] items-center gap-12 px-5 lg:grid-cols-12 lg:px-8">
          {/* Left Copy */}
          <div className="text-center lg:col-span-7 lg:text-left">
            <motion.p
              initial={prefersReduced ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className={`inline-flex items-center gap-2.5 font-semibold text-[#FDE68A] ${
                isKm ? "text-[14.5px]" : "text-xs uppercase tracking-[0.16em]"
              }`}
            >
              <span className="h-px w-6 bg-[#FDE68A]" aria-hidden="true" />
              <span>{isKm ? "កាតជូនពរឥតគិតថ្លៃ · Likhit Digital" : "Free Greeting Cards · Likhit Digital"}</span>
            </motion.p>

            <motion.h1
              initial={prefersReduced ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.08 }}
              className="mt-5 font-display font-extrabold tracking-tight text-white drop-shadow-xs"
              style={{
                fontSize: isKm ? "clamp(2.2rem, 5vw, 3.6rem)" : "clamp(2.5rem, 5.2vw, 4.1rem)",
                lineHeight: 1.08,
              }}
            >
              {isKm ? "សួស្តីឆ្នាំថ្មី" : "Happy New Year"}
            </motion.h1>

            {/* Staggered White & Champagne Gold 2027 Numerals */}
            <div
              className="mt-1 flex items-center justify-center gap-1 sm:gap-2 lg:justify-start"
              aria-label="2027"
            >
              {YEAR_DIGITS.map((digit, i) => (
                <motion.span
                  key={`${digit}-${i}`}
                  initial={prefersReduced ? false : { opacity: 0, y: 26, scale: 0.92 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{
                    duration: 0.52,
                    delay: 0.14 + i * 0.08,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="bg-gradient-to-b from-[#FFFFFF] via-[#FDE68A] to-[#D6B56D] bg-clip-text font-extrabold leading-none tracking-[0.02em] text-transparent drop-shadow-xs"
                  style={{
                    fontFamily: "'Cormorant Garamond', 'Playfair Display', Georgia, serif",
                    fontSize: "clamp(4.2rem, 10.5vw, 7.2rem)",
                  }}
                >
                  {digit}
                </motion.span>
              ))}
            </div>

            <motion.p
              initial={prefersReduced ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.38 }}
              className={`mx-auto mt-5 max-w-xl leading-relaxed text-white/90 lg:mx-0 ${
                isKm ? "text-[17px] leading-[1.85] sm:text-[19px]" : "text-base sm:text-lg"
              }`}
            >
              {isKm
                ? "ចែករំលែកស្នាមញញឹម និងពរជ័យដ៏កក់ក្តៅជូនមនុស្សជាទីស្រឡាញ់ — កែសម្រួលជាភាសាខ្មែរ ឬអង់គ្លេស និងផ្ញើភ្លាមៗ។"
                : "Share happiness and special wishes with the people who matter most — customize in Khmer or English and share instantly."}
            </motion.p>

            {/* Live New Year 2027 Countdown right inside the hero banner */}
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.43 }}
            >
              <HeroCountdown isKm={isKm} reduced={prefersReduced} />
            </motion.div>

            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.48 }}
              className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row sm:flex-wrap lg:justify-start"
            >
              <motion.div
                whileHover={prefersReduced ? undefined : { y: -2 }}
                whileTap={prefersReduced ? undefined : { scale: 0.98 }}
                className="w-full sm:w-auto"
              >
                <Link
                  to="/new-year-2027/create/royal-gold"
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-white px-7 text-sm font-bold text-[#991B1B] shadow-[0_10px_28px_rgba(0,0,0,0.2)] transition hover:bg-[#FFF7F5] sm:w-auto"
                >
                  <span>{isKm ? "បង្កើតកាតជូនពរឥតគិតថ្លៃ" : "Create Your Free Greeting"}</span>
                  <ArrowRight size={16} />
                </Link>
              </motion.div>

              <motion.button
                type="button"
                whileHover={prefersReduced ? undefined : { y: -2 }}
                whileTap={prefersReduced ? undefined : { scale: 0.98 }}
                onClick={scrollToTemplates}
                className="inline-flex h-12 w-full items-center justify-center rounded-lg border border-white/40 bg-white/10 px-6 text-sm font-semibold text-white backdrop-blur-xs transition hover:border-white hover:bg-white/20 sm:w-auto"
              >
                {isKm ? "មើលគំរូទាំងអស់" : "Explore Templates"}
              </motion.button>

              <motion.button
                type="button"
                whileHover={prefersReduced ? undefined : { y: -2, scale: 1.03 }}
                whileTap={prefersReduced ? undefined : { scale: 0.94 }}
                onClick={() => setCelebrateCount((n) => n + 1)}
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg border border-[#FDE68A]/60 bg-[#D6B56D]/20 px-5 text-sm font-bold text-[#FDE68A] backdrop-blur-xs transition hover:bg-[#D6B56D] hover:text-[#7F1D1D] sm:w-auto"
              >
                <PartyPopper size={17} />
                <span>{isKm ? "បាញ់កាំជ្រួច" : "Fireworks"}</span>
              </motion.button>
            </motion.div>
          </div>

          {/* Right Floating Real Studio Greeting Card Photo */}
          <div className="mx-auto w-full max-w-[320px] lg:col-span-5 lg:max-w-[370px]">
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 24, rotate: 1.5 }}
              animate={
                prefersReduced
                  ? { opacity: 1 }
                  : {
                      opacity: 1,
                      y: [0, -10, 0],
                      rotate: [1.2, -0.4, 1.2],
                    }
              }
              transition={
                prefersReduced
                  ? { duration: 0.4 }
                  : {
                      opacity: { duration: 0.65, delay: 0.22 },
                      y: { duration: 5.5, repeat: Infinity, ease: "easeInOut" },
                      rotate: { duration: 7.5, repeat: Infinity, ease: "easeInOut" },
                    }
              }
              whileHover={prefersReduced ? undefined : { scale: 1.03, rotate: 0 }}
              className="relative"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-4 -z-10 rounded-3xl bg-[#D6B56D]/25 blur-2xl"
              />
              <Link
                to="/new-year-2027/create/royal-gold"
                className="group relative block overflow-hidden rounded-2xl border border-[#EFE3D2] bg-white p-2 shadow-[0_24px_60px_rgba(23,23,23,0.16)]"
              >
                <img
                  src={heroCardImage}
                  alt="Luxury Happy New Year 2027 greeting card preview"
                  className="aspect-[3/4] w-full rounded-xl object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <span className="absolute right-4 top-4 rounded-full bg-[#047857] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white shadow-sm">
                  {isKm ? "ឥតគិតថ្លៃ" : "Free"}
                </span>
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Real-time Countdown to Jan 1, 2027 (Asia/Phnom_Penh UTC+7) */}
      <NewYearCountdownSection />

      {/* 2. Modern Creative Recipient Categories Bento Grid */}
      <section className="relative overflow-hidden bg-[#FFF7F5] py-16 sm:py-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#D6B56D]/12 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-[#DC2626]/8 blur-3xl"
        />

        <div className="relative z-10 mx-auto max-w-[1280px] px-5 lg:px-8">
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.45 }}
            className="mx-auto max-w-2xl text-center"
          >
            <p
              className={`inline-flex items-center gap-2.5 font-semibold text-[#DC2626] ${
                isKm ? "text-[14px]" : "text-[11px] uppercase tracking-[0.16em]"
              }`}
            >
              <span className="h-[2px] w-5 bg-[#D6B56D]" aria-hidden="true" />
              <span>{isKm ? "ផ្ញើជូនអ្នកណា?" : "Recipient Categories"}</span>
            </p>
            <h2
              className="mt-3 text-2xl font-bold text-[#171717] sm:text-4xl"
              style={{ fontFamily: displaySerif }}
            >
              {isKm ? "ផ្ញើពរជ័យជូនមនុស្សគ្រប់គ្នាដែលអ្នកស្រឡាញ់" : "Send Wishes to Everyone You Love"}
            </h2>
            <p className={`mt-2.5 text-[#737373] ${isKm ? "text-[15.5px] leading-relaxed sm:text-[17px]" : "text-sm sm:text-base"}`}>
              {isKm
                ? "ជ្រើសរើសប្រភេទទំនាក់ទំនង ដើម្បីស្វែងរកគំរូកាតជូនពរ និងសារគំរូដ៏ស័ក្តិសម។"
                : "Tap any relationship to filter matching greeting cards and suggested wishes."}
            </p>
          </motion.div>

          <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
            {NEW_YEAR_CATEGORIES.map((cat, idx) => {
              const Icon = CATEGORY_ICONS[cat.id] || Sparkles;
              const active = selectedCategory === cat.id;
              const desc = CATEGORY_DESCRIPTIONS[cat.id] || { en: "", km: "" };
              const matchingCount = NEW_YEAR_TEMPLATES.filter((t) =>
                t.categories.includes(cat.id)
              ).length;
              const isFeatured = idx === 0;
              const bgPhoto = CATEGORY_IMAGES[cat.id] || ctaBgImage;

              return (
                <motion.button
                  key={cat.id}
                  type="button"
                  initial={prefersReduced ? false : { opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ duration: 0.4, delay: idx * 0.045 }}
                  whileHover={prefersReduced ? undefined : { y: -4 }}
                  whileTap={prefersReduced ? undefined : { scale: 0.98 }}
                  onClick={() => {
                    setSelectedCategory(active ? "all" : cat.id);
                    scrollToTemplates();
                  }}
                  className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl p-4 text-left text-white shadow-[0_10px_28px_rgba(23,23,23,0.12)] transition sm:p-5 ${
                    isFeatured
                      ? "col-span-2 aspect-[16/9] md:col-span-2 md:aspect-auto md:min-h-[210px]"
                      : "aspect-[4/4.3] md:aspect-auto md:min-h-[210px]"
                  } ${
                    active
                      ? "ring-3 ring-[#DC2626] ring-offset-2 ring-offset-[#FFF7F5]"
                      : "hover:shadow-[0_18px_38px_rgba(23,23,23,0.2)]"
                  }`}
                >
                  {/* Real Photo Background */}
                  <img
                    src={bgPhoto}
                    alt={isKm ? cat.labelKm : cat.label}
                    loading="lazy"
                    className="pointer-events-none absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />

                  {/* Smooth Dark / Crimson Readability Overlay */}
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 transition-opacity duration-300 ${
                      active
                        ? "bg-gradient-to-t from-[#7F1D1D]/95 via-[#991B1B]/55 to-black/20"
                        : "bg-gradient-to-t from-[#171717]/88 via-[#171717]/38 to-black/15 group-hover:from-[#7F1D1D]/90"
                    }`}
                  />

                  {/* Top Row: Icon + Count Badge */}
                  <div className="relative z-10 flex w-full items-start justify-between gap-2">
                    <span
                      className={`grid size-9 shrink-0 place-items-center rounded-xl backdrop-blur-sm transition sm:size-10 ${
                        active
                          ? "bg-[#DC2626] text-white"
                          : "bg-white/90 text-[#DC2626] group-hover:bg-[#DC2626] group-hover:text-white"
                      }`}
                    >
                      <Icon size={18} strokeWidth={2} />
                    </span>

                    <span className="rounded-full bg-black/45 px-2.5 py-0.5 text-[11px] font-bold text-white backdrop-blur-sm ring-1 ring-white/20">
                      {matchingCount} {isKm ? "គំរូ" : matchingCount === 1 ? "card" : "cards"}
                    </span>
                  </div>

                  {/* Bottom Content */}
                  <div className="relative z-10 mt-auto flex items-end justify-between gap-2 pt-6">
                    <div className="min-w-0">
                      <p
                        className={`font-display font-bold text-white drop-shadow-xs ${
                          isKm ? "text-[17px] leading-snug sm:text-[19px]" : "text-base sm:text-lg"
                        }`}
                      >
                        {isKm ? cat.labelKm : cat.label}
                      </p>
                      <p
                        className={`mt-0.5 text-white/90 drop-shadow-xs ${
                          isKm ? "text-[12.5px] leading-relaxed sm:text-[13.5px]" : "text-xs leading-snug"
                        }`}
                      >
                        {isKm ? desc.km : desc.en}
                      </p>
                    </div>
                    <span className="grid size-7 shrink-0 place-items-center rounded-full bg-white/20 text-white backdrop-blur-xs transition group-hover:translate-x-0.5 group-hover:bg-[#D6B56D] group-hover:text-[#171717]">
                      <ArrowRight size={14} />
                    </span>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Template Gallery — Clean White */}
      <section
        id="ny-templates"
        className="border-y border-[#F0E4E1] bg-white py-16 sm:py-20"
      >
        <div className="mx-auto max-w-[1280px] px-5 lg:px-8">
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-[#DC2626]">
                <span className="h-[2px] w-5 bg-[#D6B56D]" aria-hidden="true" />
                <span>{isKm ? "គំរូទាំង ៦ · ឥតគិតថ្លៃ" : "Six Festive Styles · All Free"}</span>
              </p>
              <h2
                className="mt-2 text-2xl font-bold text-[#171717] sm:text-4xl"
                style={{ fontFamily: displaySerif }}
              >
                {isKm ? "ជ្រើសរើសរចនាប័ទ្ម 2027 របស់អ្នក" : "Choose Your 2027 Design"}
              </h2>
            </div>

            <div className="relative w-full md:w-72">
              <Search
                size={15}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#737373]"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={isKm ? "ស្វែងរកគំរូ..." : "Search templates..."}
                className="h-10 w-full rounded-lg border border-[#E5E5E5] bg-[#FFF7F5]/40 pl-10 pr-3 text-sm text-[#171717] outline-none placeholder:text-[#A3A3A3] focus:border-[#DC2626] focus:bg-white"
              />
            </div>
          </div>

          {/* Single-row swipeable Filter Pills on mobile, wrapped on sm+ */}
          <div className="-mx-5 mt-5 flex flex-nowrap items-center gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:mt-6 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className={`shrink-0 whitespace-nowrap rounded-full px-4 py-1.5 font-semibold transition ${
                isKm ? "text-[13.5px] leading-snug" : "text-xs"
              } ${
                selectedCategory === "all"
                  ? "bg-[#DC2626] text-white shadow-xs"
                  : "border border-[#E5E5E5] bg-white text-[#171717] hover:border-[#DC2626] hover:text-[#DC2626]"
              }`}
            >
              {isKm ? "ទាំងអស់" : "All"} ({NEW_YEAR_TEMPLATES.length})
            </button>
            {NEW_YEAR_CATEGORIES.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`shrink-0 whitespace-nowrap rounded-full px-4 py-1.5 font-semibold transition ${
                    isKm ? "text-[13.5px] leading-snug" : "text-xs"
                  } ${
                    active
                      ? "bg-[#DC2626] text-white shadow-xs"
                      : "border border-[#E5E5E5] bg-white text-[#171717] hover:border-[#DC2626] hover:text-[#DC2626]"
                  }`}
                >
                  {isKm ? cat.labelKm : cat.label}
                </button>
              );
            })}
          </div>

          {/* Cards Grid */}
          {filteredTemplates.length === 0 ? (
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-10 rounded-xl border border-dashed border-[#E5E5E5] bg-[#FFF7F5] px-6 py-14 text-center"
            >
              <Sparkles size={24} className="mx-auto text-[#DC2626]" />
              <p className="mt-3 text-sm font-semibold text-[#171717]">
                {isKm ? "រកមិនឃើញគំរូទេ" : "No matching templates found."}
              </p>
              <p className="mt-1 text-xs text-[#737373]">
                {isKm
                  ? "សាកល្បងសម្អាតតម្រង ឬជ្រើសរើសប្រភេទផ្សេង។"
                  : "Try clearing your search or selecting another category."}
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory("all");
                  setSearch("");
                }}
                className="mt-5 rounded-lg bg-[#DC2626] px-5 py-2 text-xs font-semibold text-white hover:bg-[#991B1B]"
              >
                {isKm ? "បង្ហាញទាំងអស់" : "Reset Filters"}
              </button>
            </motion.div>
          ) : (
            <motion.div layout className="mt-6 grid grid-cols-2 gap-2.5 sm:mt-8 sm:gap-4 lg:grid-cols-4">
              <AnimatePresence mode="popLayout">
                {filteredTemplates.map((tpl, idx) => (
                  <motion.article
                    key={tpl.id}
                    layout
                    initial={prefersReduced ? false : { opacity: 0, y: 16, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={prefersReduced ? undefined : { opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.32, delay: Math.min(idx * 0.05, 0.2) }}
                    className="group flex flex-col rounded-lg border border-[var(--color-border)] bg-white p-1.5 transition duration-300 hover:border-[var(--color-primary)]/40 hover:shadow-[0_12px_28px_rgba(25,25,25,0.06)] sm:p-3"
                  >
                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() => setPreviewTemplate(tpl)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setPreviewTemplate(tpl);
                        }
                      }}
                      className="relative cursor-pointer overflow-hidden rounded-lg"
                    >
                      <GreetingCardPreview
                        templateId={tpl.id}
                        language={language}
                        mode="compact"
                      />
                      <span
                        className={`absolute right-2 top-2 rounded-full bg-[#047857] px-2 py-0.5 font-bold text-white shadow-sm sm:right-2.5 sm:top-2.5 sm:px-2.5 sm:py-0.5 ${
                          isKm ? "text-[11px] leading-snug sm:text-xs" : "text-[10px] sm:text-xs"
                        }`}
                      >
                        {isKm ? "ឥតគិតថ្លៃ" : "Free"}
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col px-0.5 pt-2.5 sm:pt-3">
                      <span
                        className={`w-fit rounded-full bg-[#FFF0F1] px-2 py-0.5 font-semibold text-[var(--color-primary)] ${
                          isKm ? "text-[12px] leading-snug" : "text-[10px] uppercase tracking-[0.06em]"
                        }`}
                      >
                        {getCategoryLabel(tpl.categories[0], language)}
                      </span>

                      <h3
                        className={`mt-1 truncate font-bold text-[var(--color-text)] ${
                          isKm ? "text-[14.5px] leading-snug sm:text-[17px]" : "text-[13px] sm:text-[17px]"
                        }`}
                      >
                        {isKm ? tpl.nameKm : tpl.name}
                      </h3>

                      <p
                        className={`mt-1 line-clamp-2 hidden leading-relaxed text-[var(--color-text-muted)] sm:mt-1.5 sm:block ${
                          isKm ? "text-[13.5px]" : "text-xs"
                        }`}
                      >
                        {isKm ? tpl.descriptionKm : tpl.description}
                      </p>

                      <div className="mt-auto flex items-center gap-1.5 pt-2.5 sm:gap-2 sm:pt-3.5">
                        <button
                          type="button"
                          onClick={() => setPreviewTemplate(tpl)}
                          aria-label={isKm ? "មើលគំរូ" : "Preview"}
                          title={isKm ? "មើលគំរូ" : "Preview"}
                          className={`inline-flex h-9 w-9 shrink-0 items-center justify-center gap-1 rounded-md border border-[var(--color-border)] bg-white font-semibold text-[var(--color-text)] transition hover:border-[var(--color-text)] sm:h-10 sm:w-auto sm:flex-1 sm:px-2.5 ${
                            isKm ? "text-[13px]" : "text-[11px]"
                          }`}
                        >
                          <Eye size={15} className="sm:size-[13px]" />
                          <span className="hidden sm:inline">{isKm ? "មើលគំរូ" : "Preview"}</span>
                        </button>
                        <Link
                          to={`/new-year-2027/create/${tpl.id}`}
                          className={`inline-flex h-9 flex-1 items-center justify-center gap-1 rounded-md bg-[var(--color-primary)] px-2 font-semibold text-white transition hover:bg-[var(--color-primary-dark)] sm:h-10 sm:px-2.5 ${
                            isKm ? "text-[13px]" : "text-[11px]"
                          }`}
                        >
                          <span>{isKm ? "ប្រើគំរូ" : "Use"}</span>
                          <ArrowRight size={13} />
                        </Link>
                      </div>
                    </div>
                  </motion.article>
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </div>
      </section>

      {/* 4. How It Works — Modern Structured Step Cards */}
      <section className="relative overflow-hidden bg-[#FFF7F5] py-14 sm:py-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 top-1/2 h-64 w-64 -translate-y-1/2 rounded-full bg-[#D6B56D]/10 blur-3xl"
        />

        <div className="relative z-10 mx-auto max-w-[1280px] px-5 lg:px-8">
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.45 }}
            className="text-center"
          >
            <p
              className={`inline-flex items-center gap-2.5 font-semibold text-[#DC2626] ${
                isKm ? "text-[14px]" : "text-[11px] uppercase tracking-[0.16em]"
              }`}
            >
              <span className="h-[2px] w-5 bg-[#D6B56D]" aria-hidden="true" />
              <span>{isKm ? "របៀបប្រើប្រាស់" : "How It Works"}</span>
            </p>
            <h2
              className={`mt-3 font-bold text-[#171717] ${
                isKm ? "text-[26px] leading-snug sm:text-4xl" : "text-2xl sm:text-4xl"
              }`}
              style={{ fontFamily: displaySerif }}
            >
              {isKm ? "៣ ជំហានងាយៗ" : "Three Simple Steps"}
            </h2>
          </motion.div>

          <div className="relative mt-9 grid gap-4 md:mt-12 md:grid-cols-3 md:gap-6">
            {steps.map((step, idx) => {
              const Icon = step.icon;
              return (
                <motion.div
                  key={step.num}
                  initial={prefersReduced ? false : { opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ duration: 0.42, delay: idx * 0.1 }}
                  whileHover={prefersReduced ? undefined : { y: -4 }}
                  className="group relative flex items-start gap-4 overflow-hidden rounded-2xl border border-[#F0E1DD] bg-white p-5 text-left shadow-[0_8px_24px_rgba(23,23,23,0.04)] transition hover:border-[#DC2626]/35 hover:shadow-[0_14px_32px_rgba(23,23,23,0.08)] md:flex-col md:items-start md:p-6"
                >
                  {/* Top gold accent bar */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#DC2626] via-[#D6B56D] to-[#DC2626]/40 opacity-80"
                  />

                  {/* Subtle corner watermark numeral on desktop */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-4 top-3 font-semibold leading-none text-[#FFF0EB] transition group-hover:text-[#FDE2DD]"
                    style={{
                      fontFamily: "'Cormorant Garamond', 'Playfair Display', Georgia, serif",
                      fontSize: "52px",
                    }}
                  >
                    {step.num}
                  </span>

                  {/* Icon Badge */}
                  <div className="relative z-10 flex shrink-0 flex-col items-center gap-1.5">
                    <span className="grid size-12 place-items-center rounded-2xl bg-gradient-to-br from-[#FFF7F5] to-[#FEE8E5] text-[#DC2626] ring-1 ring-[#F4D3CE] transition group-hover:from-[#DC2626] group-hover:to-[#991B1B] group-hover:text-white group-hover:ring-transparent">
                      <Icon size={21} strokeWidth={1.85} />
                    </span>
                    <span className="rounded-full bg-[#FFF7F5] px-2 py-px text-[10px] font-bold text-[#9C6B2F] ring-1 ring-[#EBD8B7] md:hidden">
                      {step.num}
                    </span>
                  </div>

                  {/* Content */}
                  <div className="relative z-10 min-w-0 flex-1 md:mt-5">
                    <h3
                      className={`font-display font-bold text-[#171717] ${
                        isKm ? "text-[18px] leading-snug sm:text-[19px]" : "text-lg"
                      }`}
                    >
                      {step.title}
                    </h3>
                    <p
                      className={`mt-1.5 leading-relaxed text-[#737373] ${
                        isKm ? "text-[14.5px] leading-[1.8]" : "text-sm"
                      }`}
                    >
                      {step.desc}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Cheers & Celebration Banner */}
      <section className="bg-white px-5 pt-14 sm:pt-16 lg:px-8">
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.5 }}
          className="relative mx-auto max-w-[1280px] overflow-hidden rounded-2xl bg-[#1F140E] shadow-[0_20px_50px_rgba(23,23,23,0.16)]"
        >
          <img
            src={cheersBannerImg}
            alt={isKm ? "ការអបអរសាទរឆ្នាំថ្មី ២០២៧" : "Friends celebrating New Year 2027 together"}
            loading="lazy"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#1A100A]/92 via-[#2B170D]/72 to-[#1A100A]/25"
          />

          <div className="relative z-10 flex flex-col items-start justify-between gap-6 px-6 py-12 text-white sm:px-10 sm:py-16 md:flex-row md:items-center">
            <div className="max-w-xl">
              <p
                className={`inline-flex items-center gap-2 font-semibold text-[#FDE68A] ${
                  isKm ? "text-[13.5px]" : "text-[11px] uppercase tracking-[0.18em]"
                }`}
              >
                <span className="h-px w-5 bg-[#FDE68A]" aria-hidden="true" />
                <span>{isKm ? "អបអរសាទរពេលវេលាពិសេស" : "Cheers & Celebration"}</span>
              </p>
              <h2
                className="mt-3 text-2xl font-bold text-white sm:text-4xl"
                style={{ fontFamily: displaySerif }}
              >
                {isKm ? "ជល់កែវអបអរឆ្នាំថ្មី ២០២៧!" : "Cheers to 2027!"}
              </h2>
              <p
                className={`mt-2.5 text-white/88 ${
                  isKm ? "text-[15px] leading-[1.85]" : "text-sm leading-relaxed sm:text-base"
                }`}
              >
                {isKm
                  ? "លើកកែវអបអរសាទរជាមួយមិត្តភក្តិ និងមនុស្សជាទីស្រឡាញ់ សម្រាប់អនុស្សាវរីយ៍ឆ្នាំ ២០២៦ និងឆ្នាំថ្មីដ៏ភ្លឺស្វាង។"
                  : "Raise a glass with friends and loved ones to toast unforgettable 2026 memories and a joyful 2027 ahead."}
              </p>
            </div>

            <motion.button
              type="button"
              whileHover={prefersReduced ? undefined : { y: -2, scale: 1.03 }}
              whileTap={prefersReduced ? undefined : { scale: 0.95 }}
              onClick={() => setCheersCount((n) => n + 1)}
              className="inline-flex h-12 shrink-0 items-center justify-center gap-2.5 rounded-xl border border-[#FDE68A]/70 bg-gradient-to-r from-[#F59E0B] to-[#D97706] px-6 text-sm font-bold text-white shadow-[0_10px_28px_rgba(217,119,6,0.42)] transition hover:from-[#FBBF24] hover:to-[#F59E0B]"
            >
              <span aria-hidden="true" className="text-lg leading-none">
                🍺
              </span>
              <span>{isKm ? "ជល់កែវអបអរ!" : "Raise a Glass"}</span>
            </motion.button>
          </div>
        </motion.div>
      </section>

      {/* 5. Branded Crimson Call-to-Action */}
      <section className="bg-white px-5 py-14 sm:py-16 lg:px-8">
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.5 }}
          className="relative mx-auto max-w-[1280px] overflow-hidden rounded-2xl bg-[#8C1515] px-6 py-16 text-center text-white shadow-[0_24px_60px_rgba(140,21,21,0.28)] sm:px-10 sm:py-20"
        >
          <img
            src={ctaBgImage}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(90,10,10,0.45),rgba(120,16,16,0.2))]"
          />
          <FireworksCanvas colors={["#D6B56D", "#FFFFFF", "#FDE68A"]} intensity="subtle" />

          <div className="relative z-10 mx-auto max-w-2xl">
            <p
              className={`inline-flex items-center gap-2.5 font-semibold text-[#FDE68A] ${
                isKm ? "text-[14px]" : "text-xs uppercase tracking-[0.18em]"
              }`}
            >
              <span className="h-px w-6 bg-[#D6B56D]" aria-hidden="true" />
              <span>{isKm ? "សេវាកម្មឥតគិតថ្លៃសម្រាប់គ្រប់គ្នា" : "Complimentary Digital Greetings"}</span>
              <span className="h-px w-6 bg-[#D6B56D]" aria-hidden="true" />
            </p>
            <h2
              className={`mt-5 font-bold text-white drop-shadow-sm ${
                isKm ? "text-3xl leading-[1.35] sm:text-5xl" : "text-3xl sm:text-5xl"
              }`}
              style={{ fontFamily: displaySerif }}
            >
              {isKm ? "ធ្វើឱ្យឆ្នាំថ្មីរបស់មនុស្សម្នាក់ពិសេស" : "Make Someone's New Year Special"}
            </h2>
            <p
              className={`mx-auto mt-4 max-w-xl text-white/95 ${
                isKm ? "text-[16px] leading-[1.85] sm:text-[18px]" : "text-sm leading-relaxed sm:text-base"
              }`}
            >
              {isKm
                ? "សារជូនពរតូចមួយអាចបង្កើតអនុស្សាវរីយ៍ដ៏ស្រស់ស្អាត។ បង្កើតកាតជូនពររបស់អ្នកថ្ងៃនេះដោយឥតគិតថ្លៃ។"
                : "A small greeting can create a beautiful memory. Create yours today, completely free."}
            </p>

            <motion.div
              whileHover={prefersReduced ? undefined : { y: -2 }}
              whileTap={prefersReduced ? undefined : { scale: 0.98 }}
              className="mt-8 inline-block"
            >
              <Link
                to="/new-year-2027/create/royal-gold"
                className={`inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-white px-8 font-bold text-[#991B1B] shadow-lg transition hover:bg-[#FFF7F5] ${
                  isKm ? "text-[15.5px]" : "text-sm"
                }`}
              >
                <span>{isKm ? "បង្កើតកាតជូនពរឥតគិតថ្លៃ" : "Create Your Free Greeting"}</span>
                <ArrowRight size={16} />
              </Link>
            </motion.div>
          </div>
        </motion.div>
      </section>

      <PublicFooter />

      {/* Preview Modal */}
      <AnimatePresence>
        {previewTemplate && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#171717]/65 p-4 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            onClick={() => setPreviewTemplate(null)}
          >
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={prefersReduced ? undefined : { opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.2 }}
              className="w-full max-w-lg rounded-2xl border border-[#EFEFEF] bg-white p-4 shadow-2xl sm:p-5"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-display text-base font-bold text-[#171717]">
                  {isKm ? previewTemplate.nameKm : previewTemplate.name}
                </h3>
                <button
                  type="button"
                  onClick={() => setPreviewTemplate(null)}
                  aria-label="Close preview"
                  className="grid size-8 place-items-center rounded-full bg-[#FFF7F5] text-[#171717] hover:bg-[#FEE2E2]"
                >
                  <X size={16} />
                </button>
              </div>

              <GreetingCardPreview
                templateId={previewTemplate.id}
                language={language}
                relationship={previewTemplate.categories[0] || "everyone"}
                mode="studio"
              />

              <div className="mt-4 flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setPreviewTemplate(null)}
                  className="h-11 flex-1 rounded-lg border border-[#E5E5E5] bg-white text-xs font-semibold text-[#171717] hover:border-[#171717]"
                >
                  {isKm ? "បិទ" : "Close"}
                </button>
                <Link
                  to={`/new-year-2027/create/${previewTemplate.id}`}
                  className="inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#DC2626] text-xs font-semibold text-white hover:bg-[#991B1B]"
                >
                  <span>{isKm ? "ប្រើគំរូនេះ" : "Use This Template"}</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default NewYear2027Page;
