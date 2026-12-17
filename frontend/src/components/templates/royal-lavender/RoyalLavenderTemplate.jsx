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
  CalendarPlus,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  ExternalLink,
  Heart,
  MapPin,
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
import { Reveal } from "../../../motion/Reveal";
import TemplateMusicPlayer from "../shared/TemplateMusicPlayer";
import {
  ArchFrame,
  GoldDivider,
  LavenderSprig,
  LavenderSprigDefs,
  PetalField,
  WaxSeal,
} from "./FloralDecorations";
import { royalLavenderLabels } from "./royalLavenderCopy";

const LANG_STORAGE_KEY = "evora_rl_lang";

const ACCENT_THEMES = {
  purple: {
    accent: "#6F4E9C",
    hover: "#5E3F89",
    mist: "#F3EEFA",
    petal: "#E9E1F5",
  },
  rose: {
    accent: "#9E4F6E",
    hover: "#843E5A",
    mist: "#FBF1F5",
    petal: "#F4DCE5",
  },
  sage: {
    accent: "#4E7456",
    hover: "#3E5E45",
    mist: "#F1F6F1",
    petal: "#DFEADF",
  },
};

/* -------------------------------------------------------------------------- */
/*  Sub-components                                                            */
/* -------------------------------------------------------------------------- */

function CountdownCard({ value, label }) {
  const prefersReduced = useReducedMotion();
  const display = String(value).padStart(2, "0");

  return (
    <div className="w-[66px] rounded-[10px] border border-[#CDBBE8] bg-white px-1.5 py-3 text-center shadow-2xs">
      <div className="relative flex h-8 items-center justify-center overflow-hidden">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={display}
            initial={prefersReduced ? false : { y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={prefersReduced ? undefined : { y: -10, opacity: 0 }}
            transition={{ duration: DURATION.fast, ease: EASE_OUT }}
            className="text-[26px] font-extrabold tabular-nums leading-none"
            style={{
              fontFamily: '"Plus Jakarta Sans", sans-serif',
              color: "var(--rl-accent)",
            }}
          >
            {display}
          </motion.span>
        </AnimatePresence>
      </div>
      <p className="mt-1.5 text-[11px] font-medium text-[#5E5870]">{label}</p>
    </div>
  );
}

function LavenderStemTimeline({ schedule, isKm }) {
  const stemRef = useRef(null);
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: stemRef,
    offset: ["start 0.8", "end 0.75"],
  });
  const stemScaleY = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <div ref={stemRef} className="relative mt-8 pl-9">
      {/* Vertical Green Stem Track */}
      <div
        aria-hidden="true"
        className="absolute bottom-4 left-[13px] top-3 w-[3px] rounded-full bg-[#7E9A6B]/25"
      />
      {/* Scroll-drawn Green Stem */}
      <motion.div
        aria-hidden="true"
        style={prefersReduced ? undefined : { scaleY: stemScaleY, originY: 0 }}
        className="absolute bottom-4 left-[13px] top-3 w-[3px] rounded-full bg-[#7E9A6B]"
      />

      <div className="space-y-5">
        {schedule.map((item, idx) => {
          const isLast = idx === schedule.length - 1;
          const titleEn = item.titleEn || item.titleKm;
          const titleKm = item.titleKm || item.titleEn;
          const place = isKm ? item.placeKm || item.placeEn : item.placeEn || item.placeKm;

          return (
            <motion.div
              key={`${item.time}-${idx}`}
              initial={prefersReduced ? false : { opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.9, delay: idx * 0.3, ease: EASE_OUT }}
              className="relative"
            >
              {/* Bud (22px circle, lavender fill, 4px ivory ring, purple outline; last is solid purple) */}
              <motion.span
                initial={prefersReduced ? false : { scale: 0 }}
                whileInView={{ scale: 1 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ type: "spring", stiffness: 280, damping: 20, delay: idx * 0.15 }}
                aria-hidden="true"
                className="absolute -left-[32px] top-5 h-[22px] w-[22px] rounded-full border-2 ring-4 ring-[#FBF8F4]"
                style={{
                  borderColor: "var(--rl-accent)",
                  backgroundColor: isLast ? "var(--rl-accent)" : "#E9E1F5",
                }}
              />

              <div className="rounded-[12px] border border-[#E6DEF2] bg-white p-[18px] shadow-[0_8px_24px_rgba(111,78,156,0.06)]">
                <div
                  className="flex items-center gap-1.5 text-[13px] font-semibold"
                  style={{ color: "var(--rl-accent)" }}
                >
                  <Clock size={14} />
                  <span>{item.time}</span>
                </div>
                <p
                  className="mt-1.5 text-[18px] font-bold tracking-[-0.01em] text-[#2B2438]"
                  style={{ fontFamily: '"Plus Jakarta Sans", sans-serif' }}
                >
                  {titleEn}
                </p>
                {titleKm && (
                  <p
                    className="mt-0.5 text-[15px] leading-[1.7] text-[#5E5870]"
                    style={{ fontFamily: '"Battambang", "Noto Serif Khmer", serif' }}
                  >
                    {titleKm}
                  </p>
                )}
                {place && (
                  <p className="mt-1.5 text-[14px] text-[#5E5870]">{place}</p>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

function GoldCheckBurst() {
  const prefersReduced = useReducedMotion();
  return (
    <div className="relative inline-flex items-center justify-center">
      <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6 text-[#BA9C68]" aria-hidden="true">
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
      {!prefersReduced &&
        [-28, 0, 28].map((angle, i) => (
          <motion.span
            key={i}
            aria-hidden="true"
            className="pointer-events-none absolute h-2.5 w-1.5 rounded-tl-full rounded-br-full bg-[#CDBBE8]"
            initial={{ x: 0, y: 0, opacity: 1, scale: 0.6 }}
            animate={{
              x: Math.sin((angle * Math.PI) / 180) * 26,
              y: -18 - (i === 1 ? 8 : 0),
              opacity: 0,
              scale: 1.1,
            }}
            transition={{ duration: 0.9, ease: EASE_OUT }}
          />
        ))}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Main Royal Lavender Template                                              */
/* -------------------------------------------------------------------------- */

function RoyalLavenderTemplate({
  data = {},
  defaultLanguage = "km",
  showCountdown = true,
  showGallery = true,
  showRsvp = true,
  musicUrl = "",
  guestName: guestNameProp = "",
  openingStyle = "envelope", // "envelope" | "seal"
  accentTheme = "purple", // "purple" | "rose" | "sage"
  embedded = false,
  wishes: wishesProp,
  onSubmitRsvp,
}) {
  const [lang, setLang] = useState(() => {
    try {
      const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
      if (saved === "km" || saved === "en") return saved;
    } catch {
      // ignore
    }
    return defaultLanguage;
  });

  const resolvedGuestName = useMemo(() => {
    if (guestNameProp) return guestNameProp;
    if (typeof window === "undefined") return "";
    const params = new URLSearchParams(window.location.search);
    return params.get("guest")?.trim() || "";
  }, [guestNameProp]);

  const [sealCracking, setSealCracking] = useState(false);
  const [isOpened, setIsOpened] = useState(embedded);
  const [lightboxIdx, setLightboxIdx] = useState(-1);
  const [copiedAddress, setCopiedAddress] = useState(false);
  const [tabVisible, setTabVisible] = useState(true);
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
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

  const prefersReduced = useReducedMotion();
  const heroRef = useRef(null);
  const heroInView = useInView(heroRef, { amount: 0.25 });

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

  useEffect(() => {
    if (lightboxIdx < 0 || !data.gallery?.length) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") setLightboxIdx(-1);
      if (e.key === "ArrowLeft")
        setLightboxIdx((i) => (i - 1 + data.gallery.length) % data.gallery.length);
      if (e.key === "ArrowRight")
        setLightboxIdx((i) => (i + 1) % data.gallery.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIdx, data.gallery]);

  const isKm = lang === "km";
  const labels = royalLavenderLabels[lang] || royalLavenderLabels.km;
  const palette = ACCENT_THEMES[accentTheme] || ACCENT_THEMES.purple;

  const coupleEn = data.coupleEn || "Sokha & Dara";
  const coupleKm = data.coupleKm || coupleEn;
  const coupleName = isKm ? coupleKm : coupleEn;
  const groomName = isKm ? data.groomNameKm || data.groomNameEn || "Dara" : data.groomNameEn || "Dara";
  const brideName = isKm ? data.brideNameKm || data.brideNameEn || "Sokha" : data.brideNameEn || "Sokha";
  const groomIntro = isKm ? data.groomIntroKm || data.groomIntroEn : data.groomIntroEn || data.groomIntroKm;
  const brideIntro = isKm ? data.brideIntroKm || data.brideIntroEn : data.brideIntroEn || data.brideIntroKm;
  const groomParents = isKm ? data.groomParentsKm || data.groomParentsEn : data.groomParentsEn;
  const brideParents = isKm ? data.brideParentsKm || data.brideParentsEn : data.brideParentsEn;
  const introMessage = isKm ? data.messageKm || data.messageEn : data.messageEn || data.messageKm;
  const venueName = isKm ? data.venueNameKm || data.venueNameEn : data.venueNameEn || data.venueNameKm;
  const venueAddress = isKm
    ? data.venueAddressKm || data.venueAddressEn
    : data.venueAddressEn || data.venueAddressKm;
  const cityLabel = isKm ? data.cityKm || data.cityEn : data.cityEn || data.cityKm;
  const schedule = Array.isArray(data.schedule) ? data.schedule : [];
  const gallery = Array.isArray(data.gallery) ? data.gallery : [];
  const wishes = useMemo(
    () => [...localWishes, ...(wishesProp || data.wishes || [])],
    [localWishes, wishesProp, data.wishes]
  );

  const initials = useMemo(() => {
    const parts = coupleEn.split("&").map((s) => s.trim()[0]).filter(Boolean);
    return parts.length >= 2 ? `${parts[0]} & ${parts[1]}` : "S & D";
  }, [coupleEn]);

  const dateDotFormat = useMemo(() => {
    if (!data.eventDate) return "14 · 02 · 2027";
    const d = new Date(data.eventDate);
    if (Number.isNaN(d.getTime())) return "14 · 02 · 2027";
    const dd = String(d.getDate()).padStart(2, "0");
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const yyyy = d.getFullYear();
    return `${dd} · ${mm} · ${yyyy}`;
  }, [data.eventDate]);

  const mapQuery = encodeURIComponent(venueAddress || venueName || "Phnom Penh, Cambodia");
  const mapEmbedUrl = `https://maps.google.com/maps?q=${mapQuery}&t=&z=14&ie=UTF8&iwloc=&output=embed`;
  const directionsUrl = data.mapUrl || `https://maps.google.com/?q=${mapQuery}`;

  const toggleLanguage = () => {
    const next = isKm ? "en" : "km";
    setLang(next);
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, next);
    } catch {
      // ignore
    }
  };

  const handleOpenEnvelope = () => {
    setIsOpened(true);
  };

  const handleOpenSeal = () => {
    if (sealCracking) return;
    if (prefersReduced) {
      setIsOpened(true);
      return;
    }
    setSealCracking(true);
    setTimeout(() => setIsOpened(true), 800);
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

  const handleDownloadIcs = () => {
    const dt = data.eventDate ? new Date(data.eventDate) : new Date("2027-02-14T17:00:00Z");
    const pad = (n) => String(n).padStart(2, "0");
    const toIcs = (d) =>
      `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(
        d.getUTCHours()
      )}${pad(d.getUTCMinutes())}00Z`;
    const endDt = new Date(dt.getTime() + 4 * 3600000);
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//LIKHiT DIGITAL//Royal Lavender//EN",
      "BEGIN:VEVENT",
      `DTSTART:${toIcs(dt)}`,
      `DTEND:${toIcs(endDt)}`,
      `SUMMARY:${coupleEn} Wedding`,
      `LOCATION:${[venueName, venueAddress].filter(Boolean).join(", ")}`,
      "DESCRIPTION:Cordially invited via LIKHiT DIGITAL",
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${coupleEn.replace(/\s+/g, "-").toLowerCase()}-wedding.ics`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleRsvp = async (e) => {
    e.preventDefault();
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
      setRsvpSuccess(labels.rsvpSuccess);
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

  const bokorFont = '"Bokor", "Moul", serif';
  const cormorantFont = '"Cormorant Garamond", Georgia, serif';
  const jakartaFont = '"Plus Jakarta Sans", "Inter", sans-serif';
  const bodyFont = isKm ? '"Battambang", "Noto Serif Khmer", serif' : '"Inter", sans-serif';
  const cordialGraphemes = useMemo(() => splitGraphemes(labels.cordialLine), [labels.cordialLine]);

  return (
    <div
      className={`${embedded ? "min-h-full" : "min-h-screen"} relative overflow-x-hidden bg-[#FBF8F4] text-[#2B2438]`}
      style={{
        fontFamily: bodyFont,
        lineHeight: isKm ? 1.75 : 1.6,
        "--rl-accent": palette.accent,
        "--rl-hover": palette.hover,
        "--rl-mist": palette.mist,
        "--rl-petal": palette.petal,
      }}
    >
      <LavenderSprigDefs />

      {/* Corner Language Toggle (>=44px, 3px #BA9C68 focus ring) */}
      {!embedded && (
        <div className="fixed right-4 top-4 z-40">
          <button
            type="button"
            onClick={toggleLanguage}
            aria-label={isKm ? "Switch language to English" : "ប្តូរភាសាទៅជាខ្មែរ"}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[#BA9C68] bg-white/95 px-4 text-xs font-semibold text-[#2B2438] shadow-sm backdrop-blur-xs transition hover:bg-[#F3EEFA] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[#BA9C68]"
          >
            {isKm ? "EN" : "ខ្មែរ"}
          </button>
        </div>
      )}

      {/* 5.1 / 5.2 OPENING OVERLAY */}
      <AnimatePresence>
        {!isOpened && (
          <motion.div
            key="rl-opening"
            exit={
              prefersReduced
                ? { opacity: 0 }
                : openingStyle === "seal"
                  ? { y: "-100%", opacity: 0, transition: { duration: 1.2, ease: EASE_IN_OUT } }
                  : { y: 80, opacity: 0, transition: { duration: 0.7, ease: EASE_IN_OUT } }
            }
            className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden px-4 py-8"
            style={{
              background: "linear-gradient(180deg, #FBF8F4 0%, var(--rl-mist) 100%)",
            }}
          >
            {openingStyle === "seal" ? (
              /* 5.2 Alternative Opening: Seal on Arch */
              <div className="relative flex flex-col items-center text-center">
                <p
                  className="text-[13px] font-semibold uppercase tracking-[3px] text-[#5E5870]"
                >
                  {labels.dearGuest} {resolvedGuestName || labels.guestFallback}
                </p>
                <p
                  className="mt-2 text-[28px] leading-[1.4]"
                  style={{ fontFamily: bokorFont, color: "var(--rl-accent)" }}
                >
                  {labels.cordialLine}
                </p>

                <div className="relative mt-5">
                  <ArchFrame className="h-[320px] w-[250px]" innerClassName="flex flex-col items-center justify-center px-5">
                    <button
                      type="button"
                      onClick={handleOpenSeal}
                      aria-label="Open the invitation"
                      className="rounded-full focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[#BA9C68]"
                    >
                      <WaxSeal
                        initials={initials}
                        cracked={sealCracking}
                        pulse={!sealCracking && tabVisible}
                        size={104}
                      />
                    </button>
                    <p className="mt-5 text-sm font-medium text-[#5E5870]">
                      {labels.tapSealToOpen}
                    </p>
                  </ArchFrame>

                  {/* 4 Corner Sprigs */}
                  <div className="pointer-events-none absolute -bottom-4 -left-6 -rotate-12">
                    <LavenderSprig sway active={tabVisible} className="h-20 w-16" />
                  </div>
                  <div className="pointer-events-none absolute -bottom-4 -right-6 rotate-12">
                    <LavenderSprig sway active={tabVisible} mirror className="h-20 w-16" />
                  </div>
                </div>
              </div>
            ) : (
              /* 5.1 Default Opening: Sealed Lavender Envelope */
              <div className="flex flex-col items-center text-center">
                <p className="mb-5 text-[13px] font-semibold uppercase tracking-[3px] text-[#5E5870]">
                  {labels.aLetterFor} {resolvedGuestName || labels.guestFallback}
                </p>

                {/* 330x470 Centered Envelope */}
                <div className="relative h-[430px] w-[330px] sm:h-[470px]">
                  {/* Envelope Back & Open Top Flap */}
                  <div className="absolute inset-x-0 bottom-0 top-14 rounded-b-2xl border border-[#BA9C68]/70 bg-[#CDBBE8] shadow-xl" />
                  <svg
                    viewBox="0 0 330 110"
                    className="absolute inset-x-0 top-0 h-[110px] w-full"
                    aria-hidden="true"
                  >
                    <path
                      d="M2 108L165 8L328 108Z"
                      fill="#CDBBE8"
                      stroke="#BA9C68"
                      strokeWidth="1.2"
                    />
                  </svg>

                  {/* Ivory Letter Card Sliding Up */}
                  <motion.div
                    initial={prefersReduced ? false : { y: 120, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.4, duration: 1.8, ease: EASE_OUT }}
                    className="absolute inset-x-4 top-8 z-10 rounded-[6px] border border-[#BA9C68] bg-[#FBF8F4] px-5 pb-28 pt-7 text-center shadow-md"
                  >
                    <p
                      className="text-[28px] leading-[1.4]"
                      style={{ fontFamily: bokorFont, color: "var(--rl-accent)" }}
                    >
                      {prefersReduced
                        ? labels.cordialLine
                        : cordialGraphemes.map((g, i) => (
                            <motion.span
                              key={i}
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              transition={{ delay: 0.7 + i * 0.03, duration: 0.3 }}
                            >
                              {g}
                            </motion.span>
                          ))}
                    </p>
                    <p className="mt-2 text-xs uppercase tracking-[2px] text-[#5E5870]">
                      {labels.togetherWithFamilies}
                    </p>
                    <p
                      className="mt-3 text-[40px] font-semibold leading-tight text-[#2B2438]"
                      style={{ fontFamily: cormorantFont }}
                    >
                      {coupleName}
                    </p>
                  </motion.div>

                  {/* Envelope Front V-Folds */}
                  <svg
                    viewBox="0 0 330 230"
                    className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[220px] w-full"
                    aria-hidden="true"
                  >
                    <path
                      d="M0 0L165 118L330 0V220C330 225.5 325.5 230 320 230H10C4.5 230 0 225.5 0 220V0Z"
                      fill="#E9E1F5"
                      stroke="#BA9C68"
                      strokeWidth="1.2"
                    />
                  </svg>

                  {/* Cracked Wax Seal in Center */}
                  <div className="pointer-events-none absolute bottom-[125px] left-1/2 z-30 -translate-x-1/2">
                    <WaxSeal initials={initials} cracked size={84} />
                  </div>

                  {/* Swaying Lavender Sprigs in Lower Corners */}
                  <div className="pointer-events-none absolute -bottom-3 -left-5 z-30 -rotate-[28deg]">
                    <LavenderSprig sway active={tabVisible} className="h-24 w-20" />
                  </div>
                  <div className="pointer-events-none absolute -bottom-3 -right-5 z-30 rotate-[28deg]">
                    <LavenderSprig sway active={tabVisible} mirror className="h-24 w-20" />
                  </div>
                </div>

                {/* Read Invitation Pill Button (min 50px) */}
                <button
                  type="button"
                  onClick={handleOpenEnvelope}
                  className="mt-7 inline-flex min-h-[50px] items-center gap-2 rounded-full px-8 py-3 text-sm font-semibold text-white shadow-lg transition hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[#BA9C68]"
                  style={{
                    background: "linear-gradient(135deg, #8B6BB8 0%, var(--rl-accent) 100%)",
                  }}
                >
                  <span>{labels.openInvitation}</span>
                  <ArrowRight size={16} />
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile-first 480px centered column */}
      <main className="mx-auto min-h-screen w-full max-w-[480px] bg-[#FBF8F4] shadow-xl">
        {/* 5.3 HERO */}
        <section
          ref={heroRef}
          className="relative overflow-hidden px-5 pb-16 pt-20 text-center"
          style={{
            background:
              "linear-gradient(180deg, var(--rl-mist) 0%, #FBF8F4 55%, #F7E9EE 100%)",
          }}
        >
          <PetalField active={isOpened && heroInView && tabVisible} count={6} />

          <div className="relative z-10">
            <p
              className="text-[28px] leading-[1.45]"
              style={{ fontFamily: bokorFont, color: "var(--rl-accent)" }}
            >
              {labels.saveTheDateKm}
            </p>
            <p className="mt-1 text-[13px] font-semibold uppercase tracking-[3px] text-[#5E5870]">
              {labels.saveTheDateLabel}
            </p>

            {/* 250x300 Arched Frame with Flanking Sprigs */}
            <div className="relative mx-auto mt-6 flex items-center justify-center">
              <div className="pointer-events-none -mr-6 self-end pb-4">
                <LavenderSprig sway active={heroInView && tabVisible} className="h-24 w-16" />
              </div>

              <ArchFrame
                className="h-[300px] w-[250px]"
                innerClassName="relative flex flex-col items-center justify-center px-4"
              >
                <motion.div
                  initial={prefersReduced ? false : { opacity: 0, filter: "blur(12px)" }}
                  animate={isOpened ? { opacity: 1, filter: "blur(0px)" } : undefined}
                  transition={{ duration: 1, ease: EASE_OUT }}
                  className="relative z-10"
                >
                  <p
                    className="text-[52px] font-semibold leading-[1.05] text-[#2B2438]"
                    style={{ fontFamily: cormorantFont }}
                  >
                    {brideName}
                  </p>
                  <p
                    className="my-1 text-3xl font-semibold"
                    style={{ fontFamily: cormorantFont, color: "var(--rl-accent)" }}
                  >
                    &amp;
                  </p>
                  <p
                    className="text-[52px] font-semibold leading-[1.05] text-[#2B2438]"
                    style={{ fontFamily: cormorantFont }}
                  >
                    {groomName}
                  </p>
                </motion.div>

                {/* Soft single light sweep */}
                {!prefersReduced && isOpened && (
                  <motion.span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 bg-gradient-to-r from-transparent via-white/45 to-transparent"
                    initial={{ x: "-100%" }}
                    animate={{ x: "350%" }}
                    transition={{ delay: 0.9, duration: 1.8, ease: EASE_IN_OUT }}
                  />
                )}
              </ArchFrame>

              <div className="pointer-events-none -ml-6 self-end pb-4">
                <LavenderSprig sway active={heroInView && tabVisible} mirror className="h-24 w-16" />
              </div>
            </div>

            <p className="mt-6 text-[14px] font-semibold tracking-[3px] text-[#2B2438]">
              {dateDotFormat}
            </p>
            {cityLabel && (
              <p className="mt-1.5 text-[15px] text-[#5E5870]">{cityLabel}</p>
            )}

            {/* Live Countdown (4 white 66px cards) */}
            {showCountdown && data.eventDate && (
              <div className="mt-7 flex items-center justify-center gap-2.5">
                <CountdownCard value={countdown.days} label={labels.days} />
                <CountdownCard value={countdown.hours} label={labels.hours} />
                <CountdownCard value={countdown.minutes} label={labels.minutes} />
                <CountdownCard value={countdown.seconds} label={labels.seconds} />
              </div>
            )}
          </div>
        </section>

        {/* 5.4 COUPLE */}
        <section className="bg-[#FBF8F4] px-5 py-16 text-center">
          <Reveal>
            <p
              className="text-[28px] leading-[1.45]"
              style={{ fontFamily: bokorFont, color: "var(--rl-accent)" }}
            >
              {labels.coupleHeading}
            </p>
          </Reveal>

          <div className="mt-8 grid grid-cols-2 gap-4">
            {/* Bride */}
            <div className="flex flex-col items-center">
              <ArchFrame drawBorder className="h-[210px] w-full max-w-[170px]">
                <motion.img
                  initial={prefersReduced ? false : { opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ delay: 0.45, duration: 0.8 }}
                  src={data.brideImageUrl || data.coverImageUrl}
                  alt={brideName}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </ArchFrame>
              <GoldDivider withSprig />
              <p
                className="text-2xl font-semibold text-[#2B2438]"
                style={{ fontFamily: cormorantFont }}
              >
                {brideName}
              </p>
              <p className="text-xs font-semibold text-[#6F4E9C]">{labels.brideLabel}</p>
              {brideIntro && (
                <p className="mt-2 text-xs leading-relaxed text-[#5E5870]">{brideIntro}</p>
              )}
              {brideParents && (
                <p className="mt-2 text-[11px] text-[#5E5870]">{brideParents}</p>
              )}
            </div>

            {/* Groom */}
            <div className="flex flex-col items-center">
              <ArchFrame drawBorder className="h-[210px] w-full max-w-[170px]">
                <motion.img
                  initial={prefersReduced ? false : { opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ delay: 0.55, duration: 0.8 }}
                  src={data.groomImageUrl || data.coverImageUrl}
                  alt={groomName}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </ArchFrame>
              <GoldDivider withSprig />
              <p
                className="text-2xl font-semibold text-[#2B2438]"
                style={{ fontFamily: cormorantFont }}
              >
                {groomName}
              </p>
              <p className="text-xs font-semibold text-[#6F4E9C]">{labels.groomLabel}</p>
              {groomIntro && (
                <p className="mt-2 text-xs leading-relaxed text-[#5E5870]">{groomIntro}</p>
              )}
              {groomParents && (
                <p className="mt-2 text-[11px] text-[#5E5870]">{groomParents}</p>
              )}
            </div>
          </div>
        </section>

        {/* 5.5 INVITATION MESSAGE */}
        {introMessage && (
          <section className="px-5 py-14" style={{ backgroundColor: "var(--rl-mist)" }}>
            <Reveal>
              <div className="border-2 border-[#BA9C68]/75 bg-white p-[6px] rounded-[12px]">
                <div className="rounded-[8px] border border-[#BA9C68]/55 px-6 py-8 text-center">
                  <div className="flex items-center justify-between">
                    <span className="text-[12px] font-semibold uppercase tracking-[2px] text-[#5E5870]">
                      {labels.invitationHeading}
                    </span>
                    <button
                      type="button"
                      onClick={toggleLanguage}
                      className="min-h-[36px] rounded-full border border-[#E6DEF2] bg-[#F3EEFA] px-3 text-xs font-semibold text-[#2B2438] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[#BA9C68]"
                    >
                      {isKm ? "EN" : "ខ្មែរ"}
                    </button>
                  </div>
                  <p
                    className="mt-4 text-[26px] leading-[1.5]"
                    style={{ fontFamily: bokorFont, color: "var(--rl-accent)" }}
                  >
                    {labels.cordialLine}
                  </p>
                  <p className="mt-3 text-[15px] leading-[1.75] text-[#2B2438]">
                    {introMessage}
                  </p>
                </div>
              </div>
            </Reveal>
          </section>
        )}

        {/* 5.6 PROGRAM (Lavender Stem Timeline) */}
        {schedule.length > 0 && (
          <section className="relative bg-[#FBF8F4] px-5 py-16">
            <Reveal className="relative text-center">
              <div className="pointer-events-none absolute -top-2 right-0 opacity-85">
                <LavenderSprig className="h-16 w-14" />
              </div>
              <p
                className="text-[28px] leading-[1.45]"
                style={{ fontFamily: bokorFont, color: "var(--rl-accent)" }}
              >
                {labels.programTitleKm}
              </p>
              <h2
                className="mt-1 text-[28px] font-extrabold tracking-[-0.02em] text-[#2B2438]"
                style={{ fontFamily: jakartaFont }}
              >
                {labels.scheduleHeading}
              </h2>
            </Reveal>

            <LavenderStemTimeline schedule={schedule} isKm={isKm} />

            <div className="mt-8 text-center">
              <button
                type="button"
                onClick={handleDownloadIcs}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#BA9C68] bg-white px-6 py-2.5 text-sm font-semibold text-[#2B2438] transition hover:bg-[#F3EEFA] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[#BA9C68]"
              >
                <CalendarPlus size={16} style={{ color: "var(--rl-accent)" }} />
                <span>{labels.addToCalendar}</span>
              </button>
            </div>
          </section>
        )}

        {/* 5.7 VENUE */}
        <section className="px-5 py-16 text-center" style={{ backgroundColor: "var(--rl-mist)" }}>
          <Reveal>
            <div className="overflow-hidden rounded-[14px] border border-[#E6DEF2] bg-white shadow-sm">
              <div className="p-6">
                <MapPin size={22} className="mx-auto" style={{ color: "var(--rl-accent)" }} />
                <p className="mt-2 text-[13px] font-semibold uppercase tracking-[3px] text-[#5E5870]">
                  {labels.venueHeading}
                </p>
                <h3
                  className="mt-2 text-xl font-bold text-[#2B2438]"
                  style={{ fontFamily: jakartaFont }}
                >
                  {venueName}
                </h3>
                {venueAddress && (
                  <p className="mt-1.5 text-[15px] text-[#5E5870]">{venueAddress}</p>
                )}

                <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                  <a
                    href={directionsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold text-white transition focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[#BA9C68]"
                    style={{ backgroundColor: "var(--rl-accent)" }}
                  >
                    <span>{labels.getDirections}</span>
                    <ExternalLink size={14} />
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyAddress}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#BA9C68] bg-[#FBF8F4] px-5 py-2.5 text-sm font-semibold text-[#2B2438] transition hover:bg-[#F3EEFA] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[#BA9C68]"
                  >
                    {copiedAddress ? <Check size={14} className="text-emerald-700" /> : <Copy size={14} />}
                    <span>{copiedAddress ? labels.copiedAddress : labels.copyAddress}</span>
                  </button>
                </div>
              </div>
              <div className="h-52 w-full border-t border-[#E6DEF2]">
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

        {/* 5.8 GALLERY */}
        {showGallery && gallery.length > 0 && (
          <section className="bg-[#FBF8F4] px-5 py-16">
            <Reveal className="text-center">
              <p
                className="text-[28px] leading-[1.45]"
                style={{ fontFamily: bokorFont, color: "var(--rl-accent)" }}
              >
                {labels.galleryHeading}
              </p>
            </Reveal>

            <div className="mt-7 columns-2 gap-3 space-y-3">
              {gallery.map((img, i) => (
                <motion.button
                  key={img.id || i}
                  layoutId={`rl-gallery-${img.id || i}`}
                  type="button"
                  initial={prefersReduced ? false : { opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ delay: i * 0.08, duration: 0.5, ease: EASE_OUT }}
                  onClick={() => setLightboxIdx(i)}
                  aria-label={img.caption || `View wedding photo ${i + 1}`}
                  className="group relative block w-full break-inside-avoid overflow-hidden rounded-[12px] border border-[#E6DEF2] bg-white p-1 shadow-xs focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[#BA9C68]"
                >
                  <div className="relative overflow-hidden rounded-[8px]">
                    <img
                      src={img.url}
                      alt={img.caption || `Wedding photo ${i + 1}`}
                      loading="lazy"
                      className="w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <span className="pointer-events-none absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/45 text-white opacity-0 transition group-hover:opacity-100">
                      <ZoomIn size={13} />
                    </span>
                  </div>
                </motion.button>
              ))}
            </div>
          </section>
        )}

        {/* 5.9 RSVP & GUEST BOOK */}
        {showRsvp && (
          <section className="px-5 py-16" style={{ backgroundColor: "var(--rl-mist)" }}>
            <Reveal>
              <div className="rounded-[14px] border border-[#E6DEF2] bg-white p-6 shadow-sm">
                <p
                  className="text-center text-[26px] leading-[1.45]"
                  style={{ fontFamily: bokorFont, color: "var(--rl-accent)" }}
                >
                  {labels.rsvpHeading}
                </p>
                <p className="mt-1.5 text-center text-sm text-[#5E5870]">{labels.rsvpSubtitle}</p>

                {rsvpSuccess ? (
                  <div className="mt-5 flex items-center justify-center gap-3 rounded-xl border border-[#BA9C68]/45 bg-[#FBF8F4] p-4 text-sm font-semibold text-[#2B2438]">
                    <GoldCheckBurst />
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
                      placeholder={labels.guestNamePlaceholder}
                      aria-label={labels.guestName}
                      className="min-h-[44px] w-full rounded-[8px] border border-[#E6DEF2] bg-[#FBF8F4] px-3.5 py-2.5 text-[15px] text-[#2B2438] outline-none focus:border-[#6F4E9C] focus-visible:ring-[3px] focus-visible:ring-[#BA9C68]"
                    />
                    <div className="grid grid-cols-2 gap-3">
                      <select
                        value={rsvpForm.status}
                        onChange={(e) => setRsvpForm((f) => ({ ...f, status: e.target.value }))}
                        aria-label={labels.attendance}
                        className="min-h-[44px] rounded-[8px] border border-[#E6DEF2] bg-[#FBF8F4] px-3 py-2.5 text-sm text-[#2B2438] outline-none focus:border-[#6F4E9C] focus-visible:ring-[3px] focus-visible:ring-[#BA9C68]"
                      >
                        <option value="ATTENDING">{labels.attending}</option>
                        <option value="DECLINED">{labels.declined}</option>
                      </select>
                      <input
                        type="number"
                        min={1}
                        max={20}
                        value={rsvpForm.guestCount}
                        onChange={(e) => setRsvpForm((f) => ({ ...f, guestCount: e.target.value }))}
                        aria-label={labels.attendees}
                        className="min-h-[44px] rounded-[8px] border border-[#E6DEF2] bg-[#FBF8F4] px-3.5 py-2.5 text-sm text-[#2B2438] outline-none focus:border-[#6F4E9C] focus-visible:ring-[3px] focus-visible:ring-[#BA9C68]"
                      />
                    </div>
                    <textarea
                      rows={3}
                      value={rsvpForm.message}
                      onChange={(e) => setRsvpForm((f) => ({ ...f, message: e.target.value }))}
                      placeholder={labels.messagePlaceholder}
                      aria-label={labels.message}
                      className="w-full rounded-[8px] border border-[#E6DEF2] bg-[#FBF8F4] px-3.5 py-2.5 text-sm text-[#2B2438] outline-none focus:border-[#6F4E9C] focus-visible:ring-[3px] focus-visible:ring-[#BA9C68]"
                    />
                    <button
                      type="submit"
                      disabled={rsvpSubmitting}
                      className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full py-3 text-sm font-semibold text-white transition hover:opacity-95 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[#BA9C68]"
                      style={{ backgroundColor: "var(--rl-accent)" }}
                    >
                      <Send size={15} />
                      <span>{rsvpSubmitting ? labels.submitting : labels.submitRsvp}</span>
                    </button>
                  </form>
                )}

                {/* Gentle Guest Wishes Wall */}
                {wishes.length > 0 && (
                  <div className="mt-7 border-t border-[#E6DEF2] pt-5">
                    <p className="mb-3 text-center text-xs font-bold uppercase tracking-[2px] text-[#5E5870]">
                      {labels.wishesWallTitle}
                    </p>
                    <div className="space-y-2.5">
                      {wishes.slice(0, 6).map((w, i) => (
                        <div
                          key={`${w.id || w.guestName}-${i}`}
                          className="rounded-lg border border-[#E6DEF2] bg-[#FBF8F4] px-3.5 py-2.5"
                        >
                          <p className="text-xs font-bold text-[#2B2438]">{w.guestName}</p>
                          {w.message && (
                            <p className="mt-0.5 text-sm text-[#5E5870]">{w.message}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </Reveal>
          </section>
        )}

        {/* 5.10 CLOSING */}
        <footer
          className="relative overflow-hidden px-5 py-16 text-center"
          style={{
            background: "linear-gradient(180deg, #FBF8F4 0%, var(--rl-mist) 100%)",
          }}
        >
          <Reveal>
            <div className="flex items-center justify-center gap-4">
              <LavenderSprig sway active={tabVisible} className="h-16 w-12" />
              <Heart size={20} style={{ color: "var(--rl-accent)" }} />
              <LavenderSprig sway active={tabVisible} mirror className="h-16 w-12" />
            </div>
            <h3
              className="mt-3 text-[28px] leading-[1.45]"
              style={{ fontFamily: bokorFont, color: "var(--rl-accent)" }}
            >
              {labels.closingHeading}
            </h3>
            <p className="mt-2.5 text-[15px] leading-relaxed text-[#5E5870]">
              {labels.closingDefault}
            </p>
            <p className="mt-6 text-xs font-semibold uppercase tracking-[3px] text-[#BA9C68]">
              LIKHiT DIGITAL
            </p>
          </Reveal>
        </footer>
      </main>

      {/* Fullscreen Lightbox with layoutId */}
      <AnimatePresence>
        {lightboxIdx >= 0 && gallery[lightboxIdx] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxIdx(-1)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B2438]/90 p-4"
          >
            <button
              type="button"
              onClick={() => setLightboxIdx(-1)}
              aria-label="Close gallery"
              className="absolute right-4 top-4 z-10 flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-white/15 text-white focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[#BA9C68]"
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
                  className="absolute left-3 z-10 flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-white/15 text-white focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[#BA9C68]"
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
                  className="absolute right-3 z-10 flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-white/15 text-white focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[#BA9C68]"
                >
                  <ChevronRight size={20} />
                </button>
              </>
            )}
            <motion.div
              layoutId={`rl-gallery-${gallery[lightboxIdx].id || lightboxIdx}`}
              className="flex max-h-[90vh] max-w-4xl flex-col items-center"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={gallery[lightboxIdx].url}
                alt={gallery[lightboxIdx].caption || "Full view"}
                className="max-h-[80vh] max-w-full rounded-xl border border-[#BA9C68]/50 object-contain shadow-2xl"
              />
              <p className="mt-3 text-xs font-medium text-[#E9E1F5]">
                {lightboxIdx + 1} / {gallery.length}
                {gallery[lightboxIdx].caption ? ` · ${gallery[lightboxIdx].caption}` : ""}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Music Player (never autoplays before first tap) */}
      <TemplateMusicPlayer
        musicUrl={musicUrl}
        autoplay={isOpened}
        opened={isOpened}
        primaryColor={palette.accent}
        accentColor="#BA9C68"
      />
    </div>
  );
}

export default RoyalLavenderTemplate;
