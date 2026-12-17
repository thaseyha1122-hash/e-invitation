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
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  ExternalLink,
  Heart,
  MapPin,
  RotateCw,
  Send,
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
  const [opened, setOpened] = useState(embedded);
  const [lightboxIdx, setLightboxIdx] = useState(-1);
  const [copiedAddress, setCopiedAddress] = useState(false);
  const [tabVisible, setTabVisible] = useState(true);
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0, isToday: false });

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
      {/* Fixed Corner Language Switcher (min 44px touch target) */}
      {!embedded && (
        <div className="fixed right-4 top-4 z-40">
          <button
            type="button"
            onClick={toggleLanguage}
            aria-label={isKm ? "Switch language to English" : "ប្តូរភាសាទៅជាខ្មែរ"}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[#C5A45B]/75 bg-[#063F32]/90 px-4 text-xs font-semibold text-[#E8DCC1] shadow-md backdrop-blur-xs transition hover:bg-[#0B5945]"
          >
            {isKm ? "EN" : "ខ្មែរ"}
          </button>
        </div>
      )}

      {/* 1. THE GATES (Opening Overlay) */}
      <AnimatePresence>
        {!opened && (
          <motion.div
            key="palace-gates"
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45 }}
            className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[#042A21]"
          >
            {/* Left & Right Emerald Palace Doors */}
            <motion.div
              animate={gatesOpening ? { x: "-100%" } : { x: "0%" }}
              transition={{ duration: 2.1, ease: EASE_IN_OUT }}
              className="absolute inset-y-0 left-0 w-1/2 border-r border-[#C5A45B]/70 bg-[#063F32]"
            >
              <KbachTexture />
              <div className="absolute inset-3 border border-[#C5A45B]/35" />
            </motion.div>

            <motion.div
              animate={gatesOpening ? { x: "100%" } : { x: "0%" }}
              transition={{ duration: 2.1, ease: EASE_IN_OUT }}
              className="absolute inset-y-0 right-0 w-1/2 border-l border-[#C5A45B]/70 bg-[#063F32]"
            >
              <KbachTexture />
              <div className="absolute inset-3 border border-[#C5A45B]/35" />
            </motion.div>

            {/* Soft Gold Glow revealed as doors part */}
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0, scale: 0.85 }}
              animate={gatesOpening ? { opacity: 1, scale: 1.15 } : { opacity: 0 }}
              transition={{ delay: 0.45, duration: 1.45, ease: EASE_OUT }}
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(197,164,91,0.32),transparent_65%)]"
            />

            {/* Couple Name Preview with Blur Reveal */}
            {gatesOpening && (
              <motion.div
                initial={{ opacity: 0, filter: "blur(12px)" }}
                animate={{ opacity: 1, filter: "blur(0px)" }}
                transition={{ delay: 1.1, duration: 0.95, ease: EASE_OUT }}
                className="relative z-10 px-6 text-center text-[#F8F4E9]"
              >
                <p
                  className={`text-[38px] text-[#E8DCC1] ${titleWeightClass}`}
                  style={{ fontFamily: titleFont }}
                >
                  {coupleName}
                </p>
              </motion.div>
            )}

            {/* Gate Center Plaque */}
            {!gatesOpening && (
              <div className="relative z-10 mx-auto w-full max-w-[440px] px-5">
                <DoubleBorder className="rounded-2xl bg-[#063F32]/95 shadow-2xl" innerClassName="rounded-xl px-6 py-9 text-center">
                  <DiamondOrnament pulse={tabVisible} />

                  <p className="mt-4 text-sm font-semibold text-[#E8DCC1]">
                    {t.eyebrow}
                  </p>

                  {/* Bokor Greeting with Intl.Segmenter grapheme reveal */}
                  <h2
                    className="mt-3 text-[36px] leading-[1.5] text-[#C5A45B]"
                    style={{ fontFamily: bokorFont }}
                  >
                    {prefersReduced
                      ? t.honoredGuestPrefix
                      : greetingGraphemes.map((g, idx) => (
                          <motion.span
                            key={idx}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.2 + idx * 0.04, duration: 0.45 }}
                          >
                            {g}
                          </motion.span>
                        ))}
                  </h2>

                  {/* Guest Name from ?guest= */}
                  <div className="mt-4 rounded-xl border border-[#C5A45B]/50 bg-[#0B5945]/55 px-4 py-3">
                    <p className="text-lg font-bold text-[#F8F4E9]">
                      {resolvedGuestName || t.guestFallback}
                    </p>
                  </div>

                  <p
                    className={`mt-5 text-2xl text-[#E8DCC1] ${titleWeightClass}`}
                    style={{ fontFamily: titleFont }}
                  >
                    {coupleName}
                  </p>

                  <button
                    type="button"
                    onClick={handleOpenGates}
                    className="mt-7 inline-flex min-h-[48px] items-center justify-center rounded-full border border-[#C5A45B] bg-[#C5A45B] px-9 py-3 text-sm font-bold text-[#063F32] shadow-lg transition hover:bg-[#E8DCC1]"
                  >
                    {t.openEnvelope}
                  </button>
                </DoubleBorder>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile-first 480px centered palace column */}
      <main className="mx-auto min-h-screen w-full max-w-[480px] bg-[#F8F4E9] shadow-2xl">
        {/* 2. WELCOME HALL */}
        <section
          ref={heroRef}
          className="relative overflow-hidden bg-[#063F32] px-6 pb-16 pt-20 text-center text-[#F8F4E9]"
        >
          <KbachTexture />
          <GoldDustParticles active={opened && heroInView && tabVisible} />

          {/* Four Corner Kbach Ornaments */}
          <div className="pointer-events-none absolute left-3 top-3">
            <KbachCorner position="top-left" />
          </div>
          <div className="pointer-events-none absolute right-3 top-3">
            <KbachCorner position="top-right" />
          </div>
          <div className="pointer-events-none absolute bottom-3 left-3">
            <KbachCorner position="bottom-left" />
          </div>
          <div className="pointer-events-none absolute bottom-3 right-3">
            <KbachCorner position="bottom-right" />
          </div>

          <div className="relative z-10">
            <Reveal delay={0.1}>
              <p className="text-[17px] font-bold text-[#C5A45B]">{t.welcomeEyebrow}</p>
            </Reveal>

            {/* Couple Name with slow gold light sweep */}
            <Reveal delay={0.28}>
              <div className="relative mt-5 inline-block overflow-hidden py-1">
                <h1
                  className={`${isKm ? "text-[38px]" : "text-[44px]"} text-[#F8F4E9] ${titleWeightClass}`}
                  style={{ fontFamily: titleFont }}
                >
                  {coupleName}
                </h1>
                {!prefersReduced && heroInView && tabVisible && (
                  <motion.span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 bg-gradient-to-r from-transparent via-[#C5A45B]/35 to-transparent"
                    animate={{ x: ["-100%", "350%"] }}
                    transition={{
                      duration: 4.2,
                      repeat: Infinity,
                      repeatDelay: 6,
                      ease: EASE_IN_OUT,
                    }}
                  />
                )}
              </div>
            </Reveal>

            {resolvedGuestName && (
              <Reveal delay={0.4}>
                <p className="mt-2 text-sm text-[#E8DCC1]">
                  {t.honoredGuestPrefix}: <strong className="text-[#C5A45B]">{resolvedGuestName}</strong>
                </p>
              </Reveal>
            )}

            <Reveal delay={0.5} className="mt-5">
              <LotusDivider />
            </Reveal>

            <Reveal delay={0.65}>
              <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#C5A45B]/55 bg-[#0B5945]/60 px-5 py-2 text-sm font-medium text-[#E8DCC1]">
                <CalendarDays size={15} className="text-[#C5A45B]" />
                <span>{formattedDate}</span>
              </div>
            </Reveal>
          </div>
        </section>

        <SectionDividerLine />

        {/* 3. THE COUPLE (Side-by-side Portraits with Parallax + Tap-to-Flip) */}
        <section ref={coupleSectionRef} className="bg-[#F8F4E9] px-5 py-16">
          <Reveal>
            <p className="text-center text-[17px] font-bold text-[#0B5945]">{t.coupleEyebrow}</p>
            <p className="mt-1 text-center text-xs text-[#3D4E47]">{t.tapToFlip}</p>
          </Reveal>

          <motion.div
            style={prefersReduced ? undefined : { y: coupleParallaxY }}
            className="mt-8 grid grid-cols-2 gap-4"
          >
            <FlipPortraitCard
              imageUrl={data.groomImageUrl || data.coverImageUrl}
              name={groomName}
              roleLabel={t.groomLabel}
              parentsLabel={t.groomParentsLabel}
              parents={groomParents}
              intro={groomIntro}
              tapHint={t.tapToFlip}
              tapBackHint={t.tapBack}
              titleFont={titleFont}
              titleWeightClass={titleWeightClass}
              direction="left"
            />
            <FlipPortraitCard
              imageUrl={data.brideImageUrl || data.coverImageUrl}
              name={brideName}
              roleLabel={t.brideLabel}
              parentsLabel={t.brideParentsLabel}
              parents={brideParents}
              intro={brideIntro}
              tapHint={t.tapToFlip}
              tapBackHint={t.tapBack}
              titleFont={titleFont}
              titleWeightClass={titleWeightClass}
              direction="right"
            />
          </motion.div>
        </section>

        <SectionDividerLine />

        {/* 4. ROYAL SCROLL (Invitation Message) */}
        {introMessage && (
          <section className="bg-[#F8F4E9] px-5 py-16">
            <motion.div
              initial={prefersReduced ? false : { scaleY: 0.02, opacity: 0 }}
              whileInView={{ scaleY: 1, opacity: 1 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 1.45, ease: EASE_OUT }}
              style={{ originY: 0 }}
            >
              <DoubleBorder className="rounded-2xl bg-white shadow-sm" innerClassName="rounded-xl px-6 py-9 text-center">
                <LotusDivider />
                <motion.p
                  initial={prefersReduced ? false : { opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ delay: 0.35, duration: 0.85, ease: EASE_OUT }}
                  className="mt-5 text-[30px] leading-[1.5] text-[#063F32]"
                  style={{ fontFamily: bokorFont }}
                >
                  {t.messageEyebrow}
                </motion.p>
                <motion.p
                  initial={prefersReduced ? false : { opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ delay: 0.55, duration: 0.95, ease: EASE_OUT }}
                  className={`mt-4 ${isKm ? "text-[17px]" : "text-[16px]"} leading-[1.8] text-[#14261F]`}
                >
                  {introMessage}
                </motion.p>
              </DoubleBorder>
            </motion.div>
          </section>
        )}

        {/* 5. COUNTDOWN */}
        {showCountdown && data.eventDate && (
          <section className="relative overflow-hidden bg-[#063F32] px-5 py-16 text-center text-[#F8F4E9]">
            <KbachTexture />
            <Reveal className="relative z-10">
              <p className="text-[17px] font-bold text-[#C5A45B]">{t.countdownEyebrow}</p>
              {countdown.isToday ? (
                <p
                  className="mt-6 text-2xl text-[#E8DCC1]"
                  style={{ fontFamily: titleFont }}
                >
                  {t.todayIsTheDay}
                </p>
              ) : (
                <div className="mt-7 grid grid-cols-4 gap-2.5">
                  <CountdownDigit value={countdown.days} label={t.days} />
                  <CountdownDigit value={countdown.hours} label={t.hours} />
                  <CountdownDigit value={countdown.minutes} label={t.minutes} />
                  <CountdownDigit value={countdown.seconds} label={t.seconds} />
                </div>
              )}
            </Reveal>
          </section>
        )}

        {/* 6. CEREMONY PATH (Program) */}
        {schedule.length > 0 && (
          <section className="bg-[#F8F4E9] px-5 py-16">
            <Reveal>
              <p className="text-center text-[17px] font-bold text-[#0B5945]">{t.programEyebrow}</p>
              <LotusDivider className="mt-3" />
            </Reveal>
            <CeremonyPath schedule={schedule} isKm={isKm} />
          </section>
        )}

        <SectionDividerLine />

        {/* 7. VENUE (Map + Navigate + Copy Address) */}
        <section className="bg-[#F8F4E9] px-5 py-16 text-center">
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
          <section className="bg-[#FDFBF6] px-5 py-16">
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
          <section className="bg-[#F8F4E9] px-5 py-16">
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
