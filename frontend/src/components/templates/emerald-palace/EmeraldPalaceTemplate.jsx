import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import {
  CalendarDays,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  Copy,
  ExternalLink,
  Heart,
  Home,
  MapPin,
  MessageCircleHeart,
  RotateCw,
  Send,
  Sparkles,
  Volume2,
  VolumeX,
  X,
  ZoomIn,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  DURATION,
  EASE_IN_OUT,
  EASE_OUT,
  splitGraphemes,
} from "../../../motion/config";
import { Reveal, SectionDividerLine } from "../../../motion/Reveal";
import TemplateMusicPlayer from "../shared/TemplateMusicPlayer";
import {
  DiamondOrnament,
  DoubleBorder,
  KbachCorner,
  KbachTexture,
  LotusDivider,
} from "./EmeraldDecorations";
import { emeraldPalaceLabels } from "./emeraldPalaceCopy";

const LANG_STORAGE_KEY = "evora_emerald_lang";

/* -------------------------------------------------------------------------- */
/*  Sub-components for Emerald Palace (Creative Edition)                      */
/* -------------------------------------------------------------------------- */

function GoldDustParticles({ active }) {
  const prefersReduced = useReducedMotion();
  const particles = useMemo(
    () =>
      Array.from({ length: 16 }, (_, i) => ({
        id: i,
        left: `${6 + ((i * 19) % 88)}%`,
        size: 2 + (i % 3),
        duration: 11 + (i % 7),
        delay: (i % 5) * 1.4,
      })),
    []
  );

  if (prefersReduced || !active) return null;

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {particles.map((p) => (
        <motion.span
          key={p.id}
          className="absolute bottom-0 rounded-full bg-[#C5A45B]"
          style={{
            left: p.left,
            width: p.size,
            height: p.size,
          }}
          initial={{ y: 0, opacity: 0 }}
          animate={{ y: -420, opacity: [0, 0.55, 0] }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            repeat: Infinity,
            ease: "linear",
          }}
        />
      ))}
    </div>
  );
}

function FlipPortraitCard({
  imageUrl,
  name,
  roleLabel,
  parentsLabel,
  parents,
  intro,
  tapHint,
  tapBackHint,
  titleFont,
  titleWeightClass,
  direction = "left",
}) {
  const [flipped, setFlipped] = useState(false);
  const prefersReduced = useReducedMotion();
  const initialX = prefersReduced ? 0 : direction === "left" ? -40 : 40;

  return (
    <motion.div
      initial={{ opacity: 0, x: initialX }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 1.2, delay: direction === "left" ? 0.1 : 0.28, ease: EASE_OUT }}
      className="flex flex-col items-center text-center"
    >
      <button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        aria-label={`${name} — ${flipped ? tapBackHint : tapHint}`}
        className="group relative w-full max-w-[190px] cursor-pointer focus:outline-none"
        style={{ perspective: 1000 }}
      >
        <motion.div
          animate={{ rotateY: flipped ? 180 : 0 }}
          transition={
            prefersReduced
              ? { duration: 0 }
              : { duration: 0.9, ease: EASE_IN_OUT }
          }
          style={{ transformStyle: "preserve-3d" }}
          className="relative aspect-[3/4] w-full"
        >
          {/* Front: Portrait */}
          <div
            className="absolute inset-0 overflow-hidden rounded-t-full border-2 border-[#C5A45B] bg-[#063F32] p-1 shadow-md"
            style={{ backfaceVisibility: "hidden" }}
          >
            <div className="relative h-full w-full overflow-hidden rounded-t-full">
              {imageUrl ? (
                <img
                  src={imageUrl}
                  alt={name}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-[#0B5945] text-[#C5A45B]">
                  <span className="text-3xl font-bold" style={{ fontFamily: titleFont }}>
                    {name.slice(0, 1)}
                  </span>
                </div>
              )}
              <span className="absolute bottom-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-[#063F32]/80 text-[#E8DCC1] backdrop-blur-xs">
                <RotateCw size={12} />
              </span>
            </div>
          </div>

          {/* Back: Personal Introduction */}
          <div
            className="absolute inset-0 flex flex-col items-center justify-center rounded-t-full border-2 border-[#C5A45B] bg-[#063F32] px-4 py-5 text-[#F8F4E9] shadow-md"
            style={{
              backfaceVisibility: "hidden",
              transform: "rotateY(180deg)",
            }}
          >
            <p className="text-[11px] font-semibold text-[#C5A45B]">{roleLabel}</p>
            <p className="mt-2 text-xs leading-relaxed text-[#E8DCC1]">
              {intro || name}
            </p>
            <span className="mt-3 inline-flex items-center gap-1 text-[10px] text-[#C5A45B]/80">
              <RotateCw size={10} />
              {tapBackHint}
            </span>
          </div>
        </motion.div>
      </button>

      <p className="mt-3.5 text-xs font-semibold text-[#0B5945]">{roleLabel}</p>
      <h3
        className={`mt-1 text-xl text-[#063F32] ${titleWeightClass}`}
        style={{ fontFamily: titleFont }}
      >
        {name}
      </h3>
      {parents && (
        <p className="mt-1.5 text-xs leading-relaxed text-[#3D4E47]">
          <span className="block text-[11px] font-semibold text-[#0B5945]/80">
            {parentsLabel}
          </span>
          {parents}
        </p>
      )}
    </motion.div>
  );
}

function CountdownDigit({ value, label }) {
  const prefersReduced = useReducedMotion();
  const display = String(value).padStart(2, "0");

  return (
    <div className="rounded-xl border border-[#C5A45B]/45 bg-[#0B5945]/60 px-2 py-3.5 text-center backdrop-blur-xs">
      <div className="relative flex h-10 items-center justify-center overflow-hidden">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={display}
            initial={prefersReduced ? false : { y: 12, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={prefersReduced ? undefined : { y: -12, opacity: 0 }}
            transition={{ duration: DURATION.fast, ease: EASE_OUT }}
            className="text-3xl font-bold tabular-nums text-[#C5A45B]"
          >
            {display}
          </motion.span>
        </AnimatePresence>
      </div>
      <p className="mt-1 text-xs font-medium text-[#E8DCC1]">{label}</p>
    </div>
  );
}

function CeremonyPath({ schedule, isKm }) {
  const containerRef = useRef(null);
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 0.8", "end 0.7"],
  });
  const lineScaleY = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <div ref={containerRef} className="relative mt-8 pl-7">
      {/* Background track */}
      <div
        aria-hidden="true"
        className="absolute bottom-2 left-[11px] top-2 w-px bg-[#C5A45B]/25"
      />
      {/* Scroll-drawn gold line */}
      <motion.div
        aria-hidden="true"
        style={
          prefersReduced
            ? undefined
            : { scaleY: lineScaleY, originY: 0 }
        }
        className="absolute bottom-2 left-[11px] top-2 w-[2px] bg-[#C5A45B]"
      />

      <div className="space-y-4">
        {schedule.map((item, idx) => {
          const title = isKm ? item.titleKm || item.titleEn : item.titleEn || item.titleKm;
          const place = isKm ? item.placeKm || item.placeEn : item.placeEn || item.placeKm;
          const slideX = prefersReduced ? 0 : idx % 2 === 0 ? -18 : 18;

          return (
            <motion.div
              key={`${item.time}-${idx}`}
              initial={prefersReduced ? false : { opacity: 0, x: slideX }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.85, delay: idx * 0.14, ease: EASE_OUT }}
              className="relative"
            >
              {/* Spring-popping gold node */}
              <motion.span
                initial={prefersReduced ? false : { scale: 0 }}
                whileInView={{ scale: 1 }}
                viewport={{ once: true, amount: 0.5 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                className="absolute -left-[22px] top-5 h-3.5 w-3.5 rounded-full border-2 border-[#FDFBF6] bg-[#C5A45B] shadow-xs"
                aria-hidden="true"
              />

              <div className="rounded-xl border border-[#C5A45B]/35 bg-white p-4 shadow-2xs">
                <div className="flex items-center gap-2 text-xs font-bold text-[#0B5945]">
                  <Clock size={14} className="shrink-0 text-[#C5A45B]" />
                  <span>{item.time}</span>
                </div>
                <p className="mt-1.5 text-[17px] font-bold text-[#063F32]">{title}</p>
                {place && (
                  <p className="mt-0.5 text-sm text-[#3D4E47]">{place}</p>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

function WishesWall({ wishes, title }) {
  const [paused, setPaused] = useState(false);
  const prefersReduced = useReducedMotion();

  if (!wishes || wishes.length === 0) return null;

  const items = wishes.length >= 2 && !prefersReduced ? [...wishes, ...wishes] : wishes;

  return (
    <div className="mt-8">
      <p className="mb-3 text-center text-sm font-bold text-[#0B5945]">{title}</p>
      <div
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onTouchStart={() => setPaused(true)}
        onTouchEnd={() => setPaused(false)}
        className="relative max-h-56 overflow-hidden rounded-xl border border-[#C5A45B]/35 bg-[#F8F4E9]/70 p-3"
      >
        <motion.div
          animate={
            prefersReduced || paused || wishes.length < 2
              ? undefined
              : { y: ["0%", "-50%"] }
          }
          transition={{
            duration: Math.max(18, wishes.length * 6),
            repeat: Infinity,
            ease: "linear",
          }}
          className="space-y-2.5"
        >
          {items.map((w, idx) => (
            <div
              key={`${w.id || w.guestName}-${idx}`}
              className="rounded-lg border border-[#C5A45B]/25 bg-white px-3.5 py-2.5 text-left"
            >
              <p className="text-xs font-bold text-[#063F32]">{w.guestName}</p>
              {w.message && (
                <p className="mt-0.5 text-sm leading-relaxed text-[#3D4E47]">{w.message}</p>
              )}
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  );
}

function AnimatedCheckmark() {
  const prefersReduced = useReducedMotion();
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true">
      <motion.path
        d="M5 13l4 4L19 7"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={prefersReduced ? false : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.6, ease: EASE_OUT }}
      />
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/*  Main Emerald Palace Template                                              */
/* -------------------------------------------------------------------------- */

function EmeraldPalaceTemplate({
  data = {},
  defaultLanguage = "km",
  showCountdown = true,
  showGallery = true,
  showRsvp = true,
  musicUrl = "",
  guestName: guestNameProp = "",
  embedded = false,
  initialOpened,
  wishes: wishesProp,
  onSubmitRsvp,
}) {
  const [lang, setLang] = useState(() => {
    try {
      const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
      if (saved === "km" || saved === "en") return saved;
    } catch {
      // ignore storage errors
    }
    return defaultLanguage;
  });

  // Read ?guest= query param when guestName prop is not provided
  const resolvedGuestName = useMemo(() => {
    if (guestNameProp) return guestNameProp;
    if (typeof window === "undefined") return "";
    const params = new URLSearchParams(window.location.search);
    return params.get("guest")?.trim() || "";
  }, [guestNameProp]);

  const [gatesOpening, setGatesOpening] = useState(false);
  const [opened, setOpened] = useState(
    initialOpened !== undefined ? Boolean(initialOpened) : embedded
  );
  const primaryHex = data.primaryColor || "#4B5637";
  const accentHex = data.accentColor || "#D5B16A";
  const coverPhoto =
    data.coverImageUrl ||
    data.heroImageUrl ||
    (Array.isArray(data.gallery) && data.gallery[0]?.url) ||
    "";
  const [lightboxIdx, setLightboxIdx] = useState(-1);
  const [coverLightboxOpen, setCoverLightboxOpen] = useState(false);
  const [copiedAddress, setCopiedAddress] = useState(false);
  const [tabVisible, setTabVisible] = useState(true);
  const [muted, setMuted] = useState(false);
  const [activeNav, setActiveNav] = useState("ep-home");
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0, isToday: false });

  const scrollToSection = (sectionId) => {
    setActiveNav(sectionId);
    if (sectionId === "ep-home") {
      heroRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    const el = document.getElementById(sectionId);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const prefersReduced = useReducedMotion();
  const heroRef = useRef(null);
  const coupleSectionRef = useRef(null);
  const heroInView = useInView(heroRef, { amount: 0.2 });

  const { scrollYProgress: coupleScroll } = useScroll({
    target: coupleSectionRef,
    offset: ["start end", "end start"],
  });
  const coupleParallaxY = useTransform(coupleScroll, [0, 1], [-18, 18]);

  const [localWishes, setLocalWishes] = useState([]);
  const [rsvpForm, setRsvpForm] = useState({
    guestName: resolvedGuestName,
    phone: "",
    guestCount: 1,
    status: "ATTENDING",
    message: "",
  });
  const [rsvpSubmitting, setRsvpSubmitting] = useState(false);
  const [rsvpSuccess, setRsvpSuccess] = useState("");
  const [rsvpError, setRsvpError] = useState("");

  useEffect(() => {
    if (resolvedGuestName) {
      setRsvpForm((f) => ({ ...f, guestName: f.guestName || resolvedGuestName }));
    }
  }, [resolvedGuestName]);

  useEffect(() => {
    const onVisChange = () => setTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVisChange);
    return () => document.removeEventListener("visibilitychange", onVisChange);
  }, []);

  useEffect(() => {
    if (!data.eventDate) return undefined;
    const targetMs = new Date(data.eventDate).getTime();
    if (Number.isNaN(targetMs)) return undefined;
    const tick = () => {
      const now = Date.now();
      const diff = Math.max(0, targetMs - now);
      setCountdown({
        days: Math.floor(diff / 86400000),
        hours: Math.floor((diff / 3600000) % 24),
        minutes: Math.floor((diff / 60000) % 60),
        seconds: Math.floor((diff / 1000) % 60),
        isToday: diff === 0,
      });
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [data.eventDate]);

  const isKm = lang === "km";
  const t = emeraldPalaceLabels[lang] || emeraldPalaceLabels.km;
  const coverDateDisplay = useMemo(() => {
    if (!data.eventDate) return isKm ? "ថ្ងៃសៅរ៍ ទី១៤ ខែកុម្ភៈ ឆ្នាំ២០២៦" : "Saturday, February 14, 2026";
    const d = new Date(data.eventDate);
    if (Number.isNaN(d.getTime())) return String(data.eventDate);
    const formatted = d.toLocaleDateString(isKm ? "km-KH" : "en-US", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
    return data.startTime ? `${formatted} · ${data.startTime}` : formatted;
  }, [data.eventDate, data.startTime, isKm]);

  const coupleName = isKm && data.coupleKm ? data.coupleKm : data.coupleEn || "Odom & Sowon";
  const groomName = isKm && data.groomNameKm ? data.groomNameKm : data.groomNameEn || "Odom";
  const brideName = isKm && data.brideNameKm ? data.brideNameKm : data.brideNameEn || "Sowon";
  const groomParents = isKm && data.groomParentsKm ? data.groomParentsKm : data.groomParentsEn;
  const brideParents = isKm && data.brideParentsKm ? data.brideParentsKm : data.brideParentsEn;
  const groomIntro = isKm ? data.groomIntroKm || data.groomIntroEn : data.groomIntroEn || data.groomIntroKm;
  const brideIntro = isKm ? data.brideIntroKm || data.brideIntroEn : data.brideIntroEn || data.brideIntroKm;
  const introMessage = isKm && data.messageKm ? data.messageKm : data.messageEn;
  const venueName = isKm && data.venueNameKm ? data.venueNameKm : data.venueNameEn;
  const venueAddress = isKm && data.venueAddressKm ? data.venueAddressKm : data.venueAddressEn;
  const schedule = Array.isArray(data.schedule) ? data.schedule : [];
  const gallery = Array.isArray(data.gallery) ? data.gallery : [];
  const wishes = useMemo(
    () => [...localWishes, ...(wishesProp || data.wishes || [])],
    [localWishes, wishesProp, data.wishes]
  );

  // Keyboard navigation for lightbox
  useEffect(() => {
    if (!coverLightboxOpen) return undefined;
    const handleEsc = (e) => {
      if (e.key === "Escape") setCoverLightboxOpen(false);
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [coverLightboxOpen]);

  useEffect(() => {
    if (lightboxIdx < 0 || gallery.length === 0) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setLightboxIdx(-1);
      if (e.key === "ArrowLeft") setLightboxIdx((i) => (i - 1 + gallery.length) % gallery.length);
      if (e.key === "ArrowRight") setLightboxIdx((i) => (i + 1) % gallery.length);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [lightboxIdx, gallery.length]);

  const toggleLanguage = () => {
    const next = isKm ? "en" : "km";
    setLang(next);
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, next);
    } catch {
      // ignore
    }
  };

  const handleOpenGates = () => {
    if (gatesOpening || opened) return;
    if (prefersReduced) {
      setOpened(true);
      return;
    }
    setGatesOpening(true);
    setTimeout(() => {
      setOpened(true);
    }, 2000);
  };

  const handleCopyAddress = async () => {
    const text = [venueName, venueAddress].filter(Boolean).join(", ");
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedAddress(true);
      setTimeout(() => setCopiedAddress(false), 2200);
    } catch {
      // ignore clipboard error
    }
  };

  const formattedDate = data.eventDate
    ? new Date(data.eventDate).toLocaleDateString(isKm ? "km-KH" : "en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "Date TBD";

  const mapQuery = encodeURIComponent(venueAddress || venueName || "Phnom Penh, Cambodia");
  const directionsUrl = data.mapUrl || `https://maps.google.com/?q=${mapQuery}`;
  const mapEmbedUrl = `https://maps.google.com/maps?q=${mapQuery}&t=&z=15&ie=UTF8&iwloc=&output=embed`;

  const handleRsvp = async (e) => {
    e.preventDefault();
    if (!rsvpForm.guestName.trim()) {
      setRsvpError(t.namePlaceholder);
      return;
    }
    setRsvpSubmitting(true);
    setRsvpError("");
    setRsvpSuccess("");
    try {
      if (onSubmitRsvp) {
        await onSubmitRsvp(rsvpForm);
      }
      if (rsvpForm.message.trim()) {
        setLocalWishes((prev) => [
          {
            id: `local-${Date.now()}`,
            guestName: rsvpForm.guestName.trim(),
            message: rsvpForm.message.trim(),
          },
          ...prev,
        ]);
      }
      setRsvpSuccess(t.rsvpSent);
      setRsvpForm({
        guestName: resolvedGuestName,
        phone: "",
        guestCount: 1,
        status: "ATTENDING",
        message: "",
      });
    } catch (err) {
      setRsvpError(err.message || "Unable to submit RSVP");
    } finally {
      setRsvpSubmitting(false);
    }
  };

  // Typography tokens from task6.md
  const titleFont = isKm ? '"Moul", serif' : '"Cormorant Garamond", Georgia, serif';
  const bokorFont = '"Bokor", "Moul", serif';
  const bodyFont = isKm ? '"Battambang", "Noto Serif Khmer", serif' : '"Inter", sans-serif';
  const titleWeightClass = isKm
    ? "font-normal leading-[1.55]"
    : "font-semibold leading-tight tracking-[0.02em]";

  // Split Khmer invitation line by grapheme for safe Intl.Segmenter reveal
  const greetingGraphemes = useMemo(
    () => splitGraphemes(t.honoredGuestPrefix),
    [t.honoredGuestPrefix]
  );

  return (
    <div
      className={`${embedded ? "min-h-full" : "min-h-screen"} relative overflow-x-hidden bg-[#042A21] text-[#063F32]`}
      style={{
        fontFamily: bodyFont,
        lineHeight: isKm ? 1.75 : 1.6,
      }}
    >
      {/* Persistent Top Header: Frosted KH/EN Switch + Sound Button */}
      <header
        className={`${
          embedded
            ? "sticky top-0 z-50 w-full"
            : "fixed left-1/2 top-0 z-50 w-full max-w-[480px] -translate-x-1/2"
        } pointer-events-none flex items-center justify-between px-4 py-3`}
      >
        <button
          type="button"
          onClick={toggleLanguage}
          aria-label={isKm ? "Switch to English" : "ប្ដូរទៅភាសាខ្មែរ"}
          className="pointer-events-auto inline-flex h-10 items-center gap-2 rounded-full border border-[#D5B16A]/45 bg-[#1B2B1E]/65 px-3 text-xs font-bold shadow-[0_6px_18px_rgba(0,0,0,0.28),inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-md transition hover:border-[#D5B16A]/80"
        >
          <span className={isKm ? "text-[#F1D48A]" : "text-white/45"}>ខ្មែរ</span>
          <span className="relative flex h-5 w-9 items-center rounded-full border border-[#D5B16A]/50 bg-[#2F3A22] p-0.5">
            <motion.span
              layout
              transition={{ type: "spring", stiffness: 500, damping: 32 }}
              className={`size-3.5 rounded-full bg-gradient-to-b from-[#F4DDA0] to-[#C8A14B] shadow-xs ${
                isKm ? "ml-0" : "ml-auto"
              }`}
            />
          </span>
          <span className={!isKm ? "text-[#F1D48A]" : "text-white/45"}>EN</span>
        </button>

        <button
          type="button"
          onClick={() => setMuted((m) => !m)}
          aria-label={muted ? "Unmute music" : "Mute music"}
          title={muted ? "Unmute" : "Mute"}
          className="pointer-events-auto grid size-10 place-items-center rounded-full bg-[#FF1F5A] text-white shadow-[0_6px_18px_rgba(255,31,90,0.45)] transition hover:brightness-105 active:scale-95"
        >
          {muted ? <VolumeX size={17} /> : <Volume2 size={17} />}
        </button>
      </header>

      {/* 1. THE GATES (Scalloped Cameo Opening Cover) */}
      <AnimatePresence>
        {(!opened || !embedded) && (
          <motion.div
            key="palace-gates"
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45 }}
            className={`${
              embedded ? "relative min-h-[792px] w-full" : "relative min-h-screen w-full"
            } mx-auto flex max-w-[480px] items-center justify-center overflow-hidden shadow-2xl`}
            style={{ backgroundColor: primaryHex }}
            onWheel={(e) => {
              if (embedded && e.deltaY > 28 && !gatesOpening) handleOpenGates();
            }}
          >
            {/* Left & Right Sliding Floral Kbach Doors */}
            <motion.div
              animate={gatesOpening ? { x: "-100%" } : { x: "0%" }}
              transition={{ duration: 1.85, ease: EASE_IN_OUT }}
              className="absolute inset-y-0 left-0 w-1/2 overflow-hidden"
              style={{ backgroundColor: primaryHex }}
            >
              <svg className="h-full w-full opacity-[0.18]" aria-hidden="true">
                <defs>
                  <pattern
                    id="ep-khmer-tile-l"
                    width="58"
                    height="58"
                    patternUnits="userSpaceOnUse"
                  >
                    <g fill="none" stroke={accentHex} strokeWidth="0.9">
                      <path d="M29 6 C35 16, 42 23, 52 29 C42 35, 35 42, 29 52 C23 42, 16 35, 6 29 C16 23, 23 16, 29 6 Z" />
                      <path d="M29 14 C33 21, 37 25, 44 29 C37 33, 33 37, 29 44 C25 37, 21 33, 14 29 C21 25, 25 21, 29 14 Z" />
                      <circle cx="29" cy="29" r="3.2" />
                      <circle cx="0" cy="0" r="2.2" />
                      <circle cx="58" cy="0" r="2.2" />
                      <circle cx="0" cy="58" r="2.2" />
                      <circle cx="58" cy="58" r="2.2" />
                    </g>
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#ep-khmer-tile-l)" />
              </svg>
            </motion.div>

            <motion.div
              animate={gatesOpening ? { x: "100%" } : { x: "0%" }}
              transition={{ duration: 1.85, ease: EASE_IN_OUT }}
              className="absolute inset-y-0 right-0 w-1/2 overflow-hidden"
              style={{ backgroundColor: primaryHex }}
            >
              <svg className="h-full w-full opacity-[0.18]" aria-hidden="true">
                <defs>
                  <pattern
                    id="ep-khmer-tile-r"
                    width="58"
                    height="58"
                    patternUnits="userSpaceOnUse"
                  >
                    <g fill="none" stroke={accentHex} strokeWidth="0.9">
                      <path d="M29 6 C35 16, 42 23, 52 29 C42 35, 35 42, 29 52 C23 42, 16 35, 6 29 C16 23, 23 16, 29 6 Z" />
                      <path d="M29 14 C33 21, 37 25, 44 29 C37 33, 33 37, 29 44 C25 37, 21 33, 14 29 C21 25, 25 21, 29 14 Z" />
                      <circle cx="29" cy="29" r="3.2" />
                      <circle cx="0" cy="0" r="2.2" />
                      <circle cx="58" cy="0" r="2.2" />
                      <circle cx="0" cy="58" r="2.2" />
                      <circle cx="58" cy="58" r="2.2" />
                    </g>
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#ep-khmer-tile-r)" />
              </svg>
            </motion.div>

            {/* Floating Pink Blossom Petals & Twinkling Gold Sparkles */}
            {!prefersReduced && (
              <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
                {[
                  { left: "10%", top: "6%", delay: 0, dur: 11, rot: 25, s: 1 },
                  { left: "82%", top: "14%", delay: 1.5, dur: 13, rot: -35, s: 0.9 },
                  { left: "18%", top: "38%", delay: 0.8, dur: 10, rot: 50, s: 1.1 },
                  { left: "88%", top: "40%", delay: 2.2, dur: 12, rot: -20, s: 0.85 },
                  { left: "6%", top: "68%", delay: 3.1, dur: 11.5, rot: 40, s: 0.8 },
                  { left: "56%", top: "24%", delay: 1.2, dur: 14, rot: -45, s: 0.95 },
                  { left: "71%", top: "56%", delay: 2.8, dur: 12.5, rot: 60, s: 0.75 },
                ].map((p, idx) => (
                  <motion.svg
                    key={`petal-${idx}`}
                    viewBox="0 0 24 18"
                    className="absolute"
                    style={{ left: p.left, top: p.top, width: 14 * p.s, height: 11 * p.s }}
                    animate={{
                      y: [0, 34, 64],
                      x: [0, idx % 2 === 0 ? 12 : -12, idx % 2 === 0 ? -6 : 6],
                      rotate: [p.rot, p.rot + 45, p.rot + 90],
                      opacity: [0.35, 0.92, 0.2],
                    }}
                    transition={{
                      duration: p.dur,
                      delay: p.delay,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                  >
                    <path
                      d="M2 10 C4 2, 14 0, 22 6 C18 14, 8 18, 2 10 Z"
                      fill="#F3B8C8"
                    />
                    <path
                      d="M5 10 C9 6, 15 5, 19 7"
                      stroke="#FFE5EC"
                      strokeWidth="0.9"
                      fill="none"
                      opacity="0.7"
                    />
                  </motion.svg>
                ))}

                {[
                  { left: "46%", top: "17%", s: 12, d: 0 },
                  { left: "78%", top: "12%", s: 8, d: 1.1 },
                  { left: "86%", top: "48%", s: 10, d: 0.6 },
                  { left: "34%", top: "73%", s: 9, d: 1.8 },
                  { left: "14%", top: "86%", s: 11, d: 0.9 },
                  { left: "24%", top: "82%", s: 13, d: 2.1 },
                ].map((st, idx) => (
                  <motion.svg
                    key={`spark-${idx}`}
                    viewBox="0 0 24 24"
                    className="absolute"
                    style={{ left: st.left, top: st.top, width: st.s, height: st.s }}
                    animate={{ opacity: [0.25, 1, 0.25], scale: [0.7, 1.15, 0.7] }}
                    transition={{ duration: 2.8, delay: st.d, repeat: Infinity, ease: "easeInOut" }}
                  >
                    <path
                      d="M12 1 L14.5 9.5 L23 12 L14.5 14.5 L12 23 L9.5 14.5 L1 12 L9.5 9.5 Z"
                      fill="#FFF5D6"
                    />
                  </motion.svg>
                ))}
              </div>
            )}

            {/* Soft vignette for depth */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "radial-gradient(circle at 50% 42%, rgba(255,244,210,0.08) 0%, rgba(0,0,0,0.12) 72%, rgba(0,0,0,0.28) 100%)",
              }}
            />

            {/* Soft Gold Glow revealed as doors part */}
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0, scale: 0.85 }}
              animate={gatesOpening ? { opacity: 1, scale: 1.15 } : { opacity: 0 }}
              transition={{ delay: 0.35, duration: 1.3, ease: EASE_OUT }}
              className="pointer-events-none absolute inset-0"
              style={{
                background: `radial-gradient(circle at center, ${accentHex}55, transparent 65%)`,
              }}
            />

            {/* Couple Name Preview with Blur Reveal while doors open */}
            {gatesOpening && (
              <motion.div
                initial={{ opacity: 0, filter: "blur(12px)" }}
                animate={{ opacity: 1, filter: "blur(0px)" }}
                transition={{ delay: 0.75, duration: 0.85, ease: EASE_OUT }}
                className="relative z-10 px-6 text-center text-[#F8F4E9]"
              >
                <p
                  className={`text-[34px] ${titleWeightClass}`}
                  style={{ fontFamily: titleFont, color: "#F1D48A" }}
                >
                  {coupleName}
                </p>
              </motion.div>
            )}

            {/* Center Scalloped Cameo Cover Design */}
            {!gatesOpening && (
              <div className="relative z-10 mx-auto flex h-full min-h-[760px] w-full max-w-[390px] flex-col items-center justify-between px-5 pb-9 pt-14 text-center">
                {/* 1. Embossed Gold Khmer Title */}
                <h1
                  className="text-[28px] leading-[1.45] sm:text-[31px]"
                  style={{
                    fontFamily: titleFont,
                    color: "#E8C374",
                    textShadow: "0 2px 10px rgba(0,0,0,0.35), 0 0 1px rgba(255,244,200,0.65)",
                  }}
                >
                  {(isKm ? data.eventTitleKm : data.eventTitleEn) || t.eyebrow}
                </h1>

                {/* 2. Scalloped Quatrefoil Couple Portrait Frame + Silk Ribbon Bow (Click to view full) */}
                <button
                  type="button"
                  onClick={() => coverPhoto && setCoverLightboxOpen(true)}
                  aria-label={isKm ? "ចុចមើលរូបភាពពេញ" : "View full photo"}
                  title={isKm ? "ចុចមើលរូបភាពពេញ" : "Tap to view full photo"}
                  className={`group relative my-3 flex w-[258px] items-center justify-center focus:outline-none ${
                    coverPhoto ? "cursor-zoom-in" : "cursor-default"
                  }`}
                >
                  {/* Silk Bow Sitting gracefully on top */}
                  <svg
                    viewBox="0 0 220 68"
                    className="pointer-events-none absolute -top-7 left-1/2 z-20 w-[180px] -translate-x-1/2 drop-shadow-[0_4px_10px_rgba(0,0,0,0.28)]"
                    aria-hidden="true"
                  >
                    {/* Left & Right Ribbons trailing down */}
                    <path
                      d="M105 32 C76 42, 46 52, 22 64 C42 60, 72 48, 102 36 Z"
                      fill="#C9C7A3"
                    />
                    <path
                      d="M115 32 C144 42, 174 52, 198 64 C178 60, 148 48, 118 36 Z"
                      fill="#B9B891"
                    />
                    {/* Left Bow Loop */}
                    <path
                      d="M106 28 C82 2, 42 10, 52 28 C58 38, 86 38, 106 31 Z"
                      fill="url(#ep-bow-grad)"
                      stroke="#E9E7CC"
                      strokeWidth="1"
                    />
                    {/* Right Bow Loop */}
                    <path
                      d="M114 28 C138 2, 178 10, 168 28 C162 38, 134 38, 114 31 Z"
                      fill="url(#ep-bow-grad)"
                      stroke="#E9E7CC"
                      strokeWidth="1"
                    />
                    {/* Center Knot */}
                    <ellipse cx="110" cy="29" rx="10" ry="8" fill="#DEDCB8" stroke="#F4F2DA" strokeWidth="1" />
                    <defs>
                      <linearGradient id="ep-bow-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#E6E4C5" />
                        <stop offset="55%" stopColor="#C4C29B" />
                        <stop offset="100%" stopColor="#9A9A76" />
                      </linearGradient>
                    </defs>
                  </svg>

                  {/* Scalloped Mirror ClipPath SVG Frame */}
                  <svg viewBox="0 0 260 310" className="w-full drop-shadow-[0_14px_30px_rgba(0,0,0,0.32)]">
                    <defs>
                      <clipPath id="ep-cameo-clip">
                        <path d="M130 14 C156 14, 172 32, 186 42 C206 56, 224 66, 226 98 C228 118, 240 136, 240 156 C240 176, 228 194, 226 214 C224 246, 206 256, 186 270 C172 280, 156 296, 130 296 C104 296, 88 280, 74 270 C54 256, 36 246, 34 214 C32 194, 20 176, 20 156 C20 136, 32 118, 34 98 C36 66, 54 56, 74 42 C88 32, 104 14, 130 14 Z" />
                      </clipPath>
                      <linearGradient id="ep-cameo-border" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#DFDEBC" />
                        <stop offset="50%" stopColor="#B8B692" />
                        <stop offset="100%" stopColor="#8E8E6E" />
                      </linearGradient>
                    </defs>

                    {/* Outer double border */}
                    <path
                      d="M130 8 C158 8, 176 26, 191 37 C212 52, 231 63, 233 97 C235 118, 247 136, 247 156 C247 176, 235 194, 233 215 C231 249, 212 260, 191 275 C176 286, 158 302, 130 302 C102 302, 84 286, 69 275 C48 260, 29 249, 27 215 C25 194, 13 176, 13 156 C13 136, 25 118, 27 97 C29 63, 48 52, 69 37 C84 26, 102 8, 130 8 Z"
                      fill="none"
                      stroke="url(#ep-cameo-border)"
                      strokeWidth="2.5"
                      opacity="0.9"
                    />

                    {/* Soft backdrop behind portrait */}
                    <rect
                      x="0"
                      y="0"
                      width="260"
                      height="310"
                      fill="#5A5F62"
                      clipPath="url(#ep-cameo-clip)"
                    />

                    {coverPhoto ? (
                      <image
                        href={coverPhoto}
                        x="0"
                        y="0"
                        width="260"
                        height="310"
                        preserveAspectRatio="xMidYMin slice"
                        clipPath="url(#ep-cameo-clip)"
                      />
                    ) : (
                      <g clipPath="url(#ep-cameo-clip)">
                        <rect width="260" height="310" fill={primaryHex} />
                        <text
                          x="130"
                          y="162"
                          textAnchor="middle"
                          fill={accentHex}
                          fontSize="22"
                          fontFamily={titleFont}
                        >
                          {coupleName}
                        </text>
                      </g>
                    )}

                    {/* Inner crisp rim */}
                    <path
                      d="M130 14 C156 14, 172 32, 186 42 C206 56, 224 66, 226 98 C228 118, 240 136, 240 156 C240 176, 228 194, 226 214 C224 246, 206 256, 186 270 C172 280, 156 296, 130 296 C104 296, 88 280, 74 270 C54 256, 36 246, 34 214 C32 194, 20 176, 20 156 C20 136, 32 118, 34 98 C36 66, 54 56, 74 42 C88 32, 104 14, 130 14 Z"
                      fill="none"
                      stroke="#E9E7CC"
                      strokeWidth="1.5"
                      opacity="0.7"
                    />
                  </svg>

                  {/* Tiny Blush Heart Accent at bottom tip */}
                  <span
                    aria-hidden="true"
                    className="absolute bottom-3 left-1/2 -translate-x-1/2 text-[#F3B8C8] drop-shadow-sm"
                  >
                    <Heart size={18} fill="#F3B8C8" stroke="#FFE5EC" strokeWidth={1.2} />
                  </span>
                  {coverPhoto && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute right-5 bottom-8 grid size-7 place-items-center rounded-full border border-white/25 bg-black/40 text-white opacity-0 shadow-md backdrop-blur-xs transition group-hover:opacity-100"
                    >
                      <ZoomIn size={13} />
                    </span>
                  )}
                </button>

                {/* 3. Greeting, Gold Flourish, Guest Name & Date */}
                <div className="space-y-2.5">
                  <p
                    className="text-[20px] leading-[1.5]"
                    style={{
                      fontFamily: titleFont,
                      color: "#E8C374",
                      textShadow: "0 2px 8px rgba(0,0,0,0.3)",
                    }}
                  >
                    {(isKm ? data.hostPrefixKm : data.hostPrefixEn) || t.honoredGuestPrefix}
                  </p>

                  {/* Delicate Horizontal Gold Flourish Divider */}
                  <svg
                    viewBox="0 0 260 22"
                    className="mx-auto w-[210px]"
                    aria-hidden="true"
                  >
                    <line x1="6" y1="11" x2="92" y2="11" stroke={accentHex} strokeWidth="0.9" opacity="0.75" />
                    <line x1="168" y1="11" x2="254" y2="11" stroke={accentHex} strokeWidth="0.9" opacity="0.75" />
                    <path
                      d="M94 11 C102 3, 114 3, 122 11 C126 15, 134 15, 138 11 C146 3, 158 3, 166 11 M130 3 L130 19 M118 11 C122 18, 138 18, 142 11"
                      fill="none"
                      stroke={accentHex}
                      strokeWidth="1.25"
                      strokeLinecap="round"
                    />
                  </svg>

                  <p
                    className="text-[19px] leading-[1.55]"
                    style={{
                      fontFamily: titleFont,
                      color: "#E8C374",
                      textShadow: "0 2px 8px rgba(0,0,0,0.32)",
                    }}
                  >
                    {resolvedGuestName || t.guestFallback}
                  </p>

                  <p
                    className="text-[13px] font-medium leading-[1.7] tracking-[0.02em]"
                    style={{
                      color: "#E5CE8E",
                      textShadow: "0 1px 6px rgba(0,0,0,0.28)",
                    }}
                  >
                    {coverDateDisplay}
                  </p>
                </div>

                {/* 4. Bottom Translucent Scroll Down / Open Pill */}
                <button
                  type="button"
                  onClick={() => {
                    if (!embedded) {
                      scrollToSection("ep-home");
                    } else {
                      handleOpenGates();
                    }
                  }}
                  className="mt-4 inline-flex items-center gap-3 rounded-full border border-white/15 bg-black/30 px-7 py-2.5 text-left text-white shadow-[0_8px_24px_rgba(0,0,0,0.28)] backdrop-blur-xs transition hover:bg-black/45 active:scale-[0.98]"
                >
                  <motion.svg
                    viewBox="0 0 24 24"
                    className="size-6 shrink-0 text-white"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    animate={prefersReduced ? undefined : { y: [0, 3, 0] }}
                    transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
                  >
                    <path d="M9 11V6a2 2 0 1 1 4 0v5" />
                    <path d="M13 10.5V9a2 2 0 1 1 4 0v3" />
                    <path d="M17 11.5V11a2 2 0 1 1 4 0v4a6 6 0 0 1-6 6h-2a6 6 0 0 1-4.8-2.4l-2.7-3.6a1.8 1.8 0 0 1 2.7-2.3L9 13.5" />
                  </motion.svg>
                  <span className="flex flex-col leading-tight">
                    <span className="text-[14px] font-semibold">
                      {isKm ? "សូមអូសចុះក្រោម" : t.openEnvelope}
                    </span>
                    <span className="text-[11px] font-medium opacity-85">
                      {isKm ? "Scroll down" : "Tap to open"}
                    </span>
                  </span>
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile-first 480px centered palace column */}
      <main
        className={`mx-auto min-h-screen w-full max-w-[480px] shadow-2xl ${
          !opened && embedded ? "hidden" : ""
        }`}
        style={{ backgroundColor: primaryHex }}
      >
        {/* 2. WELCOME HALL (Formal Khmer Olive-Gold Editorial Layout) */}
        <section
          id="ep-home"
          ref={heroRef}
          className="relative overflow-hidden px-5 pb-16 pt-5 text-center text-[#F8F4E9]"
          style={{ backgroundColor: primaryHex }}
        >
          {/* Seamless Khmer Floral Diamond Kbach Pattern */}
          <svg className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.18]" aria-hidden="true">
            <defs>
              <pattern
                id="ep-welcome-tile"
                width="58"
                height="58"
                patternUnits="userSpaceOnUse"
              >
                <g fill="none" stroke={accentHex} strokeWidth="0.9">
                  <path d="M29 6 C35 16, 42 23, 52 29 C42 35, 35 42, 29 52 C23 42, 16 35, 6 29 C16 23, 23 16, 29 6 Z" />
                  <path d="M29 14 C33 21, 37 25, 44 29 C37 33, 33 37, 29 44 C25 37, 21 33, 14 29 C21 25, 25 21, 29 14 Z" />
                  <circle cx="29" cy="29" r="3.2" />
                  <circle cx="0" cy="0" r="2.2" />
                  <circle cx="58" cy="0" r="2.2" />
                  <circle cx="0" cy="58" r="2.2" />
                  <circle cx="58" cy="58" r="2.2" />
                </g>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#ep-welcome-tile)" />
          </svg>

          {/* Ambient soft petals & gold dust */}
          <GoldDustParticles active={opened && heroInView && tabVisible} />
          {!prefersReduced && (
            <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
              {[
                { left: "16%", top: "10%", r: 22, d: 0 },
                { left: "84%", top: "24%", r: -30, d: 1.4 },
                { left: "12%", top: "62%", r: 40, d: 0.7 },
                { left: "88%", top: "68%", r: -18, d: 2.1 },
              ].map((p, idx) => (
                <motion.svg
                  key={`wp-${idx}`}
                  viewBox="0 0 24 18"
                  className="absolute w-3.5"
                  style={{ left: p.left, top: p.top }}
                  animate={{ y: [0, 26, 50], rotate: [p.r, p.r + 35, p.r + 70], opacity: [0.35, 0.85, 0.2] }}
                  transition={{ duration: 11 + idx, delay: p.d, repeat: Infinity, ease: "easeInOut" }}
                >
                  <path d="M2 10 C4 2, 14 0, 22 6 C18 14, 8 18, 2 10 Z" fill="#F3B8C8" />
                </motion.svg>
              ))}
            </div>
          )}

          <div className="relative z-10 mx-auto max-w-[400px] pt-14">
            {/* Embossed Gold Khmer Display Heading */}
            <Reveal delay={0.08}>
              <h1
                className="text-[27px] leading-[1.48] sm:text-[30px]"
                style={{
                  fontFamily: titleFont,
                  color: "#E8C374",
                  textShadow: "0 2px 10px rgba(0,0,0,0.32), 0 0 1px rgba(255,244,200,0.55)",
                }}
              >
                {(isKm ? data.eventTitleKm : data.eventTitleEn) || t.welcomeEyebrow}
              </h1>
            </Reveal>

            {/* 2-Column Parents Row */}
            {(groomParents || brideParents) && (
              <Reveal delay={0.18}>
                <div className="mt-5 grid grid-cols-2 gap-3 text-[13px] font-semibold leading-[1.7] text-[#F1D48A]">
                  <p className="whitespace-pre-line">{groomParents}</p>
                  <p className="whitespace-pre-line">{brideParents}</p>
                </div>
              </Reveal>
            )}

            {/* Formal Invitation Heading */}
            <Reveal delay={0.28}>
              <h2
                className="mt-6 text-[20px] leading-[1.55] sm:text-[22px]"
                style={{
                  fontFamily: titleFont,
                  color: "#E8C374",
                  textShadow: "0 2px 8px rgba(0,0,0,0.3)",
                }}
              >
                {(isKm ? data.greetingTitleKm : data.greetingTitleEn) ||
                  (isKm ? "យើងខ្ញុំមានកិត្តិយសសូមគោរពអញ្ជើញ" : "We Cordially Invite You")}
              </h2>
            </Reveal>

            {/* Formal Greeting Paragraph */}
            {introMessage && (
              <Reveal delay={0.36}>
                <p className="mt-3 text-[13px] leading-[1.9] text-[#F6EFE0]/92">
                  {introMessage}
                </p>
              </Reveal>
            )}

            {/* Groom & Bride Names with Floating Gold Heart */}
            <Reveal delay={0.44}>
              <div className="mt-7 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                <div>
                  <p className="text-[12px] font-semibold text-[#E8C374]/90">
                    {isKm ? "កូនប្រុសនាម" : "Groom"}
                  </p>
                  <p
                    className="mt-1 text-[17px] leading-[1.5] text-[#FFFFFF]"
                    style={{ fontFamily: titleFont }}
                  >
                    {groomName}
                  </p>
                </div>

                <div className="flex flex-col items-center px-1">
                  <motion.span
                    animate={prefersReduced ? undefined : { scale: [1, 1.12, 1] }}
                    transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
                    className="drop-shadow-[0_4px_12px_rgba(232,195,116,0.5)]"
                  >
                    <Heart size={26} fill="#E8C374" stroke="#FFF3C7" strokeWidth={1.2} />
                  </motion.span>
                  <span
                    aria-hidden="true"
                    className="mt-1 h-[2px] w-7 rounded-full opacity-60"
                    style={{ backgroundColor: accentHex }}
                  />
                </div>

                <div>
                  <p className="text-[12px] font-semibold text-[#E8C374]/90">
                    {isKm ? "កូនស្រីនាម" : "Bride"}
                  </p>
                  <p
                    className="mt-1 text-[17px] leading-[1.5] text-[#FFFFFF]"
                    style={{ fontFamily: titleFont }}
                  >
                    {brideName}
                  </p>
                </div>
              </div>
            </Reveal>

            {/* Date, Time & Venue */}
            <Reveal delay={0.54}>
              <div className="mt-7 space-y-1.5">
                <p
                  className="text-[18px] leading-[1.55]"
                  style={{
                    fontFamily: titleFont,
                    color: "#E8C374",
                    textShadow: "0 2px 8px rgba(0,0,0,0.3)",
                  }}
                >
                  {coverDateDisplay}
                </p>
                {venueName && (
                  <p className="pt-1 text-[13px] font-semibold text-[#F1D48A]">
                    {venueName}
                  </p>
                )}
                {venueAddress && (
                  <p className="text-[12px] leading-[1.75] text-[#F1D48A]/85">
                    {venueAddress}
                  </p>
                )}
              </div>
            </Reveal>
          </div>
        </section>

        {/* 5. COUNTDOWN (Seamless Olive Kbach Canvas + Pill Counters + Gold Calendar Plaque) */}
        {showCountdown && data.eventDate && (
          <section
            className="relative overflow-hidden px-5 pb-12 pt-10 text-center text-[#F8F4E9]"
            style={{ backgroundColor: primaryHex }}
          >
            <svg className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.18]" aria-hidden="true">
              <defs>
                <pattern
                  id="ep-countdown-tile"
                  width="58"
                  height="58"
                  patternUnits="userSpaceOnUse"
                >
                  <g fill="none" stroke={accentHex} strokeWidth="0.9">
                    <path d="M29 6 C35 16, 42 23, 52 29 C42 35, 35 42, 29 52 C23 42, 16 35, 6 29 C16 23, 23 16, 29 6 Z" />
                    <path d="M29 14 C33 21, 37 25, 44 29 C37 33, 33 37, 29 44 C25 37, 21 33, 14 29 C21 25, 25 21, 29 14 Z" />
                    <circle cx="29" cy="29" r="3.2" />
                    <circle cx="0" cy="0" r="2.2" />
                    <circle cx="58" cy="0" r="2.2" />
                    <circle cx="0" cy="58" r="2.2" />
                    <circle cx="58" cy="58" r="2.2" />
                  </g>
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#ep-countdown-tile)" />
            </svg>

            <Reveal className="relative z-10 mx-auto max-w-[380px]">
              <p
                className="text-[22px] leading-[1.5] text-white"
                style={{
                  fontFamily: titleFont,
                  textShadow: "0 2px 8px rgba(0,0,0,0.3)",
                }}
              >
                {t.countdownEyebrow}
              </p>
              <p className="mt-1.5 text-xs font-medium text-[#E5CE8E]">{coverDateDisplay}</p>

              {countdown.isToday ? (
                <p
                  className="mt-6 text-2xl text-[#E8C374]"
                  style={{ fontFamily: titleFont }}
                >
                  {t.todayIsTheDay}
                </p>
              ) : (
                <div className="mt-6 grid grid-cols-4 gap-2.5">
                  {[
                    { value: countdown.days, label: t.days },
                    { value: countdown.hours, label: t.hours },
                    { value: countdown.minutes, label: t.minutes },
                    { value: countdown.seconds, label: t.seconds },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="flex flex-col items-center justify-center rounded-[22px] border py-3.5 backdrop-blur-2xs"
                      style={{
                        borderColor: `${accentHex}CC`,
                        backgroundColor: "rgba(0,0,0,0.12)",
                      }}
                    >
                      <span className="text-[24px] font-bold leading-none tabular-nums text-[#E8C374]">
                        {item.value}
                      </span>
                      <span className="mt-1.5 text-[11px] font-medium text-[#F6EFE0]/90">
                        {item.label}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {/* Gold Beveled Add-to-Calendar Plaque Button */}
              <a
                href={`https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(
                  coupleName
                )}&details=${encodeURIComponent(
                  venueName ? `${coupleName} — ${venueName}` : coupleName
                )}&location=${encodeURIComponent(venueAddress || venueName || "")}`}
                target="_blank"
                rel="noreferrer"
                className="relative mt-7 inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border-2 px-8 py-2.5 text-sm font-bold text-white shadow-[0_8px_24px_rgba(0,0,0,0.28)] transition hover:brightness-105 active:scale-[0.98]"
                style={{
                  borderColor: "#F5DC9B",
                  background: "linear-gradient(180deg, #E2BE6F 0%, #C69844 55%, #A6792E 100%)",
                  textShadow: "0 1px 2px rgba(0,0,0,0.25)",
                }}
              >
                <CalendarDays size={15} />
                <span>{isKm ? "កត់ចូលក្នុងប្រតិទិនអ្នក" : "Add to Calendar"}</span>
              </a>
            </Reveal>
          </section>
        )}

        {/* 6. CEREMONY PATH (Program — Seamless Olive Kbach Canvas) */}
        {schedule.length > 0 && (
          <section
            id="ep-agenda"
            className="relative overflow-hidden px-5 pb-16 pt-8 text-white"
            style={{ backgroundColor: primaryHex }}
          >
            <svg className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.18]" aria-hidden="true">
              <defs>
                <pattern
                  id="ep-agenda-tile"
                  width="58"
                  height="58"
                  patternUnits="userSpaceOnUse"
                >
                  <g fill="none" stroke={accentHex} strokeWidth="0.9">
                    <path d="M29 6 C35 16, 42 23, 52 29 C42 35, 35 42, 29 52 C23 42, 16 35, 6 29 C16 23, 23 16, 29 6 Z" />
                    <path d="M29 14 C33 21, 37 25, 44 29 C37 33, 33 37, 29 44 C25 37, 21 33, 14 29 C21 25, 25 21, 29 14 Z" />
                    <circle cx="29" cy="29" r="3.2" />
                    <circle cx="0" cy="0" r="2.2" />
                    <circle cx="58" cy="0" r="2.2" />
                    <circle cx="0" cy="58" r="2.2" />
                    <circle cx="58" cy="58" r="2.2" />
                  </g>
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#ep-agenda-tile)" />
            </svg>

            <div className="relative z-10 mx-auto max-w-[390px]">
              <Reveal className="text-center">
                <h2
                  className="text-[24px] leading-[1.5] text-white"
                  style={{
                    fontFamily: titleFont,
                    textShadow: "0 2px 8px rgba(0,0,0,0.3)",
                  }}
                >
                  {isKm ? "របៀបវារៈកម្មវិធី" : t.programEyebrow}
                </h2>
                <p
                  className="mt-1.5 text-[14px] font-semibold"
                  style={{
                    fontFamily: titleFont,
                    color: "#E8C374",
                  }}
                >
                  {isKm ? `កម្មវិធី ${coverDateDisplay}` : coverDateDisplay}
                </p>
              </Reveal>

              <div className="mt-7 space-y-3">
                {schedule.map((item, idx) => (
                  <Reveal key={`${item.time}-${idx}`} delay={idx * 0.06}>
                    <div
                      className="flex items-start gap-3 rounded-2xl border px-4 py-3 backdrop-blur-2xs"
                      style={{
                        borderColor: `${accentHex}55`,
                        backgroundColor: "rgba(0,0,0,0.16)",
                      }}
                    >
                      <span
                        className="mt-0.5 shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-bold tabular-nums"
                        style={{
                          borderColor: `${accentHex}88`,
                          color: "#F1D48A",
                          backgroundColor: "rgba(0,0,0,0.18)",
                        }}
                      >
                        {item.time}
                      </span>
                      <p className="text-[14px] font-medium leading-[1.65] text-[#F6EFE0]">
                        {isKm ? item.titleKm || item.titleEn || item.title : item.titleEn || item.title || item.titleKm}
                      </p>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </section>
        )}

        <SectionDividerLine />

        {/* 7. VENUE (Map + Navigate + Copy Address) */}
        <section id="ep-venue" className="bg-[#F8F4E9] px-5 py-16 text-center">
          <Reveal>
            <div className="overflow-hidden rounded-2xl border border-[#C5A45B]/45 bg-white shadow-xs">
              <div className="p-6">
                <MapPin size={22} className="mx-auto text-[#0B5945]" />
                <p className="mt-2 text-[17px] font-bold text-[#C5A45B]">{t.venueEyebrow}</p>
                <h3 className="mt-2 text-xl font-bold text-[#063F32]">{venueName}</h3>
                {venueAddress && (
                  <p className="mt-1.5 text-[15px] leading-relaxed text-[#3D4E47]">
                    {venueAddress}
                  </p>
                )}

                <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                  <a
                    href={directionsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#063F32] px-6 py-2.5 text-sm font-semibold text-[#E8DCC1] transition hover:bg-[#0B5945]"
                  >
                    <span>{t.openMap}</span>
                    <ExternalLink size={14} />
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyAddress}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#C5A45B] bg-[#F8F4E9] px-5 py-2.5 text-sm font-semibold text-[#063F32] transition hover:bg-[#E8DCC1]"
                  >
                    {copiedAddress ? <Check size={14} className="text-emerald-700" /> : <Copy size={14} />}
                    <span>{copiedAddress ? t.copiedAddress : t.copyAddress}</span>
                  </button>
                </div>
              </div>

              <div className="h-52 w-full border-t border-[#E8DCC1]">
                <iframe
                  title="Venue map"
                  src={mapEmbedUrl}
                  loading="lazy"
                  className="h-full w-full border-0"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </div>
          </Reveal>
        </section>

        <SectionDividerLine />

        {/* 8. MEMORY GALLERY (Staggered + Balanced Grid + Shared layoutId Lightbox) */}
        {showGallery && gallery.length > 0 && (
          <section id="ep-gallery" className="bg-[#FDFBF6] px-5 py-16">
            <Reveal className="text-center">
              <p className="text-xs font-bold text-[#C5A45B]">{t.galleryEyebrow}</p>
              <h2
                className={`mt-2 text-2xl text-[#063F32] ${titleWeightClass}`}
                style={{ fontFamily: titleFont }}
              >
                {t.galleryTitle}
              </h2>
              <p className="mt-1.5 text-sm text-[#3D4E47]">{t.gallerySubtitle}</p>
              <LotusDivider className="mt-3" />
            </Reveal>

            <div className="mt-7 grid grid-cols-2 gap-3">
              {gallery.map((img, i) => {
                const isFeatured = i === 0;
                const isBalancedTail =
                  gallery.length > 2 &&
                  (gallery.length - 1) % 2 === 1 &&
                  i === gallery.length - 1;
                const spanFull = isFeatured || isBalancedTail;

                return (
                  <motion.button
                    key={img.id || i}
                    layoutId={`ep-gallery-${img.id || i}`}
                    type="button"
                    initial={prefersReduced ? false : { opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ delay: i * 0.14, duration: 0.75, ease: EASE_OUT }}
                    onClick={() => setLightboxIdx(i)}
                    aria-label={img.caption || `View wedding photo ${i + 1}`}
                    className={`group relative overflow-hidden rounded-2xl border border-[#C5A45B]/45 bg-white p-1.5 text-left shadow-sm transition hover:border-[#C5A45B] ${
                      spanFull ? "col-span-2" : ""
                    }`}
                  >
                    <div
                      className={`relative w-full overflow-hidden rounded-xl bg-[#F8F4E9] ${
                        isFeatured
                          ? "aspect-[16/10]"
                          : isBalancedTail
                            ? "aspect-[16/9]"
                            : "aspect-[4/5]"
                      }`}
                    >
                      <img
                        src={img.url}
                        alt={img.caption || `Wedding photo ${i + 1}`}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-105"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#063F32]/75 via-[#063F32]/10 to-transparent opacity-80" />
                      <span className="pointer-events-none absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full border border-[#C5A45B]/60 bg-[#063F32]/75 text-[#E8DCC1] opacity-0 transition group-hover:opacity-100">
                        <ZoomIn size={13} />
                      </span>
                      {img.caption && (
                        <div className="pointer-events-none absolute inset-x-0 bottom-0 p-2.5">
                          <p className="truncate text-xs font-medium text-[#FDFBF6]">
                            {img.caption}
                          </p>
                        </div>
                      )}
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </section>
        )}

        <SectionDividerLine />

        {/* 9. GUEST BOOK (RSVP + Wishes Wall) */}
        {showRsvp && (
          <section id="ep-rsvp" className="bg-[#F8F4E9] px-5 py-16">
            <Reveal>
              <div className="rounded-2xl border border-[#C5A45B]/45 bg-white p-6 shadow-xs">
                <p className="text-center text-[17px] font-bold text-[#0B5945]">
                  {t.rsvpEyebrow}
                </p>

                {rsvpSuccess ? (
                  <div className="mt-5 flex items-center justify-center gap-2.5 rounded-xl bg-emerald-50 p-4 text-sm font-semibold text-emerald-700">
                    <AnimatedCheckmark />
                    <span>{rsvpSuccess}</span>
                  </div>
                ) : (
                  <form onSubmit={handleRsvp} className="mt-6 space-y-4">
                    {rsvpError && (
                      <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-600">
                        {rsvpError}
                      </p>
                    )}
                    <input
                      type="text"
                      required
                      value={rsvpForm.guestName}
                      onChange={(e) => setRsvpForm((f) => ({ ...f, guestName: e.target.value }))}
                      placeholder={t.namePlaceholder}
                      className="min-h-[44px] w-full rounded-lg border border-[#C5A45B]/40 bg-[#FDFBF6] px-3.5 py-2.5 text-base outline-none transition focus:border-[#C5A45B] focus:ring-2 focus:ring-[#C5A45B]/35"
                    />
                    <div className="grid grid-cols-2 gap-3">
                      <select
                        value={rsvpForm.status}
                        onChange={(e) => setRsvpForm((f) => ({ ...f, status: e.target.value }))}
                        aria-label="Attendance status"
                        className="min-h-[44px] rounded-lg border border-[#C5A45B]/40 bg-[#FDFBF6] px-3 py-2.5 text-sm outline-none transition focus:border-[#C5A45B] focus:ring-2 focus:ring-[#C5A45B]/35"
                      >
                        <option value="ATTENDING">{t.attending}</option>
                        <option value="DECLINED">{t.declined}</option>
                      </select>
                      <input
                        type="number"
                        min={1}
                        max={20}
                        value={rsvpForm.guestCount}
                        onChange={(e) => setRsvpForm((f) => ({ ...f, guestCount: e.target.value }))}
                        placeholder={t.guestCount}
                        aria-label={t.guestCount}
                        className="min-h-[44px] rounded-lg border border-[#C5A45B]/40 bg-[#FDFBF6] px-3.5 py-2.5 text-sm outline-none transition focus:border-[#C5A45B] focus:ring-2 focus:ring-[#C5A45B]/35"
                      />
                    </div>
                    <textarea
                      rows={3}
                      value={rsvpForm.message}
                      onChange={(e) => setRsvpForm((f) => ({ ...f, message: e.target.value }))}
                      placeholder={t.messagePlaceholder}
                      className="w-full rounded-lg border border-[#C5A45B]/40 bg-[#FDFBF6] px-3.5 py-2.5 text-sm outline-none transition focus:border-[#C5A45B] focus:ring-2 focus:ring-[#C5A45B]/35"
                    />
                    <button
                      type="submit"
                      disabled={rsvpSubmitting}
                      className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#063F32] py-3 text-sm font-semibold text-[#E8DCC1] transition hover:bg-[#0B5945] disabled:opacity-60"
                    >
                      <Send size={15} />
                      <span>{t.submitRsvp}</span>
                    </button>
                  </form>
                )}

                <WishesWall wishes={wishes} title={t.wishesWallTitle} />
              </div>
            </Reveal>
          </section>
        )}

        {/* 10. CLOSING (Self-drawing DiamondOrnament + Soft fade to Emerald) */}
        <footer className="relative overflow-hidden bg-gradient-to-b from-[#0B5945] to-[#063F32] px-5 py-16 text-center text-[#F8F4E9]">
          <KbachTexture />
          <Reveal className="relative z-10">
            <Heart size={20} className="mx-auto text-[#C5A45B]" />
            <h3
              className={`mt-3 text-3xl text-[#F8F4E9] ${titleWeightClass}`}
              style={{ fontFamily: titleFont }}
            >
              {t.closingTitle}
            </h3>
            <p className="mt-3 text-[15px] leading-relaxed text-[#E8DCC1]/95">
              {t.closingBody}
            </p>
            <div className="mt-6">
              <DiamondOrnament draw />
            </div>
            <p className="mt-5 text-xs tracking-[0.22em] text-[#C5A45B]">LIKHiT DIGITAL</p>
          </Reveal>
        </footer>
      </main>

      {/* Real Floating Glass Bottom Navigation Bar (when opened or scrolling standalone) */}
      {(opened || !embedded) && (
        <nav
          aria-label="Invitation sections"
          className={`${
            embedded
              ? "sticky bottom-3 z-40 mt-[-68px] pb-3"
              : "fixed bottom-4 left-1/2 z-40 -translate-x-1/2"
          } flex w-full max-w-[440px] items-center justify-center gap-2 px-3`}
        >
          <div className="inline-flex h-12 items-center gap-1 rounded-full border border-white/25 bg-[#3A432C]/80 px-2 shadow-[0_10px_30px_rgba(0,0,0,0.28)] backdrop-blur-md">
            {[
              { id: "ep-home", icon: Home, label: isKm ? "ទំព័រដើម" : "Home", show: true },
              { id: "ep-agenda", icon: CalendarDays, label: isKm ? "កម្មវិធី" : "Agenda", show: schedule.length > 0 },
              { id: "ep-venue", icon: MapPin, label: isKm ? "ទីតាំង" : "Venue", show: true },
              { id: "ep-gallery", icon: Camera, label: isKm ? "រូបភាព" : "Gallery", show: showGallery && gallery.length > 0 },
              { id: "ep-rsvp", icon: MessageCircleHeart, label: isKm ? "ជូនពរ" : "RSVP", show: showRsvp },
            ]
              .filter((item) => item.show)
              .map((item) => {
                const Icon = item.icon;
                const active = activeNav === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => scrollToSection(item.id)}
                    title={item.label}
                    aria-label={item.label}
                    className={`grid size-9 place-items-center rounded-full transition ${
                      active
                        ? "bg-white/20 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.25)]"
                        : "text-[#E5CE8E]/75 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <Icon size={17} strokeWidth={active ? 2.25 : 1.75} />
                  </button>
                );
              })}
          </div>

          <button
            type="button"
            onClick={() => scrollToSection("ep-home")}
            title={isKm ? "ទៅខាងលើ" : "Back to top"}
            aria-label={isKm ? "ទៅខាងលើ" : "Back to top"}
            className="grid size-12 shrink-0 place-items-center rounded-full border border-white/25 bg-[#3A432C]/80 text-[#F1D48A] shadow-[0_10px_30px_rgba(0,0,0,0.28)] backdrop-blur-md transition hover:bg-[#4B5637] active:scale-95"
          >
            <ChevronUp size={18} strokeWidth={2.25} />
          </button>
        </nav>
      )}

      {/* Fullscreen Lightbox with Shared layoutId & Swipe Drag */}
      <AnimatePresence>
        {lightboxIdx >= 0 && gallery[lightboxIdx] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxIdx(-1)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
          >
            <button
              type="button"
              onClick={() => setLightboxIdx(-1)}
              aria-label="Close gallery"
              className="absolute right-4 top-4 z-10 flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-white/15 text-white"
            >
              <X size={20} />
            </button>

            {gallery.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIdx((i) => (i - 1 + gallery.length) % gallery.length);
                  }}
                  aria-label="Previous photo"
                  className="absolute left-3 z-10 flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-white/15 text-white"
                >
                  <ChevronLeft size={20} />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIdx((i) => (i + 1) % gallery.length);
                  }}
                  aria-label="Next photo"
                  className="absolute right-3 z-10 flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-white/15 text-white"
                >
                  <ChevronRight size={20} />
                </button>
              </>
            )}

            <motion.div
              layoutId={`ep-gallery-${gallery[lightboxIdx].id || lightboxIdx}`}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.25}
              onDragEnd={(_, info) => {
                if (gallery.length <= 1) return;
                if (info.offset.x < -60) {
                  setLightboxIdx((i) => (i + 1) % gallery.length);
                } else if (info.offset.x > 60) {
                  setLightboxIdx((i) => (i - 1 + gallery.length) % gallery.length);
                }
              }}
              className="relative flex max-h-[90vh] max-w-4xl flex-col items-center"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={gallery[lightboxIdx].url}
                alt={gallery[lightboxIdx].caption || "Full view"}
                className="max-h-[78vh] max-w-full rounded-xl border border-[#C5A45B]/45 object-contain shadow-2xl"
              />
              <div className="mt-3 flex items-center gap-3 rounded-full bg-black/60 px-4 py-1.5 text-xs sm:text-sm text-[#E8DCC1] backdrop-blur-xs">
                <span className="font-semibold text-[#C5A45B]">
                  {lightboxIdx + 1} / {gallery.length}
                </span>
                {gallery[lightboxIdx].caption && (
                  <>
                    <span className="text-white/30">•</span>
                    <span>{gallery[lightboxIdx].caption}</span>
                  </>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fullscreen Cover Photo Lightbox */}
      <AnimatePresence>
        {coverLightboxOpen && coverPhoto && (
          <motion.div
            key="ep-cover-lightbox"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-label={coupleName}
            onClick={() => setCoverLightboxOpen(false)}
          >
            <button
              type="button"
              onClick={() => setCoverLightboxOpen(false)}
              aria-label="Close photo"
              className="absolute right-4 top-4 grid size-10 place-items-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
            >
              <X size={20} />
            </button>
            <motion.img
              src={coverPhoto}
              alt={coupleName}
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              transition={{ duration: 0.25, ease: EASE_OUT }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[88vh] max-w-[94vw] rounded-2xl border border-[#D5B16A]/50 object-contain shadow-2xl"
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Equalizer Music Player (never autoplays before gate tap) */}
      <TemplateMusicPlayer
        musicUrl={musicUrl}
        autoplay={opened}
        opened={opened}
        primaryColor="#063F32"
        accentColor="#C5A45B"
      />
    </div>
  );
}

export default EmeraldPalaceTemplate;
