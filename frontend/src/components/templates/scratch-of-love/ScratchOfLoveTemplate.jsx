import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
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
  Send,
  Sparkles,
  X,
  ZoomIn,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { EASE_IN_OUT, EASE_OUT } from "../../../motion/config";
import TemplateMusicPlayer from "../shared/TemplateMusicPlayer";
import { ScratchCorner, ScratchLotusDivider } from "./ScratchDecorations";
import { scratchOfLoveLabels } from "./scratchOfLoveCopy";

/**
 * Interactive gold-foil <canvas> scratch pad.
 * Erases gold foil on pointer/touch drag and triggers onRevealed once >=38% is scratched.
 */
function ScratchFoilCanvas({
  coupleName,
  subLabel,
  goldColor,
  roseColor,
  titleFont,
  onRevealed,
}) {
  const canvasRef = useRef(null);
  const isDrawingRef = useRef(false);
  const doneRef = useRef(false);

  const drawFoil = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const { width, height } = canvas;

    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, "#E7C98B");
    grad.addColorStop(0.5, goldColor);
    grad.addColorStop(1, "#B68945");
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Subtle shimmer lines
    ctx.strokeStyle = "rgba(255,255,255,0.28)";
    ctx.lineWidth = 1.5;
    for (let x = -height; x < width + height; x += 22) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + height * 0.6, height);
      ctx.stroke();
    }

    // Center prompt on foil
    ctx.fillStyle = "#36242A";
    ctx.textAlign = "center";
    ctx.font = 'bold 16px "Battambang", "Inter", sans-serif';
    ctx.fillText("✦ Scratch Here ✦", width / 2, height / 2 + 6);
  }, [goldColor]);

  useEffect(() => {
    drawFoil();
  }, [drawFoil]);

  const checkProgress = () => {
    if (doneRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let transparent = 0;
    const step = 16;
    for (let i = 3; i < data.length; i += 4 * step) {
      if (data[i] < 128) transparent += 1;
    }
    const total = data.length / (4 * step);
    if (transparent / total >= 0.36) {
      doneRef.current = true;
      onRevealed?.();
    }
  };

  const scratchAt = (clientX, clientY) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;
    const ctx = canvas.getContext("2d");
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.fill();
    checkProgress();
  };

  return (
    <div
      className="relative mx-auto h-32 w-full max-w-[290px] overflow-hidden rounded-2xl border-2 bg-[#FFFDFB] shadow-inner select-none"
      style={{ borderColor: goldColor }}
    >
      {/* Revealed content underneath the gold foil */}
      <div className="flex h-full flex-col items-center justify-center px-4 text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em]" style={{ color: roseColor }}>
          {subLabel}
        </p>
        <p
          className="mt-1 text-2xl font-bold text-[#36242A]"
          style={{ fontFamily: titleFont }}
        >
          {coupleName}
        </p>
      </div>

      {/* Scratchable Foil Layer */}
      <canvas
        ref={canvasRef}
        width={290}
        height={128}
        onMouseDown={(e) => {
          isDrawingRef.current = true;
          scratchAt(e.clientX, e.clientY);
        }}
        onMouseMove={(e) => {
          if (isDrawingRef.current) scratchAt(e.clientX, e.clientY);
        }}
        onMouseUp={() => {
          isDrawingRef.current = false;
        }}
        onMouseLeave={() => {
          isDrawingRef.current = false;
        }}
        onTouchStart={(e) => {
          isDrawingRef.current = true;
          const t = e.touches[0];
          if (t) scratchAt(t.clientX, t.clientY);
        }}
        onTouchMove={(e) => {
          if (!isDrawingRef.current) return;
          const t = e.touches[0];
          if (t) scratchAt(t.clientX, t.clientY);
        }}
        onTouchEnd={() => {
          isDrawingRef.current = false;
        }}
        className="absolute inset-0 h-full w-full cursor-crosshair touch-none"
      />
    </div>
  );
}

function ScratchOfLoveTemplate({
  data = {},
  defaultLanguage = "km",
  showCountdown = true,
  showGallery = true,
  showRsvp = true,
  musicUrl = "",
  autoplayMusic = false,
  guestName: guestNameProp = "",
  embedded = false,
  onSubmitRsvp,
}) {
  const [lang, setLang] = useState(defaultLanguage);
  const [opened, setOpened] = useState(embedded);
  const [copiedAddress, setCopiedAddress] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState(-1);
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const prefersReduced = useReducedMotion();

  const resolvedGuestName = useMemo(() => {
    if (guestNameProp) return guestNameProp;
    if (typeof window === "undefined") return "";
    const params = new URLSearchParams(window.location.search);
    return params.get("guest")?.trim() || "";
  }, [guestNameProp]);

  const [localWishes, setLocalWishes] = useState([]);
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
    if (opened && !embedded && typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  }, [opened, embedded]);

  const isKm = lang === "km";
  const t = scratchOfLoveLabels[lang] || scratchOfLoveLabels.km;

  const rose = data.primaryColor || "#B86B77";
  const gold = data.accentColor || "#C9A46A";
  const ivory = "#FDF8F5";
  const blush = "#F3E5E0";
  const espresso = "#36242A";
  const muted = "#6F5860";

  const coupleEn = data.coupleEn || "Nita & Rotha";
  const coupleKm = data.coupleKm || coupleEn;
  const coupleName = isKm ? coupleKm : coupleEn;
  const groomName = isKm ? data.groomNameKm || data.groomNameEn || "Rotha" : data.groomNameEn || "Rotha";
  const brideName = isKm ? data.brideNameKm || data.brideNameEn || "Nita" : data.brideNameEn || "Nita";
  const groomParents = isKm ? data.groomParentsKm || data.groomParentsEn : data.groomParentsEn;
  const brideParents = isKm ? data.brideParentsKm || data.brideParentsEn : data.brideParentsEn;
  const introMessage = isKm ? data.messageKm || data.messageEn : data.messageEn || data.messageKm;
  const venueName = isKm ? data.venueNameKm || data.venueNameEn : data.venueNameEn || data.venueNameKm;
  const venueAddress = isKm
    ? data.venueAddressKm || data.venueAddressEn
    : data.venueAddressEn || data.venueAddressKm;
  const schedule = Array.isArray(data.schedule) ? data.schedule : [];
  const gallery = Array.isArray(data.gallery) ? data.gallery : [];
  const wishes = useMemo(
    () => [...localWishes, ...(Array.isArray(data.wishes) ? data.wishes : [])],
    [localWishes, data.wishes]
  );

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
            id: `sol-local-${Date.now()}`,
            guestName: rsvpForm.guestName.trim(),
            message: rsvpForm.message.trim(),
          },
          ...prev,
        ]);
      }
      setRsvpSuccess(t.rsvpSent);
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

  const titleFont = isKm ? '"Moul", "Moulpali", serif' : '"Cormorant Garamond", Georgia, serif';
  const scriptFont = isKm ? '"Bokor", "Fasthand", serif' : '"Cormorant Garamond", serif';
  const bodyFont = isKm ? '"Battambang", "Noto Sans Khmer", serif' : '"Inter", sans-serif';

  const revealMotion = prefersReduced
    ? {}
    : {
        initial: { opacity: 0, y: 16 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, amount: 0.22 },
        transition: { duration: 0.7, ease: EASE_OUT },
      };

  return (
    <div
      className={`${embedded ? "min-h-full" : "min-h-screen"} relative overflow-x-hidden`}
      style={{
        backgroundColor: ivory,
        color: espresso,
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
            className="min-h-[44px] min-w-[44px] rounded-full border bg-white/95 px-4 text-xs font-semibold shadow-sm backdrop-blur-xs transition hover:scale-105"
            style={{ borderColor: gold, color: espresso }}
          >
            {isKm ? "EN" : "ខ្មែរ"}
          </button>
        </div>
      )}

      {/* 1. Animated Envelope & Scratch-of-Love Reveal */}
      <AnimatePresence>
        {!opened && (
          <motion.div
            key="scratch-envelope"
            exit={
              prefersReduced
                ? { opacity: 0 }
                : { y: -40, opacity: 0, transition: { duration: 0.75, ease: EASE_IN_OUT } }
            }
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto px-4 py-8"
            style={{
              background: `linear-gradient(180deg, ${ivory} 0%, ${blush} 100%)`,
            }}
          >
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 24, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.85, ease: EASE_OUT }}
              className="relative w-full max-w-[420px] rounded-3xl border-2 bg-white px-6 py-8 text-center shadow-[0_24px_70px_rgba(184,107,119,0.18)]"
              style={{ borderColor: `${gold}99` }}
            >
              <ScratchCorner position="top-left" color={gold} className="pointer-events-none absolute left-2 top-2" />
              <ScratchCorner position="top-right" color={gold} className="pointer-events-none absolute right-2 top-2" />
              <ScratchCorner position="bottom-left" color={gold} className="pointer-events-none absolute bottom-2 left-2" />
              <ScratchCorner position="bottom-right" color={gold} className="pointer-events-none absolute bottom-2 right-2" />

              <Heart size={22} className="mx-auto" style={{ color: rose }} />
              <p className="mt-2 text-xs font-semibold uppercase tracking-[0.18em]" style={{ color: gold }}>
                {t.eyebrow}
              </p>

              <h2
                className="mt-2 text-2xl sm:text-3xl leading-[1.45]"
                style={{ fontFamily: scriptFont, color: rose }}
              >
                {t.scratchTitle}
              </h2>

              <p className="mt-2 text-xs sm:text-sm" style={{ color: muted }}>
                {t.honoredGuest}:{" "}
                <strong style={{ color: espresso }}>
                  {resolvedGuestName || t.guestFallback}
                </strong>
              </p>

              <p className="mt-4 mb-3 text-xs font-medium" style={{ color: muted }}>
                {t.scratchHint}
              </p>

              <ScratchFoilCanvas
                coupleName={coupleName}
                subLabel={t.cordiallyInvited}
                goldColor={gold}
                roseColor={rose}
                titleFont={titleFont}
                onRevealed={() => {
                  setTimeout(() => setOpened(true), 450);
                }}
              />

              <button
                type="button"
                onClick={() => setOpened(true)}
                className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-full px-6 py-2 text-xs font-semibold text-white shadow-sm transition hover:brightness-105"
                style={{ backgroundColor: rose }}
              >
                {t.tapToReveal}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Responsive Invitation */}
      <main className="mx-auto min-h-screen w-full max-w-5xl bg-white shadow-[0_0_60px_rgba(54,36,42,0.08)]">
        {/* 2. Hero Cover & Couple Names */}
        <section
          className="relative overflow-hidden px-5 pb-14 pt-20 text-center"
          style={{ background: `linear-gradient(180deg, ${blush} 0%, ${ivory} 100%)` }}
        >
          <motion.div {...revealMotion} className="mx-auto max-w-xl">
            <ScratchLotusDivider color={gold} />
            <p className="mt-3 text-xs sm:text-sm font-semibold uppercase tracking-[0.2em]" style={{ color: rose }}>
              {t.eyebrow}
            </p>
            <h1
              className="mt-3 text-4xl sm:text-5xl leading-[1.45]"
              style={{ fontFamily: titleFont, color: espresso }}
            >
              {coupleName}
            </h1>

            {resolvedGuestName && (
              <p className="mt-2 text-sm font-medium" style={{ color: muted }}>
                {t.honoredGuest}: <strong style={{ color: rose }}>{resolvedGuestName}</strong>
              </p>
            )}

            {data.coverImageUrl && (
              <div
                className="mx-auto mt-7 w-60 overflow-hidden rounded-t-full border-2 bg-white p-1.5 shadow-lg"
                style={{ borderColor: gold }}
              >
                <img
                  src={data.coverImageUrl}
                  alt={coupleName}
                  loading="lazy"
                  className="aspect-[3/4] w-full rounded-t-full object-cover"
                />
              </div>
            )}

            <div
              className="mt-6 inline-flex items-center gap-2 rounded-full border bg-white px-5 py-2 text-sm font-semibold shadow-2xs"
              style={{ borderColor: `${gold}88`, color: espresso }}
            >
              <CalendarDays size={15} style={{ color: rose }} />
              <span>{formattedDate}</span>
            </div>

            {/* 5. Live Countdown */}
            {showCountdown && data.eventDate && (
              <div className="mx-auto mt-7 grid max-w-md grid-cols-4 gap-2.5">
                {[
                  { val: countdown.days, lbl: t.days },
                  { val: countdown.hours, lbl: t.hours },
                  { val: countdown.minutes, lbl: t.minutes },
                  { val: countdown.seconds, lbl: t.seconds },
                ].map((item) => (
                  <div
                    key={item.lbl}
                    className="rounded-xl border bg-white py-3 shadow-2xs"
                    style={{ borderColor: `${gold}77` }}
                  >
                    <p className="text-2xl sm:text-3xl font-bold tabular-nums" style={{ color: rose }}>
                      {String(item.val).padStart(2, "0")}
                    </p>
                    <p className="mt-0.5 text-xs" style={{ color: muted }}>
                      {item.lbl}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </section>

        {/* 3, 4 & 6. Couple, Parents & Ceremony Invitation */}
        <section className="px-5 py-14 text-center">
          <motion.div
            {...revealMotion}
            className="relative mx-auto max-w-2xl rounded-2xl border-2 bg-[#FFFDFB] p-6 shadow-xs sm:p-8"
            style={{ borderColor: `${gold}88` }}
          >
            <ScratchCorner position="top-left" color={gold} className="pointer-events-none absolute left-2 top-2" />
            <ScratchCorner position="top-right" color={gold} className="pointer-events-none absolute right-2 top-2" />
            <ScratchCorner position="bottom-left" color={gold} className="pointer-events-none absolute bottom-2 left-2" />
            <ScratchCorner position="bottom-right" color={gold} className="pointer-events-none absolute bottom-2 right-2" />

            <Sparkles size={18} className="mx-auto" style={{ color: gold }} />
            <p className="mt-2 text-base sm:text-lg font-bold" style={{ color: rose }}>
              {t.cordiallyInvited}
            </p>

            <div className="mt-6 grid grid-cols-2 gap-4 border-y py-5" style={{ borderColor: blush }}>
              <div>
                <p className="text-xs sm:text-sm font-semibold" style={{ color: rose }}>{t.brideLabel}</p>
                <p className="mt-1 text-xl sm:text-2xl font-bold" style={{ fontFamily: titleFont }}>
                  {brideName}
                </p>
                {brideParents && <p className="mt-1.5 text-xs sm:text-sm" style={{ color: muted }}>{brideParents}</p>}
              </div>
              <div>
                <p className="text-xs sm:text-sm font-semibold" style={{ color: rose }}>{t.groomLabel}</p>
                <p className="mt-1 text-xl sm:text-2xl font-bold" style={{ fontFamily: titleFont }}>
                  {groomName}
                </p>
                {groomParents && <p className="mt-1.5 text-xs sm:text-sm" style={{ color: muted }}>{groomParents}</p>}
              </div>
            </div>

            {introMessage && (
              <p className="mt-5 text-base sm:text-lg leading-[1.85]" style={{ color: espresso }}>
                {introMessage}
              </p>
            )}
          </motion.div>
        </section>

        {/* 7. Wedding Schedule */}
        {schedule.length > 0 && (
          <section className="px-5 py-14" style={{ backgroundColor: ivory }}>
            <motion.div {...revealMotion} className="mx-auto max-w-2xl">
              <p className="text-center text-base sm:text-lg font-bold" style={{ color: rose }}>
                {t.ceremonyEyebrow}
              </p>
              <ScratchLotusDivider color={gold} className="mt-2" />

              <div className="mt-7 space-y-3.5">
                {schedule.map((item, idx) => {
                  const title = isKm ? item.titleKm || item.titleEn : item.titleEn || item.titleKm;
                  const desc = isKm ? item.descKm || item.descEn : item.descEn || item.descKm;
                  return (
                    <div
                      key={`${item.time}-${idx}`}
                      className="rounded-xl border bg-white p-4 shadow-2xs"
                      style={{ borderColor: `${gold}66` }}
                    >
                      <div className="flex items-center gap-2 text-xs sm:text-sm font-bold" style={{ color: rose }}>
                        <Clock size={14} style={{ color: gold }} />
                        <span>{item.time}</span>
                      </div>
                      <p className="mt-1 text-base sm:text-lg font-bold">{title}</p>
                      {desc && <p className="mt-0.5 text-xs sm:text-sm" style={{ color: muted }}>{desc}</p>}
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </section>
        )}

        {/* 8. Venue & Google Maps */}
        <section className="px-5 py-14 text-center">
          <motion.div
            {...revealMotion}
            className="mx-auto max-w-3xl overflow-hidden rounded-2xl border bg-white shadow-sm"
            style={{ borderColor: `${gold}77` }}
          >
            <div className="p-6">
              <MapPin size={22} className="mx-auto" style={{ color: rose }} />
              <p className="mt-2 text-xs sm:text-sm font-bold uppercase tracking-[0.18em]" style={{ color: gold }}>
                {t.venueEyebrow}
              </p>
              <h3 className="mt-2 text-xl sm:text-2xl font-bold">{venueName}</h3>
              {venueAddress && <p className="mt-1.5 text-sm sm:text-base" style={{ color: muted }}>{venueAddress}</p>}
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold text-white transition hover:brightness-105"
                  style={{ backgroundColor: rose }}
                >
                  <span>{t.openMap}</span>
                  <ExternalLink size={14} />
                </a>
                <button
                  type="button"
                  onClick={handleCopyAddress}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full border px-5 py-2.5 text-sm font-semibold transition hover:bg-[#FDF8F5]"
                  style={{ borderColor: gold, color: espresso }}
                >
                  {copiedAddress ? <Check size={14} className="text-emerald-700" /> : <Copy size={14} />}
                  <span>{copiedAddress ? t.copiedAddress : t.copyAddress}</span>
                </button>
              </div>
            </div>
            <div className="h-72 w-full border-t sm:h-96" style={{ borderColor: blush }}>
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

        {/* 9. Couple Photo Gallery */}
        {showGallery && gallery.length > 0 && (
          <section className="px-5 pb-14">
            <motion.div {...revealMotion} className="mx-auto max-w-3xl">
              <p className="text-center text-base sm:text-lg font-bold" style={{ color: rose }}>
                {t.galleryEyebrow}
              </p>
              <ScratchLotusDivider color={gold} className="mt-2" />
              <div className="mt-7 grid grid-cols-2 gap-3.5 sm:gap-5">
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
                      className={`group relative overflow-hidden rounded-2xl border-2 bg-white p-1.5 text-left shadow-xs transition hover:shadow-md ${
                        spanFull ? "col-span-2" : ""
                      }`}
                      style={{ borderColor: `${gold}77` }}
                    >
                      <div className={`relative overflow-hidden rounded-xl ${spanFull ? "aspect-[16/9]" : "aspect-[4/4]"}`}>
                        <img
                          src={img.url}
                          alt={img.caption || `Scratch of Love photo ${i + 1}`}
                          loading="lazy"
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        />
                        <span className="pointer-events-none absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-black/45 text-white opacity-0 transition group-hover:opacity-100">
                          <ZoomIn size={14} />
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </section>
        )}

        {/* 11. RSVP & Guest Wishes */}
        {showRsvp && (
          <section className="px-5 pb-16">
            <motion.div
              {...revealMotion}
              className="mx-auto max-w-2xl rounded-2xl border bg-white p-6 shadow-xs sm:p-8"
              style={{ borderColor: `${gold}77` }}
            >
              <p className="text-center text-base sm:text-lg font-bold" style={{ color: rose }}>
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
                    style={{ borderColor: blush }}
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <select
                      value={rsvpForm.status}
                      onChange={(e) => setRsvpForm((f) => ({ ...f, status: e.target.value }))}
                      className="min-h-[44px] rounded-lg border px-3 py-2 text-sm outline-none"
                      style={{ borderColor: blush }}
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
                      style={{ borderColor: blush }}
                    />
                  </div>
                  <textarea
                    rows={3}
                    value={rsvpForm.message}
                    onChange={(e) => setRsvpForm((f) => ({ ...f, message: e.target.value }))}
                    placeholder={t.messagePlaceholder}
                    className="w-full rounded-lg border px-3.5 py-2 text-sm outline-none"
                    style={{ borderColor: blush }}
                  />
                  <button
                    type="submit"
                    disabled={rsvpSubmitting}
                    className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full text-sm font-semibold text-white transition hover:brightness-105 disabled:opacity-60"
                    style={{ backgroundColor: rose }}
                  >
                    <Send size={15} />
                    <span>{t.submitRsvp}</span>
                  </button>
                </form>
              )}

              {wishes.length > 0 && (
                <div className="mt-6 border-t pt-4" style={{ borderColor: blush }}>
                  <div className="space-y-2">
                    {wishes.slice(0, 4).map((w, idx) => (
                      <div
                        key={w.id || idx}
                        className="rounded-lg border px-3.5 py-2.5 text-left"
                        style={{ borderColor: blush, backgroundColor: ivory }}
                      >
                        <p className="text-xs font-bold" style={{ color: rose }}>
                          {w.guestName}
                        </p>
                        {w.message && <p className="mt-0.5 text-xs sm:text-sm" style={{ color: muted }}>{w.message}</p>}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          </section>
        )}

        {/* 13. Closing Thank-You */}
        <footer className="px-5 py-14 text-center" style={{ backgroundColor: blush }}>
          <Heart size={20} className="mx-auto" style={{ color: rose }} />
          <h3 className="mt-3 text-2xl font-bold" style={{ fontFamily: titleFont, color: espresso }}>
            {t.closingTitle}
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm" style={{ color: muted }}>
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
              className="max-h-[84vh] max-w-full rounded-xl border border-[#C9A46A]/50 object-contain"
              onClick={(e) => e.stopPropagation()}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <TemplateMusicPlayer
        musicUrl={musicUrl}
        autoplay={autoplayMusic && opened}
        opened={opened}
        primaryColor={rose}
        accentColor={gold}
      />
    </div>
  );
}

export default ScratchOfLoveTemplate;
