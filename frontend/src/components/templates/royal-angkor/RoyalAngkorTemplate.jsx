import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import {
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  ExternalLink,
  Heart,
  MapPin,
  Music,
  Send,
  Share2,
  Sparkles,
  Volume2,
  X,
  ZoomIn,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import royalAngkorArchBg from "../../../assets/template/royal-angkor/hero-arch-bg.png";
import royalAngkorStageBg from "../../../assets/template/royal-angkor/image.png";
import { EASE_IN_OUT, EASE_OUT } from "../../../motion/config";
import TemplateMusicPlayer from "../shared/TemplateMusicPlayer";
import {
  AngkorCornerFiligree,
  AngkorDrawLine,
  AngkorFlourish,
  AngkorLotusBloom,
  AngkorSacredLotus,
  GoldenParticles,
} from "./AngkorDecorations";
import { royalAngkorLabels } from "./royalAngkorCopy";

const SPEED_MULTIPLIER = {
  slow: 1.35,
  normal: 1,
  fast: 0.65,
};

function playSubtleOpeningChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const freqs = [293.66, 440, 587.33];
    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.06 / (idx + 1), now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.8);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.07);
      osc.stop(now + 1.9);
    });
  } catch {
    // Ignore if audio context is unavailable
  }
}

function RoyalAngkorTemplate({
  data = {},
  defaultLanguage = "km",
  showGallery = true,
  showRsvp = true,
  musicUrl = "",
  autoplayMusic = false,
  guestName: guestNameProp = "",
  embedded = false,
  enableAnimations = true,
  animationSpeed = "normal",
  enableParticles = true,
  enableDoors = true,
  initialOpened,
  onSubmitRsvp,
}) {
  const [lang, setLang] = useState(defaultLanguage);
  const [doorsOpening, setDoorsOpening] = useState(false);
  const [opened, setOpened] = useState(
    initialOpened !== undefined ? Boolean(initialOpened) : embedded || !enableDoors
  );
  const [lotusMessageOpen, setLotusMessageOpen] = useState(false);
  const [sealDetailsOpen, setSealDetailsOpen] = useState(true);
  const [copiedAddress, setCopiedAddress] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState(-1);
  const [tabVisible, setTabVisible] = useState(true);
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  const prefersReduced = useReducedMotion();
  const animateEnabled = enableAnimations && !prefersReduced;
  const speedScale = SPEED_MULTIPLIER[animationSpeed] || 1;

  const heroRef = useRef(null);
  const scheduleRef = useRef(null);
  const venueRef = useRef(null);
  const rsvpRef = useRef(null);
  const heroInView = useInView(heroRef, { amount: 0.2 });

  const { scrollYProgress: scheduleScroll } = useScroll({
    target: scheduleRef,
    offset: ["start end", "end start"],
  });
  const scheduleParallaxY = useTransform(scheduleScroll, [0, 1], [-14, 14]);

  const resolvedGuestName = useMemo(() => {
    if (guestNameProp) return guestNameProp;
    if (typeof window === "undefined") return "";
    const params = new URLSearchParams(window.location.search);
    return params.get("guest")?.trim() || "";
  }, [guestNameProp]);

  const [rsvpForm, setRsvpForm] = useState({
    guestName: resolvedGuestName,
    guestCount: 1,
    status: "ATTENDING",
    message: "",
  });
  const [rsvpSubmitting, setRsvpSubmitting] = useState(false);
  const [rsvpSuccess, setRsvpSuccess] = useState("");
  const [rsvpError, setRsvpError] = useState("");

  useEffect(() => {
    setLang(defaultLanguage);
  }, [defaultLanguage]);

  useEffect(() => {
    if (resolvedGuestName) {
      setRsvpForm((f) => ({ ...f, guestName: f.guestName || resolvedGuestName }));
    }
  }, [resolvedGuestName]);

  useEffect(() => {
    const onVis = () => setTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  useEffect(() => {
    if (opened && !embedded && typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  }, [opened, embedded]);

  useEffect(() => {
    if (!data.eventDate) return undefined;
    const targetMs = new Date(data.eventDate).getTime();
    if (Number.isNaN(targetMs)) return undefined;
    const tick = () => {
      const diff = Math.max(0, targetMs - Date.now());
      setCountdown({
        days: Math.floor(diff / 86400000),
        hours: Math.floor((diff / 3600000) % 24),
        minutes: Math.floor((diff / 60000) % 60),
        seconds: Math.floor((diff / 1000) % 60),
      });
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [data.eventDate]);

  const isKm = lang === "km";
  const t = royalAngkorLabels[lang] || royalAngkorLabels.km;

  const emerald = data.primaryColor || "#4A0A16";
  const deepBg = "#2E050D";
  const gold = data.accentColor || "#D4AF37";
  const ivory = "#FFF8E9";
  const champagne = "#E8D5A3";
  const darkText = "#2E050D";

  const coupleEn = data.coupleEn || "Vichea & Bopha";
  const coupleKm = data.coupleKm || coupleEn;
  const coupleName = isKm ? coupleKm : coupleEn;
  const groomName = isKm && data.groomNameKm ? data.groomNameKm : data.groomNameEn || "Vichea";
  const brideName = isKm && data.brideNameKm ? data.brideNameKm : data.brideNameEn || "Bopha";
  const groomParents = isKm && data.groomParentsKm ? data.groomParentsKm : data.groomParentsEn;
  const brideParents = isKm && data.brideParentsKm ? data.brideParentsKm : data.brideParentsEn;
  const introMessage = isKm && data.messageKm ? data.messageKm : data.messageEn;
  const venueName = isKm && data.venueNameKm ? data.venueNameKm : data.venueNameEn;
  const venueAddress = isKm && data.venueAddressKm ? data.venueAddressKm : data.venueAddressEn;
  const schedule = Array.isArray(data.schedule) ? data.schedule : [];
  const gallery = Array.isArray(data.gallery) ? data.gallery : [];

  const formattedDateEn = data.eventDate
    ? new Date(data.eventDate).toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "Saturday, October 24, 2026";
  const formattedDateKm = data.eventDate
    ? new Date(data.eventDate).toLocaleDateString("km-KH", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "ថ្ងៃសៅរ៍ ទី២៤ ខែតុលា ឆ្នាំ២០២៦";
  const formattedDate = isKm ? formattedDateKm : formattedDateEn;

  const mapQuery = encodeURIComponent(venueAddress || venueName || "Phnom Penh, Cambodia");
  const directionsUrl = data.mapUrl || `https://maps.google.com/?q=${mapQuery}`;
  const mapEmbedUrl = `https://maps.google.com/maps?q=${mapQuery}&t=&z=15&ie=UTF8&iwloc=&output=embed`;

  const handleOpenDoors = () => {
    if (doorsOpening || opened) return;
    playSubtleOpeningChime();
    if (!animateEnabled) {
      setOpened(true);
      return;
    }
    setDoorsOpening(true);
    setTimeout(() => {
      setOpened(true);
    }, Math.round(4500 * speedScale));
  };

  const handleSkipOpening = () => {
    setOpened(true);
  };

  const handleCopyAddress = async () => {
    const text = [venueName, venueAddress].filter(Boolean).join(", ");
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedAddress(true);
      setTimeout(() => setCopiedAddress(false), 2200);
    } catch {
      // ignore
    }
  };

  const handleSharePage = async () => {
    const url = typeof window !== "undefined" ? window.location.href : "";
    if (navigator.share) {
      try {
        await navigator.share({ title: coupleName, url });
        return;
      } catch {
        // fallback to copy
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 2000);
    } catch {
      // ignore
    }
  };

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
      setRsvpSuccess(t.rsvpSuccess);
      setRsvpForm({
        guestName: resolvedGuestName,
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

  const titleFont = isKm ? '"Moul", serif' : '"Cormorant Garamond", Georgia, serif';
  const bokorFont = '"Bokor", "Moul", serif';
  const bodyFont = isKm ? '"Battambang", "Noto Serif Khmer", serif' : '"Inter", sans-serif';

  return (
    <div
      className={`${embedded ? "min-h-full" : "min-h-screen"} relative overflow-x-hidden`}
      style={{
        backgroundColor: "#260912",
        color: darkText,
        fontFamily: bodyFont,
        lineHeight: isKm ? 1.75 : 1.6,
      }}
    >
      {/* Language Switcher */}
      {!embedded && (
        <div className="fixed right-4 top-4 z-40">
          <button
            type="button"
            onClick={() => setLang((l) => (l === "km" ? "en" : "km"))}
            aria-label={isKm ? "Switch to English" : "ប្តូរជាភាសាខ្មែរ"}
            className="min-h-[44px] min-w-[44px] rounded-full border px-4 text-xs font-semibold shadow-lg backdrop-blur-md transition hover:scale-105"
            style={{
              backgroundColor: `${emerald}E6`,
              borderColor: gold,
              color: ivory,
            }}
          >
            {isKm ? "EN" : "ខ្មែរ"}
          </button>
        </div>
      )}

      {/* Scene 1 & 2: Royal Angkor Welcome Screen matching image.png */}
      <AnimatePresence>
        {!opened && (
          <motion.div
            key="angkor-doors"
            exit={{ opacity: 0 }}
            transition={{ duration: 0.85 * speedScale }}
            className={`${
              embedded ? "relative min-h-[792px] w-full" : "fixed inset-0 z-50"
            } flex flex-col justify-between overflow-y-auto overflow-x-hidden`}
            style={{
              background: `radial-gradient(circle at 50% 45%, ${emerald} 0%, ${deepBg} 100%)`,
              perspective: 1600,
            }}
          >
            {/* Top Web Header Bar */}
            <header
              className="relative z-30 flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2.5 sm:px-6"
              style={{
                borderColor: `${gold}45`,
                backgroundColor: "rgba(46, 5, 13, 0.85)",
                backdropFilter: "blur(8px)",
              }}
            >
              <div className="flex items-center gap-2 text-xs font-semibold tracking-[0.14em]" style={{ color: champagne }}>
                <Sparkles size={15} style={{ color: gold }} />
                <span>សិរីមង្គល • DIGITAL E-INVITATION</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleOpenDoors}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-medium transition hover:bg-white/10"
                  style={{ borderColor: `${gold}66`, color: champagne }}
                >
                  <Music size={12} style={{ color: gold }} />
                  <span className="hidden sm:inline">{isKm ? "បើកតន្ត្រី" : "Background Music"}</span>
                </button>
                <div
                  className="inline-flex overflow-hidden rounded-md border text-[11px] font-bold"
                  style={{ borderColor: `${gold}77` }}
                >
                  <button
                    type="button"
                    onClick={() => setLang("km")}
                    className="px-2.5 py-1 transition"
                    style={{
                      backgroundColor: isKm ? gold : "transparent",
                      color: isKm ? deepBg : champagne,
                    }}
                  >
                    KH
                  </button>
                  <button
                    type="button"
                    onClick={() => setLang("en")}
                    className="px-2.5 py-1 transition"
                    style={{
                      backgroundColor: !isKm ? gold : "transparent",
                      color: !isKm ? deepBg : champagne,
                    }}
                  >
                    EN
                  </button>
                </div>
                <button
                  type="button"
                  onClick={handleSharePage}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-medium transition hover:bg-white/10"
                  style={{ borderColor: `${gold}66`, color: champagne }}
                >
                  <Share2 size={12} style={{ color: gold }} />
                  <span>{shareCopied ? "Copied" : "Share"}</span>
                </button>
              </div>
            </header>

            {/* Doors & Royal Arch Stage Background */}
            <div className="relative flex flex-1 items-center justify-center px-4 py-6">
              <motion.div
                aria-hidden="true"
                initial={{ opacity: 0.25 }}
                animate={{ opacity: doorsOpening ? 0.95 : 0.35 }}
                transition={{ duration: 1.2 * speedScale }}
                className="pointer-events-none absolute inset-0"
                style={{
                  background: `radial-gradient(circle at center, ${gold}55 0%, rgba(212,175,55,0.1) 42%, transparent 72%)`,
                }}
              />

              <GoldenParticles active={animateEnabled && enableParticles && tabVisible} color={gold} />

              {/* Left 3D Palace Door (Left Half of Royal Arch Artwork) */}
              <motion.div
                animate={doorsOpening ? { rotateY: -108, opacity: 0.2 } : { rotateY: 0, opacity: 1 }}
                transition={{ duration: 2.1 * speedScale, ease: EASE_IN_OUT }}
                style={{
                  transformOrigin: "left center",
                  backgroundImage: `url(${data.openingBackgroundUrl || royalAngkorStageBg})`,
                  backgroundSize: "200% 100%",
                  backgroundPosition: "left center",
                  backgroundRepeat: "no-repeat",
                  borderRight: `1px solid ${gold}55`,
                }}
                className="absolute inset-y-0 left-0 w-1/2"
              />

              {/* Right 3D Palace Door (Right Half of Royal Arch Artwork) */}
              <motion.div
                animate={doorsOpening ? { rotateY: 108, opacity: 0.2 } : { rotateY: 0, opacity: 1 }}
                transition={{ duration: 2.1 * speedScale, ease: EASE_IN_OUT }}
                style={{
                  transformOrigin: "right center",
                  backgroundImage: `url(${data.openingBackgroundUrl || royalAngkorStageBg})`,
                  backgroundSize: "200% 100%",
                  backgroundPosition: "right center",
                  backgroundRepeat: "no-repeat",
                  borderLeft: `1px solid ${gold}55`,
                }}
                className="absolute inset-y-0 right-0 w-1/2"
              />

              {/* Floating Flowers & Directional Photo Popups (Up / Down / Left / Right) during Congratulation Reveal */}
              {doorsOpening && animateEnabled && (
                <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
                  {/* Directional Photo Popups around the Congratulation Box */}
                  {[
                    { pos: "left-3 top-6 sm:left-10 sm:top-10", fromX: -60, fromY: -40, rot: -8, delay: 0.25 },
                    { pos: "right-3 top-6 sm:right-10 sm:top-10", fromX: 60, fromY: -40, rot: 8, delay: 0.4 },
                    { pos: "left-3 bottom-6 sm:left-12 sm:bottom-10", fromX: -60, fromY: 40, rot: 6, delay: 0.55 },
                    { pos: "right-3 bottom-6 sm:right-12 sm:bottom-10", fromX: 60, fromY: 40, rot: -6, delay: 0.7 },
                  ].map((slot, idx) => {
                    const photo = gallery[idx] || (data.coverImageUrl ? { url: data.coverImageUrl } : null);
                    if (!photo?.url) return null;
                    return (
                      <motion.div
                        key={`popup-${idx}`}
                        initial={{ opacity: 0, x: slot.fromX, y: slot.fromY, scale: 0.75, rotate: 0 }}
                        animate={{
                          opacity: [0, 0.92, 0.92],
                          x: 0,
                          y: [slot.fromY, 0, idx % 2 === 0 ? -8 : 8],
                          scale: 1,
                          rotate: slot.rot,
                        }}
                        transition={{
                          delay: slot.delay * 1.4 * speedScale,
                          duration: 1.95 * speedScale,
                          ease: EASE_OUT,
                        }}
                        className={`hidden md:block absolute ${slot.pos} w-28 lg:w-36 overflow-hidden rounded-2xl border-2 bg-[#2E050D]/80 p-1.5 shadow-2xl backdrop-blur-xs`}
                        style={{ borderColor: `${gold}99` }}
                      >
                        <img
                          src={photo.url}
                          alt=""
                          className="aspect-[4/5] w-full rounded-xl object-cover"
                        />
                      </motion.div>
                    );
                  })}

                  {/* Floating Floral Petals drifting Up, Down, Left, Right */}
                  {[
                    { left: "14%", top: "18%", dx: 24, dy: -36, dur: 3.2, delay: 0.1 },
                    { left: "82%", top: "22%", dx: -26, dy: 34, dur: 3.5, delay: 0.25 },
                    { left: "20%", top: "74%", dx: 28, dy: -30, dur: 3.1, delay: 0.35 },
                    { left: "78%", top: "76%", dx: -24, dy: -32, dur: 3.4, delay: 0.45 },
                    { left: "50%", top: "10%", dx: 18, dy: 28, dur: 3.0, delay: 0.2 },
                    { left: "48%", top: "86%", dx: -18, dy: -32, dur: 3.3, delay: 0.4 },
                    { left: "8%", top: "50%", dx: 34, dy: -16, dur: 3.2, delay: 0.15 },
                    { left: "90%", top: "50%", dx: -34, dy: 16, dur: 3.2, delay: 0.3 },
                  ].map((petal, idx) => (
                    <motion.span
                      key={`flower-petal-${idx}`}
                      className="absolute h-4 w-2.5 rounded-tl-full rounded-br-full"
                      style={{
                        left: petal.left,
                        top: petal.top,
                        background:
                          idx % 2 === 0
                            ? `linear-gradient(135deg, ${gold}, #F7E19C)`
                            : "linear-gradient(135deg, #F5B8C8, #E8D5A3)",
                      }}
                      initial={{ opacity: 0, scale: 0.5, x: 0, y: 0, rotate: 0 }}
                      animate={{
                        opacity: [0, 0.9, 0.75],
                        scale: [0.6, 1.1, 0.95],
                        x: [0, petal.dx, petal.dx * 1.3],
                        y: [0, petal.dy, petal.dy * 1.3],
                        rotate: [0, idx % 2 === 0 ? 45 : -45, idx % 2 === 0 ? 90 : -90],
                      }}
                      transition={{
                        delay: petal.delay * 1.4 * speedScale,
                        duration: petal.dur * 1.35 * speedScale,
                        ease: EASE_OUT,
                      }}
                    />
                  ))}
                </div>
              )}

              {/* Couple Name & Congratulation Box as Doors Swing Open */}
              {doorsOpening && (
                <motion.div
                  initial={animateEnabled ? { opacity: 0, y: 18, scale: 0.96, filter: "blur(8px)" } : false}
                  animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
                  transition={{ delay: 0.55 * speedScale, duration: 1.25 * speedScale, ease: EASE_OUT }}
                  className="relative z-20 mx-4 w-full max-w-[440px] rounded-2xl border-2 px-7 py-8 text-center shadow-[0_28px_90px_rgba(0,0,0,0.65)] backdrop-blur-md sm:px-9"
                  style={{
                    background: "linear-gradient(180deg, rgba(74, 10, 22, 0.92) 0%, rgba(46, 5, 13, 0.96) 100%)",
                    borderColor: `${gold}B3`,
                    color: ivory,
                  }}
                >
                  <AngkorCornerFiligree position="top-left" color={gold} className="pointer-events-none absolute left-2 top-2" />
                  <AngkorCornerFiligree position="top-right" color={gold} className="pointer-events-none absolute right-2 top-2" />
                  <AngkorCornerFiligree position="bottom-left" color={gold} className="pointer-events-none absolute bottom-2 left-2" />
                  <AngkorCornerFiligree position="bottom-right" color={gold} className="pointer-events-none absolute bottom-2 right-2" />

                  <AngkorSacredLotus color={gold} />
                  <span
                    className="mt-3 inline-block rounded-full border px-4 py-1 text-xs font-semibold"
                    style={{ borderColor: `${gold}88`, backgroundColor: "rgba(255,255,255,0.06)", color: champagne }}
                  >
                    {isKm ? "សូមអបអរសាទរគូស្វាមីភរិយាថ្មី" : "Warmest Congratulations"}
                  </span>
                  <h2
                    className="mt-3 text-4xl leading-[1.5] sm:text-5xl drop-shadow-[0_4px_24px_rgba(212,175,55,0.45)]"
                    style={{ fontFamily: titleFont, color: gold }}
                  >
                    {coupleName}
                  </h2>
                  <AngkorFlourish color={gold} className="mt-3" />
                  <motion.p
                    initial={animateEnabled ? { opacity: 0, y: 10 } : false}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 1.1 * speedScale, duration: 1.1 * speedScale, ease: EASE_OUT }}
                    className="mt-4 rounded-xl border px-4 py-3 text-sm sm:text-base leading-relaxed"
                    style={{
                      borderColor: `${gold}55`,
                      backgroundColor: "rgba(255,255,255,0.05)",
                      color: ivory,
                    }}
                  >
                    {t.lotusNote}
                  </motion.p>
                </motion.div>
              )}

              {/* Center Luxury Floating Glassmorphic Card */}
              {!doorsOpening && (
                <div
                  className="relative z-10 w-full max-w-[440px] rounded-2xl border px-6 py-8 text-center shadow-[0_28px_90px_rgba(0,0,0,0.65)] backdrop-blur-md sm:px-9"
                  style={{
                    background: `linear-gradient(180deg, rgba(74, 10, 22, 0.88) 0%, rgba(46, 5, 13, 0.94) 100%)`,
                    borderColor: `${gold}99`,
                    color: ivory,
                  }}
                >
                  {/* 4 Corner Kbach Filigree */}
                  <AngkorCornerFiligree position="top-left" color={gold} className="pointer-events-none absolute left-2 top-2" />
                  <AngkorCornerFiligree position="top-right" color={gold} className="pointer-events-none absolute right-2 top-2" />
                  <AngkorCornerFiligree position="bottom-left" color={gold} className="pointer-events-none absolute bottom-2 left-2" />
                  <AngkorCornerFiligree position="bottom-right" color={gold} className="pointer-events-none absolute bottom-2 right-2" />

                  <AngkorSacredLotus color={gold} />

                  <p className="mt-2 text-xs font-medium tracking-[0.06em]" style={{ color: champagne }}>
                    {(isKm ? data.eventTitleKm : data.eventTitleEn) || t.eyebrow}
                  </p>

                  <h2
                    className="mt-2 text-[28px] leading-[1.45] sm:text-[32px]"
                    style={{ fontFamily: isKm ? bokorFont : titleFont, color: gold }}
                  >
                    {(isKm ? data.hostPrefixKm : data.hostPrefixEn) || t.cordiallyInvited}
                  </h2>

                  <p
                    className="mt-2 text-[34px] leading-[1.45] sm:text-[40px]"
                    style={{ fontFamily: titleFont, color: gold }}
                  >
                    {coupleName}
                  </p>

                  <AngkorFlourish color={gold} className="mt-3" />

                  <p className="mt-3 text-xs leading-relaxed sm:text-sm" style={{ color: champagne }}>
                    {formattedDate}
                  </p>

                  <p className="mt-1.5 text-xs font-medium sm:text-sm" style={{ color: ivory }}>
                    {isKm ? "គោរពជូន " : "Honored Guest: "}
                    <span className="font-bold" style={{ color: gold }}>
                      {resolvedGuestName || (isKm ? "ភ្ញៀវកិត្តិយសទាំងអស់" : "Honored Guests")}
                    </span>
                  </p>

                  {/* Glowing Gold Button */}
                  <div className="mt-6">
                    <button
                      type="button"
                      onClick={handleOpenDoors}
                      className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border px-7 py-3 text-sm font-bold shadow-[0_0_26px_rgba(212,175,55,0.42)] transition hover:brightness-105"
                      style={{
                        background: "linear-gradient(180deg, #F0D272 0%, #D4AF37 55%, #B8860B 100%)",
                        borderColor: "#FFF2B2",
                        color: deepBg,
                      }}
                    >
                      <span>{t.openDoorBtn}</span>
                      <ArrowRight size={16} />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleSkipOpening}
                    className="mt-3 inline-block min-h-[32px] text-xs font-medium opacity-80 transition hover:opacity-100"
                    style={{ color: champagne }}
                  >
                    {t.skipOpening}
                  </button>

                  <div className="mt-3 flex items-center justify-center gap-1.5 text-[11px] opacity-80" style={{ color: champagne }}>
                    <Volume2 size={12} style={{ color: gold }} />
                    <span>
                      {isKm
                        ? "សូមបើកសំឡេង ដើម្បីទទួលបានបទពិសោធន៍ពេញលេញ"
                        : "Turn on audio for full experience"}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Footer Bar */}
            <footer
              className="relative z-30 border-t px-4 py-2.5 text-center text-[11px]"
              style={{
                borderColor: `${gold}40`,
                backgroundColor: "rgba(46, 5, 13, 0.88)",
                color: champagne,
              }}
            >
              © {new Date().getFullYear()} LIKHiT DIGITAL • រក្សាសិទ្ធិគ្រប់យ៉ាង • Simple Way Digital Solution
            </footer>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Responsive Editorial Container (Mobile-first, scales cleanly to Desktop) */}
      <main
        className={`mx-auto min-h-screen w-full max-w-5xl shadow-[0_0_80px_rgba(0,0,0,0.45)] ${
          !opened && embedded ? "hidden" : ""
        }`}
        style={{ backgroundColor: "#FAF6EE" }}
      >
        {/* Scene 3: Two-Tone Royal Burgundy Top Section (matching task12.md & image1.png) */}
        <section
          ref={heroRef}
          className="relative overflow-hidden px-5 pb-16 pt-16 text-center"
          style={{
            background: `linear-gradient(180deg, ${emerald} 0%, #2D030A 100%)`,
            color: ivory,
          }}
        >
          <img
            src={royalAngkorArchBg}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-top opacity-35"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background: `linear-gradient(180deg, ${emerald}CC 0%, rgba(45,3,10,0.78) 68%, rgba(45,3,10,0.92) 100%)`,
            }}
          />

          <GoldenParticles
            active={opened && heroInView && animateEnabled && enableParticles && tabVisible}
            count={10}
            color={gold}
          />

          <div className="relative z-10 mx-auto max-w-xl">
            <AngkorLotusBloom
              interactive
              color={gold}
              ariaLabel={t.tapLotusHint}
              onClick={() => setLotusMessageOpen((v) => !v)}
            />
            <p className="mt-1.5 text-xs sm:text-sm opacity-90" style={{ color: champagne }}>
              {t.tapLotusHint}
            </p>

            <AnimatePresence>
              {lotusMessageOpen && (
                <motion.div
                  initial={animateEnabled ? { opacity: 0, y: -8 } : false}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.45, ease: EASE_OUT }}
                  className="mx-auto mt-3 max-w-xs rounded-2xl border px-4 py-3 text-xs leading-relaxed backdrop-blur-sm"
                  style={{ borderColor: `${gold}88`, backgroundColor: "rgba(255,255,255,0.08)", color: ivory }}
                >
                  {t.lotusNote}
                </motion.div>
              )}
            </AnimatePresence>

            <motion.div
              initial={animateEnabled ? { opacity: 0, y: 16 } : false}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.85 * speedScale, ease: EASE_OUT }}
            >
              <p
                className="mt-4 text-sm sm:text-base font-semibold"
                style={{ color: champagne }}
              >
                {(isKm ? data.hostPrefixKm : data.hostPrefixEn) || t.coupleRevealEyebrow}
              </p>
              <h1
                className="mt-2 text-4xl leading-[1.5] sm:text-5xl"
                style={{ fontFamily: titleFont, color: gold }}
              >
                {coupleName}
              </h1>
            </motion.div>

            {/* Guest Invitation Title & Name Card */}
            <div
              className="relative mx-auto mt-7 rounded-2xl border px-5 pb-5 pt-6"
              style={{
                borderColor: `${gold}88`,
                backgroundColor: "rgba(45, 3, 10, 0.55)",
              }}
            >
              <span
                className="absolute -top-3.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border px-4 py-0.5 text-xs font-semibold"
                style={{
                  borderColor: gold,
                  backgroundColor: emerald,
                  color: gold,
                }}
              >
                {t.cordiallyInvited}
              </span>
              <p className="mt-1 text-sm sm:text-base" style={{ color: champagne }}>
                {isKm
                  ? "ឯកឧត្តម លោកជំទាវ លោក លោកស្រី អ្នកនាងកញ្ញា"
                  : "Dear Esteemed Family & Friends"}
              </p>
              <div
                className="mt-3 rounded-xl border border-dashed px-4 py-2.5 text-base sm:text-lg font-semibold"
                style={{
                  borderColor: `${gold}99`,
                  backgroundColor: "rgba(255,255,255,0.06)",
                  color: ivory,
                }}
              >
                {resolvedGuestName || (isKm ? "ឈ្មោះភ្ញៀវកិត្តិយស" : "Honored Guest Name")}
              </div>
              <p className="mt-2.5 text-xs sm:text-sm" style={{ color: champagne }}>
                {isKm
                  ? "ចូលរួមជាអធិបតីភាព និងជាភ្ញៀវកិត្តិយសដ៏ខ្ពង់ខ្ពស់"
                  : "Your presence is our greatest honor"}
              </p>
            </div>

            {/* Interactive Circular Gallery Portrait */}
            {data.coverImageUrl && (
              <div className="mt-7">
                <div className="relative mx-auto inline-block">
                  <motion.button
                    type="button"
                    onClick={() => gallery.length > 0 && setLightboxIdx(0)}
                    aria-label={t.tapPortraitHint}
                    initial={
                      animateEnabled
                        ? { scale: 0.9, opacity: 0 }
                        : false
                    }
                    whileInView={{ scale: 1, opacity: 1 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{ duration: 0.95 * speedScale, ease: EASE_OUT }}
                    className="mx-auto block h-52 w-52 overflow-hidden rounded-full border-[3px] p-1.5 shadow-2xl transition hover:scale-[1.03]"
                    style={{ borderColor: gold, backgroundColor: "#2D030A" }}
                  >
                    <img
                      src={data.coverImageUrl}
                      alt={coupleName}
                      loading="lazy"
                      className="h-full w-full rounded-full object-cover"
                    />
                  </motion.button>
                </div>
                {gallery.length > 0 && (
                  <p className="mt-3 text-xs sm:text-sm opacity-90" style={{ color: champagne }}>
                    {t.tapPortraitHint}
                  </p>
                )}
              </div>
            )}

            {/* Date Pill */}
            <div
              className="mt-5 inline-flex items-center gap-2 rounded-full border px-5 py-2 text-sm font-semibold"
              style={{
                borderColor: `${gold}88`,
                backgroundColor: "rgba(45, 3, 10, 0.7)",
                color: champagne,
              }}
            >
              <CalendarDays size={15} style={{ color: gold }} />
              <span>{formattedDate}</span>
            </div>

            {/* 4 Gold-Rimmed Dark Countdown Boxes */}
            {data.eventDate && (
              <div className="mt-5 grid grid-cols-4 gap-2.5">
                {[
                  { val: countdown.days, lbl: isKm ? "ថ្ងៃ" : "Days" },
                  { val: countdown.hours, lbl: isKm ? "ម៉ោង" : "Hours" },
                  { val: countdown.minutes, lbl: isKm ? "នាទី" : "Mins" },
                  { val: countdown.seconds, lbl: isKm ? "វិនាទី" : "Secs" },
                ].map((item) => (
                  <div
                    key={item.lbl}
                    className="rounded-xl border py-3 backdrop-blur-xs"
                    style={{
                      borderColor: `${gold}88`,
                      backgroundColor: "rgba(45, 3, 10, 0.65)",
                    }}
                  >
                    <p className="text-2xl sm:text-3xl font-bold tabular-nums" style={{ color: ivory }}>
                      {String(item.val).padStart(2, "0")}
                    </p>
                    <p className="mt-1 text-xs" style={{ color: champagne }}>
                      {item.lbl}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Golden Kbach Archway Transition Curve */}
          <svg
            viewBox="0 0 480 44"
            className="pointer-events-none absolute inset-x-0 bottom-0 w-full"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M0 0C120 34 180 38 240 42C300 38 360 34 480 0V44H0V0Z"
              fill="#FAF6EE"
            />
            <path
              d="M0 0C120 34 180 38 240 42C300 38 360 34 480 0"
              fill="none"
              stroke={gold}
              strokeWidth="2.5"
            />
          </svg>
        </section>

        {/* Scene 4: Warm Ivory Card (matching task12.md & image1.png) */}
        <section className="px-5 pb-14 pt-6 text-center" style={{ backgroundColor: "#FAF6EE" }}>
          <motion.div
            initial={animateEnabled ? { scaleY: 0.04, opacity: 0 } : false}
            whileInView={{ scaleY: 1, opacity: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 1.05 * speedScale, ease: EASE_OUT }}
            style={{ originY: 0, borderColor: `${gold}99` }}
            className="relative mx-auto max-w-2xl rounded-2xl border-2 bg-[#FFFDF8] p-6 shadow-sm sm:p-8"
          >
            <AngkorCornerFiligree position="top-left" color={gold} className="pointer-events-none absolute left-1.5 top-1.5 h-8 w-8" />
            <AngkorCornerFiligree position="top-right" color={gold} className="pointer-events-none absolute right-1.5 top-1.5 h-8 w-8" />
            <AngkorCornerFiligree position="bottom-left" color={gold} className="pointer-events-none absolute bottom-1.5 left-1.5 h-8 w-8" />
            <AngkorCornerFiligree position="bottom-right" color={gold} className="pointer-events-none absolute bottom-1.5 right-1.5 h-8 w-8" />

            <button
              type="button"
              onClick={() => setSealDetailsOpen((v) => !v)}
              aria-expanded={sealDetailsOpen}
              aria-label={t.tapSealHint}
              className="mx-auto inline-flex items-center gap-1.5 rounded-full border px-4 py-1 text-xs font-semibold transition hover:scale-105"
              style={{ borderColor: gold, backgroundColor: "#FAF6EE", color: emerald }}
            >
              <Sparkles size={12} style={{ color: gold }} />
              <span>{t.invitationEyebrow}</span>
            </button>

            <div className="mt-6 grid grid-cols-2 gap-4 border-y py-5" style={{ borderColor: champagne }}>
              <div>
                <p className="text-xs sm:text-sm font-semibold" style={{ color: emerald }}>{t.brideLabel}</p>
                <p className="mt-1.5 text-xl sm:text-2xl font-bold" style={{ fontFamily: titleFont, color: darkText }}>
                  {brideName}
                </p>
                {brideParents && <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-[#5E4A40]">{brideParents}</p>}
              </div>
              <div>
                <p className="text-xs sm:text-sm font-semibold" style={{ color: emerald }}>{t.groomLabel}</p>
                <p className="mt-1.5 text-xl sm:text-2xl font-bold" style={{ fontFamily: titleFont, color: darkText }}>
                  {groomName}
                </p>
                {groomParents && <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-[#5E4A40]">{groomParents}</p>}
              </div>
            </div>

            {introMessage && (
              <p className="mt-5 text-base sm:text-lg leading-[1.9]" style={{ color: darkText }}>
                {introMessage}
              </p>
            )}

            <AnimatePresence initial={false}>
              {sealDetailsOpen && (
                <motion.div
                  initial={animateEnabled ? { opacity: 0, height: 0 } : false}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.45, ease: EASE_OUT }}
                  className="overflow-hidden"
                >
                  <div
                    className="mt-5 rounded-xl border p-4"
                    style={{ backgroundColor: "#FAF6EE", borderColor: `${gold}88` }}
                  >
                    <p className="text-xs sm:text-sm font-bold" style={{ color: emerald }}>
                      {t.dateTimeLabel}
                    </p>
                    <p className="mt-1 text-base sm:text-lg font-bold" style={{ color: darkText }}>{formattedDate}</p>
                    {data.startTime && <p className="text-sm text-[#5E4A40]">{data.startTime}</p>}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* 3 Quick Action Pills */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => venueRef.current?.scrollIntoView({ behavior: "smooth" })}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-4 py-2 text-xs sm:text-sm font-semibold transition hover:bg-[#FAF6EE]"
                style={{ borderColor: `${gold}88`, color: darkText }}
              >
                <MapPin size={14} style={{ color: emerald }} />
                <span>{isKm ? "ទីតាំង និងផែនទី" : "Venue & Map"}</span>
              </button>
              <button
                type="button"
                onClick={() => rsvpRef.current?.scrollIntoView({ behavior: "smooth" })}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-4 py-2 text-xs sm:text-sm font-semibold transition hover:bg-[#FAF6EE]"
                style={{ borderColor: `${gold}88`, color: darkText }}
              >
                <Send size={14} style={{ color: emerald }} />
                <span>{isKm ? "បញ្ជាក់ការចូលរួម" : "RSVP"}</span>
              </button>
              <button
                type="button"
                onClick={() => rsvpRef.current?.scrollIntoView({ behavior: "smooth" })}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-4 py-2 text-xs sm:text-sm font-semibold transition hover:bg-[#FAF6EE]"
                style={{ borderColor: `${gold}88`, color: darkText }}
              >
                <Heart size={14} style={{ color: emerald }} />
                <span>{isKm ? "ផ្ញើសារជូនពរ" : "Send Blessings"}</span>
              </button>
            </div>
          </motion.div>
        </section>

        {/* Scene 5: Vertical Gold Itinerary Timeline */}
        {schedule.length > 0 && (
          <section ref={scheduleRef} className="px-5 py-14" style={{ backgroundColor: "#F2EBD9" }}>
            <motion.div style={animateEnabled ? { y: scheduleParallaxY } : undefined} className="mx-auto max-w-2xl">
              <p className="text-center text-base sm:text-lg font-bold" style={{ color: emerald }}>
                {t.scheduleEyebrow}
              </p>
              <AngkorDrawLine color={gold} className="mt-2" />

              <div className="relative mt-8 pl-7">
                <div
                  aria-hidden="true"
                  className="absolute bottom-3 left-[11px] top-3 w-[2px]"
                  style={{ backgroundColor: `${gold}66` }}
                />
                <div className="space-y-4">
                  {schedule.map((item, idx) => {
                    const title = isKm ? item.titleKm || item.titleEn : item.titleEn || item.titleKm;
                    const desc = isKm ? item.descKm || item.descEn : item.descEn || item.descKm;
                    const slideX = animateEnabled ? (idx % 2 === 0 ? -18 : 18) : 0;
                    return (
                      <motion.div
                        key={`${item.time}-${idx}`}
                        initial={animateEnabled ? { opacity: 0, x: slideX } : false}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true, amount: 0.25 }}
                        transition={{ duration: 0.7 * speedScale, delay: idx * 0.12, ease: EASE_OUT }}
                        className="relative"
                      >
                        <span
                          aria-hidden="true"
                          className="absolute -left-[22px] top-5 h-3.5 w-3.5 rounded-full border-2 border-[#F2EBD9]"
                          style={{ backgroundColor: gold }}
                        />
                        <div
                          className="rounded-xl border bg-white p-4 shadow-xs"
                          style={{ borderColor: champagne }}
                        >
                          <div className="flex items-center gap-2 text-xs sm:text-sm font-bold" style={{ color: emerald }}>
                            <Clock size={14} style={{ color: gold }} />
                            <span>{item.time}</span>
                          </div>
                          <p className="mt-1 text-lg sm:text-xl font-bold" style={{ color: darkText }}>
                            {title}
                          </p>
                          {desc && <p className="mt-1 text-sm text-[#4C5C55]">{desc}</p>}
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          </section>
        )}

        {/* Venue Section with Embedded Map & Copy Address */}
        <section ref={venueRef} className="px-5 py-14 text-center">
          <motion.div
            initial={animateEnabled ? { opacity: 0, scale: 0.96 } : false}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.75 * speedScale, ease: EASE_OUT }}
            className="mx-auto max-w-3xl overflow-hidden rounded-2xl border bg-white shadow-sm"
            style={{ borderColor: champagne }}
          >
            <div className="p-6">
              <MapPin size={22} className="mx-auto" style={{ color: emerald }} />
              <p className="mt-2 text-xs sm:text-sm font-bold uppercase tracking-[0.18em]" style={{ color: gold }}>
                {t.venueLabel}
              </p>
              <h3 className="mt-2 text-xl sm:text-2xl font-bold" style={{ color: darkText }}>
                {venueName}
              </h3>
              {venueAddress && <p className="mt-1.5 text-sm sm:text-base text-[#4C5C55]">{venueAddress}</p>}
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold text-white transition hover:brightness-110"
                  style={{ backgroundColor: emerald }}
                >
                  <span>{t.openMap}</span>
                  <ExternalLink size={14} />
                </a>
                <button
                  type="button"
                  onClick={handleCopyAddress}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full border px-5 py-2.5 text-sm font-semibold transition hover:brightness-95"
                  style={{ borderColor: gold, backgroundColor: ivory, color: darkText }}
                >
                  {copiedAddress ? <Check size={14} className="text-emerald-700" /> : <Copy size={14} />}
                  <span>{copiedAddress ? (isKm ? "បានចម្លង!" : "Copied!") : (isKm ? "ចម្លងអាសយដ្ឋាន" : "Copy address")}</span>
                </button>
              </div>
            </div>
            <div className="h-72 w-full border-t sm:h-96" style={{ borderColor: champagne }}>
              <iframe
                title="Venue map"
                src={mapEmbedUrl}
                loading="lazy"
                className="h-full w-full border-0"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </motion.div>
        </section>

        {/* Editorial Balanced Gallery */}
        {showGallery && gallery.length > 0 && (
          <section className="px-5 pb-16">
            <div className="mx-auto max-w-3xl text-center">
              <p className="text-xs sm:text-sm font-bold uppercase tracking-[0.18em]" style={{ color: gold }}>
                {isKm ? "អនុស្សាវរីយ៍ស្នេហា" : "Cherished Moments"}
              </p>
              <h3
                className="mt-1.5 text-2xl sm:text-3xl font-bold"
                style={{ fontFamily: titleFont, color: emerald }}
              >
                {isKm ? "កម្រងរូបភាពអនុស្សាវរីយ៍" : "Memory Gallery"}
              </h3>
              <p className="mt-1 text-xs sm:text-sm text-[#5E4A40]">
                {isKm ? "ចុចលើរូបភាព ដើម្បីមើលទំហំពេញ" : "Tap any photograph to view full screen"}
              </p>
              <AngkorDrawLine color={gold} className="mt-3" />
            </div>

            <div className="mx-auto mt-7 grid max-w-3xl grid-cols-2 gap-3.5 sm:gap-5">
              {gallery.map((img, i) => {
                const isFeatured = i === 0;
                const isBalancedTail =
                  gallery.length > 2 &&
                  (gallery.length - 1) % 2 === 1 &&
                  i === gallery.length - 1;
                const spanFull = isFeatured || isBalancedTail;
                return (
                  <button
                    key={img.id || i}
                    type="button"
                    onClick={() => setLightboxIdx(i)}
                    className={`group relative overflow-hidden rounded-2xl border-2 bg-white p-1.5 text-left shadow-sm transition hover:shadow-md ${
                      spanFull ? "col-span-2" : ""
                    }`}
                    style={{ borderColor: `${gold}77` }}
                  >
                    <div
                      className={`relative overflow-hidden rounded-xl ${
                        spanFull ? "aspect-[16/9]" : "aspect-[4/4]"
                      }`}
                    >
                      <img
                        src={img.url}
                        alt={img.caption || `Royal Angkor photo ${i + 1}`}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                      <span className="pointer-events-none absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-black/50 text-white opacity-0 transition group-hover:opacity-100">
                        <ZoomIn size={14} />
                      </span>
                      {img.caption && (
                        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent p-3">
                          <p className="truncate text-xs sm:text-sm font-medium text-white">{img.caption}</p>
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* Scene 6: RSVP */}
        {showRsvp && (
          <section ref={rsvpRef} className="px-5 pb-16">
            <motion.div
              initial={animateEnabled ? { opacity: 0, y: 16 } : false}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.75 * speedScale, ease: EASE_OUT }}
              className="mx-auto max-w-2xl rounded-2xl border bg-white p-6 shadow-xs sm:p-8"
              style={{ borderColor: champagne }}
            >
              <p className="text-center text-base sm:text-lg font-bold" style={{ color: emerald }}>
                {t.rsvpEyebrow}
              </p>

              {rsvpSuccess ? (
                <div className="mt-4 flex items-center justify-center gap-2 rounded-xl bg-emerald-50 p-4 text-sm font-semibold text-emerald-700">
                  <CheckCircle2 size={18} />
                  <span>{rsvpSuccess}</span>
                </div>
              ) : (
                <form onSubmit={handleRsvp} className="mt-5 space-y-3.5">
                  {rsvpError && (
                    <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-600">
                      {rsvpError}
                    </p>
                  )}
                  <input
                    type="text"
                    required
                    value={rsvpForm.guestName}
                    onChange={(e) => setRsvpForm((f) => ({ ...f, guestName: e.target.value }))}
                    placeholder={t.namePlaceholder}
                    className="min-h-[44px] w-full rounded-lg border px-3.5 py-2 text-sm outline-none"
                    style={{ borderColor: champagne }}
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <select
                      value={rsvpForm.status}
                      onChange={(e) => setRsvpForm((f) => ({ ...f, status: e.target.value }))}
                      className="min-h-[44px] rounded-lg border px-3 py-2 text-sm outline-none"
                      style={{ borderColor: champagne }}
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
                      aria-label={t.guestCount}
                      className="min-h-[44px] rounded-lg border px-3.5 py-2 text-sm outline-none"
                      style={{ borderColor: champagne }}
                    />
                  </div>
                  <textarea
                    rows={3}
                    value={rsvpForm.message}
                    onChange={(e) => setRsvpForm((f) => ({ ...f, message: e.target.value }))}
                    placeholder={t.messagePlaceholder}
                    className="w-full rounded-lg border px-3.5 py-2 text-sm outline-none"
                    style={{ borderColor: champagne }}
                  />
                  <button
                    type="submit"
                    disabled={rsvpSubmitting}
                    className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-60"
                    style={{ backgroundColor: emerald }}
                  >
                    <Send size={15} />
                    <span>{t.submitRsvp}</span>
                  </button>
                </form>
              )}

              {Array.isArray(data.wishes) && data.wishes.length > 0 && (
                <div className="mt-6 border-t pt-4" style={{ borderColor: champagne }}>
                  <div className="space-y-2">
                    {data.wishes.slice(0, 4).map((w, idx) => (
                      <div
                        key={w.id || idx}
                        className="rounded-lg border px-3 py-2 text-left"
                        style={{ borderColor: champagne, backgroundColor: ivory }}
                      >
                        <p className="text-xs font-bold" style={{ color: emerald }}>
                          {w.guestName}
                        </p>
                        {w.message && <p className="mt-0.5 text-xs text-[#4C5C55]">{w.message}</p>}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          </section>
        )}

        {/* Closing */}
        <footer className="px-5 py-14 text-center" style={{ backgroundColor: emerald, color: ivory }}>
          <Heart size={20} className="mx-auto" style={{ color: gold }} />
          <h3 className="mt-3 text-2xl" style={{ fontFamily: titleFont, color: ivory }}>
            {t.closingTitle}
          </h3>
          <p className="mt-2 text-sm" style={{ color: champagne }}>
            {t.closingBody}
          </p>
          <p className="mt-5 text-xs tracking-[0.22em]" style={{ color: gold }}>
            LIKHiT DIGITAL
          </p>
        </footer>
      </main>

      {/* Fullscreen Lightbox */}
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
              className="absolute right-4 top-4 flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-white/15 text-white"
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
                  className="absolute left-3 flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-white/15 text-white"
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
                  className="absolute right-3 flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-white/15 text-white"
                >
                  <ChevronRight size={20} />
                </button>
              </>
            )}
            <img
              src={gallery[lightboxIdx].url}
              alt={gallery[lightboxIdx].caption || "Full view"}
              className="max-h-[82vh] max-w-full rounded-xl border border-[#C6A15B]/50 object-contain"
              onClick={(e) => e.stopPropagation()}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <TemplateMusicPlayer
        musicUrl={musicUrl}
        autoplay={autoplayMusic && opened}
        opened={opened}
        primaryColor={emerald}
        accentColor={gold}
      />
    </div>
  );
}

export default RoyalAngkorTemplate;
