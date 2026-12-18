import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  BookOpen,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  ExternalLink,
  Heart,
  MapPin,
  QrCode,
  RotateCcw,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import TemplateMusicPlayer from "../shared/TemplateMusicPlayer";
import {
  CelebrationBurst,
  FloralCorner,
  GoldFoilDivider,
  GoldWaxSeal,
  GuestInviteBanner,
  ScallopedPortraitFrame,
  TrifoldAmbientBackground,
} from "./TrifoldDecorations";
import {
  CoupleMiniQuiz,
  FloatingWishLanterns,
  GoldenFireflies,
  GoldFoilScratchCard,
  TapSparkleLayer,
} from "./TrifoldInteractive";
import { sampleTrifoldCardData, TRIFOLD_COPY } from "./trifoldCardCopy";

function FlipUnit({ value, label }) {
  const padded = String(value).padStart(2, "0");
  return (
    <div className="flex flex-col items-center" style={{ perspective: "360px" }}>
      <motion.div
        key={padded}
        initial={{ rotateX: -24, scale: 0.97 }}
        animate={{ rotateX: 0, scale: 1 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="relative flex h-20 w-17 sm:h-24 sm:w-22 flex-col overflow-hidden rounded-xl border border-[#C6A66B]/70 bg-[#FAF6EE]/55 shadow-[0_10px_24px_rgba(47,53,46,0.1)]"
      >
        {/* Inner gold hairline */}
        <div className="pointer-events-none absolute inset-1 rounded-lg border border-[#C6A66B]/25" />

        {/* Top half */}
        <div className="h-1/2 w-full bg-[#FAF6EE]/70 border-b border-[#C6A66B]/40" />
        {/* Bottom half */}
        <div className="h-1/2 w-full bg-[#EFE6D4]/75 shadow-[inset_0_4px_8px_-4px_rgba(47,53,46,0.12)]" />

        {/* Gold hinge pins */}
        <span className="absolute left-0 top-1/2 h-2.5 w-1.5 -translate-y-1/2 rounded-r-full bg-gradient-to-b from-[#E6C98A] to-[#9E7B3B]" />
        <span className="absolute right-0 top-1/2 h-2.5 w-1.5 -translate-y-1/2 rounded-l-full bg-gradient-to-b from-[#E6C98A] to-[#9E7B3B]" />

        {/* Uniform lining numerals */}
        <span
          className="absolute inset-0 flex items-center justify-center text-3xl sm:text-4xl font-semibold text-[#2F352E] tracking-tight"
          style={{
            fontFamily: "'Playfair Display', Georgia, serif",
            fontVariantNumeric: "lining-nums tabular-nums",
          }}
        >
          {padded}
        </span>
      </motion.div>

      <span className="mt-2.5 rounded-full border border-[#C6A66B]/45 bg-[#FAF6EE]/65 px-3 py-0.5 text-[11px] font-semibold tracking-wider text-[#9E7B3B] uppercase">
        {label}
      </span>
    </div>
  );
}

function getCoupleInitials(groomName = "", brideName = "", coupleName = "") {
  const g = groomName.trim()[0];
  const b = brideName.trim()[0];
  if (g && b) return `${g.toUpperCase()}&${b.toUpperCase()}`;
  const parts = coupleName
    .split(/[&+]|\band\b/i)
    .map((s) => s.trim())
    .filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0].toUpperCase()}&${parts[1][0].toUpperCase()}`;
  }
  return "S&M";
}

function TrifoldCardTemplate({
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
  const merged = { ...sampleTrifoldCardData, ...data };
  const [lang, setLang] = useState(defaultLanguage);
  const [opened, setOpened] = useState(Boolean(embedded));
  const [openingPhase, setOpeningPhase] = useState("sealed");
  const [showCelebration, setShowCelebration] = useState(false);
  const [copiedAddress, setCopiedAddress] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState(-1);
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const prefersReduced = useReducedMotion();

  const t = TRIFOLD_COPY[lang] || TRIFOLD_COPY.en;
  const isKm = lang === "km";

  const resolvedGuestName = useMemo(() => {
    if (guestNameProp) return guestNameProp;
    if (typeof window === "undefined") return "";
    const params = new URLSearchParams(window.location.search);
    return params.get("guest")?.trim() || "";
  }, [guestNameProp]);

  const [localWishes, setLocalWishes] = useState(
    Array.isArray(merged.wishes) ? merged.wishes : []
  );
  const [rsvpForm, setRsvpForm] = useState({
    guestName: resolvedGuestName,
    guestCount: 1,
    status: "ATTENDING",
    message: "",
  });
  const [wishSticker, setWishSticker] = useState("💛");
  const [wishLanterns, setWishLanterns] = useState([]);
  const [rsvpSubmitting, setRsvpSubmitting] = useState(false);
  const [rsvpSuccess, setRsvpSuccess] = useState("");
  const [rsvpError, setRsvpError] = useState("");

  useEffect(() => {
    setLang(defaultLanguage);
  }, [defaultLanguage]);

  useEffect(() => {
    if (resolvedGuestName) {
      setRsvpForm((prev) => ({ ...prev, guestName: prev.guestName || resolvedGuestName }));
    }
  }, [resolvedGuestName]);

  useEffect(() => {
    if (!merged.eventDate) return undefined;
    const targetMs = new Date(merged.eventDate).getTime();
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
  }, [merged.eventDate]);

  useEffect(() => {
    if (opened && !embedded && typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [opened, embedded]);

  const handleOpenEnvelope = () => {
    if (openingPhase !== "sealed") return;
    if (prefersReduced) {
      setOpened(true);
      return;
    }
    setOpeningPhase("flap-open");
    setTimeout(() => {
      setOpeningPhase("card-fly");
    }, 850);
    setTimeout(() => {
      setOpened(true);
      setOpeningPhase("sealed");
      setShowCelebration(true);
    }, 2050);
  };

  useEffect(() => {
    if (!showCelebration) return undefined;
    const timer = setTimeout(() => setShowCelebration(false), 4800);
    return () => clearTimeout(timer);
  }, [showCelebration]);

  const coupleTitle = isKm
    ? merged.coupleKm || merged.coupleEn
    : merged.coupleEn || merged.coupleKm;

  const displayGuestName =
    resolvedGuestName || (isKm ? "លោក វិបុល និង ភរិយា" : "Mr. Vibol & Family");

  const groomName = isKm
    ? merged.groomNameKm || merged.groomNameEn || "កូនប្រុស"
    : merged.groomNameEn || merged.groomNameKm || "The Groom";

  const brideName = isKm
    ? merged.brideNameKm || merged.brideNameEn || "កូនស្រី"
    : merged.brideNameEn || merged.brideNameKm || "The Bride";

  const groomParents = isKm
    ? merged.groomParentsKm || merged.groomParentsEn
    : merged.groomParentsEn || merged.groomParentsKm;

  const brideParents = isKm
    ? merged.brideParentsKm || merged.brideParentsEn
    : merged.brideParentsEn || merged.brideParentsKm;

  const invitationMessage = isKm
    ? merged.messageKm || t.familiesInvite
    : merged.messageEn || t.familiesInvite;

  const formattedDate = useMemo(() => {
    if (isKm && merged.khmerDateKm) return merged.khmerDateKm;
    if (!isKm && merged.khmerDateEn) return merged.khmerDateEn;
    if (!merged.eventDate) return t.khmerDateFallback;
    const d = new Date(merged.eventDate);
    if (Number.isNaN(d.getTime())) return merged.eventDate;
    return d.toLocaleDateString(isKm ? "km-KH" : "en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  }, [isKm, merged.khmerDateKm, merged.khmerDateEn, merged.eventDate, t.khmerDateFallback]);

  const venueName = isKm
    ? merged.venueNameKm || merged.venueNameEn
    : merged.venueNameEn || merged.venueNameKm;

  const venueAddress = isKm
    ? merged.venueAddressKm || merged.venueAddressEn
    : merged.venueAddressEn || merged.venueAddressKm;

  const schedule = Array.isArray(merged.schedule) ? merged.schedule : [];
  const gallery = Array.isArray(merged.gallery) ? merged.gallery : [];
  const initials = getCoupleInitials(merged.groomNameEn, merged.brideNameEn, merged.coupleEn);

  const groomPortrait = merged.groomPortraitUrl || merged.coverImageUrl || gallery[0]?.url || "";
  const bridePortrait = merged.bridePortraitUrl || gallery[1]?.url || merged.coverImageUrl || "";

  const khqrUsd = merged.khqrUsdUrl || merged.khqrImageUrl || "";
  const khqrKhr = merged.khqrKhrUrl || "";

  const handleCopyAddress = async () => {
    const text = [venueName, venueAddress].filter(Boolean).join(", ");
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedAddress(true);
      setTimeout(() => setCopiedAddress(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  };

  const handleRsvpSubmit = async (e) => {
    e.preventDefault();
    setRsvpError("");
    setRsvpSuccess("");
    const trimmedName = rsvpForm.guestName.trim();
    if (!trimmedName) {
      setRsvpError(t.rsvpErrorName);
      return;
    }

    setRsvpSubmitting(true);
    try {
      if (typeof onSubmitRsvp === "function") {
        await onSubmitRsvp({
          guestName: trimmedName,
          status: rsvpForm.status,
          guestCount: Number(rsvpForm.guestCount) || 1,
          message: rsvpForm.message.trim(),
        });
      }
      if (rsvpForm.message.trim()) {
        const trimmedMsg = rsvpForm.message.trim();
        setLocalWishes((prev) => [
          {
            id: `local-${Date.now()}`,
            guestName: trimmedName,
            message: `${wishSticker} ${trimmedMsg}`,
            status: rsvpForm.status,
          },
          ...prev,
        ]);
        const lanternId = `lantern-${Date.now()}`;
        const leftPct = 20 + Math.floor(Math.random() * 60);
        setWishLanterns((prev) => [
          ...prev,
          {
            id: lanternId,
            guestName: trimmedName,
            message: trimmedMsg,
            sticker: wishSticker,
            left: leftPct,
          },
        ]);
        setTimeout(() => {
          setWishLanterns((prev) => prev.filter((l) => l.id !== lanternId));
        }, 6800);
      }
      setRsvpSuccess(t.rsvpSuccess);
      setRsvpForm((prev) => ({ ...prev, message: "" }));
    } catch (err) {
      setRsvpError(err?.message || "Failed to submit RSVP.");
    } finally {
      setRsvpSubmitting(false);
    }
  };

  return (
    <div
      className="relative min-h-screen overflow-x-clip bg-[#F4EFE4] text-[#2F352E]"
      style={{
        fontFamily: isKm
          ? "'Battambang', 'Noto Serif Khmer', sans-serif"
          : "'Cormorant Garamond', 'Plus Jakarta Sans', Georgia, serif",
      }}
    >
      <TrifoldAmbientBackground />

      {/* Floating Top-Right Controls: Language Switcher & Replay */}
      <div className="fixed right-4 top-4 z-40 flex items-center gap-2">
        {opened && !embedded ? (
          <button
            type="button"
            onClick={() => setOpened(false)}
            title={t.replayFold}
            aria-label={t.replayFold}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#C6A66B]/60 bg-[#FAF6EE]/95 text-[#9E7B3B] shadow-xs backdrop-blur-xs transition-colors hover:bg-[#F3ECDF] cursor-pointer"
          >
            <RotateCcw size={14} />
          </button>
        ) : null}

        <div className="inline-flex items-center rounded-full border border-[#C6A66B]/60 bg-[#FAF6EE]/95 p-0.5 shadow-xs backdrop-blur-xs">
          <button
            type="button"
            onClick={() => setLang("km")}
            className={`rounded-full px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
              isKm
                ? "bg-[#9E7B3B] text-[#FAF6EE]"
                : "text-[#5A6158] hover:text-[#2F352E]"
            }`}
          >
            ខ្មែរ
          </button>
          <button
            type="button"
            onClick={() => setLang("en")}
            className={`rounded-full px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
              !isKm
                ? "bg-[#9E7B3B] text-[#FAF6EE]"
                : "text-[#5A6158] hover:text-[#2F352E]"
            }`}
          >
            EN
          </button>
        </div>
      </div>

      {/* Music player */}
      {musicUrl ? (
        <TemplateMusicPlayer musicUrl={musicUrl} autoplay={autoplayMusic && opened} />
      ) : null}

      {/* Celebratory gold-foil petal & confetti burst on open */}
      <CelebrationBurst active={showCelebration} />
      <GoldenFireflies active={opened} />
      <TapSparkleLayer active={opened && !embedded} />
      <FloatingWishLanterns lanterns={wishLanterns} />

      {/* ENVELOPE + GOLD WAX SEAL OPENING SCREEN */}
      <AnimatePresence>
        {!opened ? (
          <motion.section
            key="envelope-gate"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.02 }}
            transition={{ duration: 0.7 }}
            className="relative z-30 flex min-h-screen flex-col items-center justify-center px-4 py-12"
            style={{ perspective: "1400px" }}
          >
            <div className="relative w-full max-w-md">
              {/* Envelope back & pocket container */}
              <motion.div
                animate={
                  openingPhase === "card-fly"
                    ? { y: 64, opacity: 0, scale: 0.95 }
                    : { y: 0, opacity: 1, scale: 1 }
                }
                transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
                className="relative rounded-2xl border border-[#C6A66B]/65 bg-[#FAF6EE]/40 shadow-[0_26px_65px_rgba(47,53,46,0.16)]"
              >
                {/* Cream invitation card inside the envelope that flies out slowly */}
                <motion.div
                  animate={
                    openingPhase === "card-fly"
                      ? { y: -135, scale: 1.04 }
                      : openingPhase === "flap-open"
                        ? { y: -16, scale: 1 }
                        : { y: 0, scale: 1 }
                  }
                  transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
                  className="relative z-10 m-3 rounded-xl border border-[#C6A66B]/60 bg-[#FAF6EE]/55 px-6 pt-24 pb-8 sm:px-8 sm:pt-28 sm:pb-10 text-center shadow-sm"
                >
                  <FloralCorner position="top-left" />
                  <FloralCorner position="top-right" />
                  <FloralCorner position="bottom-left" />
                  <FloralCorner position="bottom-right" />

                  <div className="relative z-10 flex flex-col items-center">
                    <span className="inline-block rounded-full border border-[#C6A66B]/50 bg-[#FAF6EE]/75 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#5A6158]">
                      {t.envelopeBadge}
                    </span>

                    <h1
                      className="mt-4 text-3xl sm:text-4xl font-semibold leading-relaxed text-[#9E7B3B]"
                      style={{
                        fontFamily: isKm
                          ? "'Moul', 'Noto Serif Khmer', serif"
                          : "'Cormorant Garamond', Georgia, serif",
                      }}
                    >
                      {coupleTitle}
                    </h1>

                    <p className="mt-1.5 text-xs sm:text-sm text-[#5A6158]">{formattedDate}</p>

                    {/* Ornate Gold Cartouche Guest Invitation Style */}
                    <div className="mt-4 w-full">
                      <GuestInviteBanner
                        title={t.dearGuest}
                        honorifics={t.guestHonorifics}
                        prefix={t.guestNamePrefix}
                        guestName={displayGuestName}
                        isKm={isKm}
                        compact
                      />
                    </div>

                    <GoldFoilDivider className="my-5" />

                    {/* Wax seal + slow fade */}
                    <motion.div
                      animate={
                        openingPhase !== "sealed"
                          ? { scale: 1.22, opacity: 0 }
                          : { scale: 1, opacity: 1 }
                      }
                      transition={{ duration: 0.65, ease: "easeOut" }}
                      className="relative"
                    >
                      <GoldWaxSeal
                        initials={initials}
                        onClick={handleOpenEnvelope}
                        label={t.openButton}
                      />
                    </motion.div>

                    <p className="mt-4 text-xs tracking-wide text-[#5A6158]">{t.tapToOpen}</p>
                  </div>
                </motion.div>

                {/* 3D Top Triangular Envelope Flap */}
                <motion.div
                  aria-hidden="true"
                  initial={false}
                  animate={
                    openingPhase === "sealed"
                      ? { rotateX: 0, opacity: 1 }
                      : { rotateX: -168, opacity: 0.28 }
                  }
                  transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                  style={{
                    transformOrigin: "top center",
                    clipPath: "polygon(0 0, 100% 0, 50% 100%)",
                  }}
                  className="pointer-events-none absolute inset-x-0 top-0 z-20 h-24 rounded-t-2xl bg-gradient-to-b from-[#EDE6D8]/95 via-[#F5EFE4]/90 to-[#E5DEC9]/90 shadow-[0_6px_16px_rgba(47,53,46,0.1)]"
                />
              </motion.div>
            </div>
          </motion.section>
        ) : null}
      </AnimatePresence>

      {/* MAIN UNFOLDED INVITATION */}
      {opened ? (
        <main className="relative z-10 mx-auto max-w-[660px] px-4 py-12 sm:px-10 sm:py-16 space-y-8 sm:space-y-14">
          {/* Surprise & Congratulation Ribbon */}
          {!embedded ? (
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: -14, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.9, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col items-center text-center"
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-[#C6A66B]/65 bg-[#FAF6EE]/70 px-4 py-1.5 text-xs font-semibold tracking-wider text-[#9E7B3B] shadow-xs">
                <Sparkles size={14} className="text-[#C6A66B]" />
                {t.congratsBadge}
                <Sparkles size={14} className="text-[#C6A66B]" />
              </span>
              <p className="mt-2 text-xs text-[#5A6158] italic">{t.surpriseQuote}</p>
            </motion.div>
          ) : null}

          {/* 1. BALANCED TRIFOLD CARD HERO: 2 Symmetrical Family Wings + Centered Couple Crest */}
          <motion.section
            id="trifold-card"
            initial={prefersReduced ? false : { opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.0, ease: [0.22, 1, 0.36, 1] }}
            aria-label={t.ceremonyBanner}
            className="relative scroll-mt-16"
            style={{ perspective: "1400px" }}
          >
            <div className="overflow-hidden rounded-2xl border border-[#C6A66B]/65 bg-[#FAF6EE]/30 shadow-[0_24px_60px_rgba(47,53,46,0.12)]">
              {/* TOP WINGS: 50/50 Symmetrical Groom's & Bride's Families */}
              <div className="grid grid-cols-1 sm:grid-cols-2 border-b border-[#C6A66B]/35">
                {/* LEFT WING: Groom's Family */}
                <motion.div
                  initial={prefersReduced ? false : { opacity: 0, rotateY: 28, x: 14 }}
                  animate={{ opacity: 1, rotateY: 0, x: 0 }}
                  transition={{ duration: 1.15, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  style={{ transformOrigin: "right center" }}
                  className="relative flex flex-col items-center justify-between border-b sm:border-b-0 sm:border-r border-[#C6A66B]/35 p-6 sm:p-7 text-center sm:shadow-[inset_-10px_0_18px_-14px_rgba(47,53,46,0.14)]"
                >
                  <FloralCorner position="top-left" className="scale-75 origin-top-left" />

                  <div className="flex flex-col items-center">
                    <span
                      className="text-xs sm:text-sm font-semibold tracking-wider text-[#9E7B3B]"
                      style={{
                        fontFamily: isKm
                          ? "'Noto Serif Khmer', 'Kantumruy Pro', serif"
                          : "'Cormorant Garamond', Georgia, serif",
                      }}
                    >
                      {t.leftPanelLabel}
                    </span>
                    <GoldFoilDivider className="my-2.5" />
                    <p
                      className="text-sm sm:text-base font-medium leading-loose text-[#5C4A2D]"
                      style={{
                        fontFamily: isKm
                          ? "'Noto Serif Khmer', 'Kantumruy Pro', serif"
                          : "'Cormorant Garamond', Georgia, serif",
                      }}
                    >
                      {groomParents}
                    </p>
                  </div>

                  <div className="mt-5 w-full max-w-[210px] rounded-xl border border-[#C6A66B]/45 bg-[#FAF6EE]/55 px-4 py-2.5">
                    <p className="text-[11px] font-medium uppercase tracking-widest text-[#9E7B3B]">
                      {t.groomLabel}
                    </p>
                    <p
                      className="mt-1 text-base sm:text-lg font-semibold text-[#9E7B3B]"
                      style={{
                        fontFamily: isKm
                          ? "'Noto Serif Khmer', 'Kantumruy Pro', serif"
                          : "'Cormorant Garamond', Georgia, serif",
                      }}
                    >
                      {groomName}
                    </p>
                  </div>
                </motion.div>

                {/* RIGHT WING: Bride's Family */}
                <motion.div
                  initial={prefersReduced ? false : { opacity: 0, rotateY: -28, x: -14 }}
                  animate={{ opacity: 1, rotateY: 0, x: 0 }}
                  transition={{ duration: 1.15, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  style={{ transformOrigin: "left center" }}
                  className="relative flex flex-col items-center justify-between p-6 sm:p-7 text-center sm:shadow-[inset_10px_0_18px_-14px_rgba(47,53,46,0.14)]"
                >
                  <FloralCorner position="top-right" className="scale-75 origin-top-right" />

                  <div className="flex flex-col items-center">
                    <span
                      className="text-xs sm:text-sm font-semibold tracking-wider text-[#9E7B3B]"
                      style={{
                        fontFamily: isKm
                          ? "'Noto Serif Khmer', 'Kantumruy Pro', serif"
                          : "'Cormorant Garamond', Georgia, serif",
                      }}
                    >
                      {t.rightPanelLabel}
                    </span>
                    <GoldFoilDivider className="my-2.5" />
                    <p
                      className="text-sm sm:text-base font-medium leading-loose text-[#5C4A2D]"
                      style={{
                        fontFamily: isKm
                          ? "'Noto Serif Khmer', 'Kantumruy Pro', serif"
                          : "'Cormorant Garamond', Georgia, serif",
                      }}
                    >
                      {brideParents}
                    </p>
                  </div>

                  <div className="mt-5 w-full max-w-[210px] rounded-xl border border-[#C6A66B]/45 bg-[#FAF6EE]/55 px-4 py-2.5">
                    <p className="text-[11px] font-medium uppercase tracking-widest text-[#9E7B3B]">
                      {t.brideLabel}
                    </p>
                    <p
                      className="mt-1 text-base sm:text-lg font-semibold text-[#9E7B3B]"
                      style={{
                        fontFamily: isKm
                          ? "'Noto Serif Khmer', 'Kantumruy Pro', serif"
                          : "'Cormorant Garamond', Georgia, serif",
                      }}
                    >
                      {brideName}
                    </p>
                  </div>
                </motion.div>
              </div>

              {/* CENTERPIECE PANEL: Wedding Crest, Couple Title & Invitation Message */}
              <motion.div
                initial={prefersReduced ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.85, delay: 0.35 }}
                className="relative flex flex-col items-center justify-center px-6 py-8 sm:px-10 sm:py-10 text-center"
              >
                <FloralCorner position="bottom-left" className="scale-75 origin-bottom-left" />
                <FloralCorner position="bottom-right" className="scale-75 origin-bottom-right" />

                <span
                  className="text-xs sm:text-sm font-semibold tracking-wider text-[#9E7B3B]"
                  style={{
                    fontFamily: isKm
                      ? "'Moul', 'Noto Serif Khmer', serif"
                      : "'Cormorant Garamond', Georgia, serif",
                  }}
                >
                  {t.ceremonyBanner}
                </span>

                <h1
                  className="mt-4 text-3xl sm:text-4xl font-semibold leading-relaxed text-[#9E7B3B]"
                  style={{
                    fontFamily: isKm
                      ? "'Moul', 'Noto Serif Khmer', serif"
                      : "'Cormorant Garamond', Georgia, serif",
                  }}
                >
                  {coupleTitle}
                </h1>

                {showCountdown ? (
                  <div
                    className="mt-2 inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-[#C6A66B]/45 bg-[#FAF6EE]/65 px-4 py-1 text-xs font-semibold text-[#9E7B3B] tabular-nums"
                    style={{ fontVariantNumeric: "lining-nums tabular-nums" }}
                  >
                    <span>{countdown.days} {t.days}</span>
                    <span className="opacity-50">•</span>
                    <span>{String(countdown.hours).padStart(2, "0")} {t.hours}</span>
                    <span className="opacity-50">•</span>
                    <span>{String(countdown.minutes).padStart(2, "0")} {t.minutes}</span>
                    <span className="opacity-50">•</span>
                    <span>{String(countdown.seconds).padStart(2, "0")} {t.seconds}</span>
                  </div>
                ) : null}

                <GoldFoilDivider className="my-4" />

                <p
                  className="max-w-lg text-sm sm:text-base leading-loose text-[#6B5A3E]"
                  style={{
                    fontFamily: isKm
                      ? "'Kantumruy Pro', 'Battambang', sans-serif"
                      : "'Cormorant Garamond', Georgia, serif",
                  }}
                >
                  {invitationMessage}
                </p>
              </motion.div>
            </div>
          </motion.section>

          {/* Traditional Khmer Guest Invitation Banner (Below Couple & Families) */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          >
            <GuestInviteBanner
              title={t.dearGuest}
              honorifics={t.guestHonorifics}
              prefix={t.guestNamePrefix}
              guestName={displayGuestName}
              isKm={isKm}
            />
          </motion.div>

          {/* 2. SCALLOPED PORTRAITS + DATE & TIME BELOW */}
          <motion.section
            initial={prefersReduced ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="relative rounded-2xl border border-[#C6A66B]/50 bg-[#FAF6EE]/30 p-7 sm:p-10 shadow-xs"
          >
            <FloralCorner position="top-left" />
            <FloralCorner position="bottom-right" />

            <div className="text-center">
              <h2
                className="text-2xl sm:text-3xl font-semibold text-[#9E7B3B]"
                style={{
                  fontFamily: isKm
                    ? "'Moul', 'Noto Serif Khmer', serif"
                    : "'Cormorant Garamond', Georgia, serif",
                }}
              >
                {t.portraitHeading}
              </h2>
              <GoldFoilDivider className="mt-3 mb-8" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-10 items-center justify-items-center">
              <motion.div
                initial={prefersReduced ? false : { opacity: 0, x: -18 }}
                whileInView={{ opacity: 1, x: 0 }}
                whileHover={prefersReduced ? undefined : { y: -6, scale: 1.02 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              >
                <ScallopedPortraitFrame
                  imageUrl={groomPortrait}
                  label={t.groomLabel}
                  name={groomName}
                  subName={groomParents}
                />
              </motion.div>
              <motion.div
                initial={prefersReduced ? false : { opacity: 0, x: 18 }}
                whileInView={{ opacity: 1, x: 0 }}
                whileHover={prefersReduced ? undefined : { y: -6, scale: 1.02 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.7, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
              >
                <ScallopedPortraitFrame
                  imageUrl={bridePortrait}
                  label={t.brideLabel}
                  name={brideName}
                  subName={brideParents}
                />
              </motion.div>
            </div>

            {/* Date & Time centered below the boy and girl */}
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="mt-9 border-t border-[#C6A66B]/30 pt-7 text-center"
            >
              <div className="inline-flex flex-col items-center gap-1.5 rounded-2xl border border-[#C6A66B]/45 bg-[#FAF6EE]/55 px-6 py-4 shadow-2xs">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#9E7B3B]">
                  <CalendarDays size={14} /> {t.dateHeading}
                </span>
                <p className="text-sm sm:text-base font-semibold text-[#2F352E]">
                  {formattedDate}
                </p>
                {merged.startTime ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C6A66B]/40 bg-[#F3ECDF]/70 px-3 py-0.5 text-xs font-medium text-[#5A6158]">
                    <Clock size={12} className="text-[#9E7B3B]" /> {merged.startTime}
                  </span>
                ) : null}
              </div>
            </motion.div>
          </motion.section>

          {/* 3. FLIP COUNTDOWN */}
          {showCountdown ? (
            <motion.section
              initial={prefersReduced ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.6 }}
              className="text-center"
            >
              <h2
                className="text-2xl sm:text-3xl font-semibold text-[#9E7B3B]"
                style={{
                  fontFamily: isKm
                    ? "'Moul', 'Noto Serif Khmer', serif"
                    : "'Cormorant Garamond', Georgia, serif",
                }}
              >
                {t.countdownHeading}
              </h2>
              <GoldFoilDivider className="mt-3 mb-8" />

              <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-6">
                <FlipUnit value={countdown.days} label={t.days} />
                <FlipUnit value={countdown.hours} label={t.hours} />
                <FlipUnit value={countdown.minutes} label={t.minutes} />
                <FlipUnit value={countdown.seconds} label={t.seconds} />
              </div>
            </motion.section>
          ) : null}

          {/* 4. GOLD-THREAD CEREMONY PROGRAMME */}
          {schedule.length > 0 ? (
            <motion.section
              id="trifold-programme"
              initial={prefersReduced ? false : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.65 }}
              className="relative scroll-mt-16 rounded-2xl border border-[#C6A66B]/55 bg-[#FAF6EE]/30 p-7 sm:p-12 shadow-xs"
            >
              <FloralCorner position="top-right" />
              <FloralCorner position="bottom-left" />

              <div className="text-center">
                <h2
                  className="text-2xl sm:text-3xl font-semibold text-[#9E7B3B]"
                  style={{
                    fontFamily: isKm
                      ? "'Moul', 'Noto Serif Khmer', serif"
                      : "'Cormorant Garamond', Georgia, serif",
                  }}
                >
                  {t.programmeHeading}
                </h2>
                <p className="mt-1.5 text-sm text-[#5A6158]">{t.programmeSub}</p>
                <GoldFoilDivider className="mt-3 mb-10" />
              </div>

              <div className="relative mx-auto max-w-xl">
                {/* Vertical gold thread drawing downward */}
                <motion.div
                  aria-hidden="true"
                  initial={prefersReduced ? false : { scaleY: 0 }}
                  whileInView={{ scaleY: 1 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 1.0, ease: [0.22, 1, 0.36, 1] }}
                  style={{ transformOrigin: "top center" }}
                  className="absolute left-5 sm:left-1/2 top-2 bottom-2 w-px -translate-x-1/2 bg-gradient-to-b from-transparent via-[#C6A66B] to-transparent"
                />

                <ul className="space-y-6">
                  {schedule.map((item, idx) => {
                    const itemTitle = isKm
                      ? item.titleKm || item.titleEn || item.title
                      : item.titleEn || item.titleKm || item.title;
                    return (
                      <motion.li
                        key={`${item.time}-${idx}`}
                        initial={prefersReduced ? false : { opacity: 0, y: 14 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.3 }}
                        transition={{ duration: 0.65, delay: idx * 0.14, ease: "easeOut" }}
                        className="relative flex items-start gap-5 pl-12 sm:pl-0 sm:grid sm:grid-cols-2 sm:gap-8"
                      >
                        {/* Gold thread knot */}
                        <span
                          aria-hidden="true"
                          className="absolute left-5 sm:left-1/2 top-3 h-3 w-3 -translate-x-1/2 rounded-full border-2 border-[#FAF6EE] bg-[#C6A66B] shadow-xs"
                        />
                        <div className="sm:text-right sm:pr-4">
                          <span className="inline-block rounded-full border border-[#C6A66B]/50 bg-[#F3ECDF] px-3 py-1 text-xs font-semibold text-[#9E7B3B]">
                            {item.time}
                          </span>
                        </div>
                        <div className="sm:pl-4 pt-0.5">
                          <p className="text-base font-medium text-[#2F352E]">{itemTitle}</p>
                        </div>
                      </motion.li>
                    );
                  })}
                </ul>
              </div>
            </motion.section>
          ) : null}

          {/* 5. VENUE & KHQR */}
          <section id="trifold-venue" className="grid grid-cols-1 gap-6 md:grid-cols-2 scroll-mt-16">
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 26, scale: 0.98 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="relative flex flex-col justify-between rounded-2xl border border-[#C6A66B]/55 bg-[#FAF6EE]/30 p-7 sm:p-9 shadow-xs"
            >
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#9E7B3B]">
                  <MapPin size={15} /> {t.venueHeading}
                </div>
                <h3
                  className="mt-3 text-2xl font-semibold text-[#2F352E]"
                  style={{
                    fontFamily: isKm
                      ? "'Noto Serif Khmer', 'Battambang', serif"
                      : "'Cormorant Garamond', Georgia, serif",
                  }}
                >
                  {venueName}
                </h3>
                {venueAddress ? (
                  <p className="mt-2 text-sm leading-relaxed text-[#5A6158]">{venueAddress}</p>
                ) : null}
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                {venueAddress ? (
                  <button
                    type="button"
                    onClick={handleCopyAddress}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#C6A66B] bg-[#FAF6EE]/70 px-4 py-2 text-xs font-semibold text-[#2F352E] transition-colors hover:bg-[#F3ECDF] cursor-pointer"
                  >
                    {copiedAddress ? <Check size={14} className="text-[#9E7B3B]" /> : <Copy size={14} />}
                    {copiedAddress ? t.copied : t.copyAddress}
                  </button>
                ) : null}

                {merged.mapUrl ? (
                  <a
                    href={merged.mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#9E7B3B] px-4 py-2 text-xs font-semibold text-[#FAF6EE] transition-colors hover:bg-[#876730]"
                  >
                    <ExternalLink size={14} />
                    {t.openMap}
                  </a>
                ) : null}
              </div>
            </motion.div>

            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 26, scale: 0.98 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.7, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
              className="relative flex flex-col items-center justify-center rounded-2xl border border-[#C6A66B]/55 bg-[#FAF6EE]/30 p-7 sm:p-9 text-center shadow-xs"
            >
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#9E7B3B]">
                <QrCode size={15} /> {t.khqrHeading}
              </div>
              <p className="mt-2 max-w-xs text-sm text-[#5A6158]">{t.khqrNote}</p>

              <GoldFoilScratchCard hint={t.scratchHint} revealLabel={t.scratchRevealBtn}>
                {khqrUsd || khqrKhr ? (
                  <div className="flex flex-wrap items-center justify-center gap-4">
                    {khqrUsd ? (
                      <div className="rounded-lg bg-white p-1.5">
                        <img src={khqrUsd} alt="KHQR USD" className="h-32 w-32 object-contain" />
                        <span className="mt-1 block text-[11px] font-semibold text-[#5A6158]">USD</span>
                      </div>
                    ) : null}
                    {khqrKhr ? (
                      <div className="rounded-lg bg-white p-1.5">
                        <img src={khqrKhr} alt="KHQR KHR" className="h-32 w-32 object-contain" />
                        <span className="mt-1 block text-[11px] font-semibold text-[#5A6158]">KHR</span>
                      </div>
                    ) : null}
                  </div>
                ) : (
                  <div className="flex h-32 w-32 flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed border-[#C6A66B]/60 bg-[#FAF6EE]/60 text-[#9E7B3B]">
                    <QrCode size={42} strokeWidth={1.3} />
                    <span className="text-[11px] font-semibold">KHQR</span>
                  </div>
                )}
              </GoldFoilScratchCard>
            </motion.div>
          </section>

          {/* 6. PHOTO GALLERY */}
          {showGallery && gallery.length > 0 ? (
            <motion.section
              initial={prefersReduced ? false : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="relative rounded-2xl border border-[#C6A66B]/55 bg-[#FAF6EE]/30 p-6 sm:p-8 shadow-xs"
            >
              <FloralCorner position="top-left" className="scale-75 origin-top-left" />
              <FloralCorner position="bottom-right" className="scale-75 origin-bottom-right" />

              <div className="text-center">
                <h2
                  className="text-2xl sm:text-3xl font-semibold text-[#9E7B3B]"
                  style={{
                    fontFamily: isKm
                      ? "'Moul', 'Noto Serif Khmer', serif"
                      : "'Cormorant Garamond', Georgia, serif",
                  }}
                >
                  {t.galleryHeading}
                </h2>
                <GoldFoilDivider className="mt-3 mb-7" />
              </div>

              <div className="grid grid-cols-2 gap-3.5 sm:gap-4">
                {gallery.map((photo, idx) => {
                  const isWide =
                    idx === 0 || (idx === gallery.length - 1 && gallery.length % 2 === 0);
                  return (
                    <motion.button
                      key={photo.id || idx}
                      type="button"
                      initial={prefersReduced ? false : { opacity: 0, y: 20, scale: 0.97 }}
                      whileInView={{ opacity: 1, y: 0, scale: 1 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ duration: 0.55, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
                      onClick={() => setLightboxIdx(idx)}
                      className={`group relative overflow-hidden rounded-2xl border border-[#C6A66B]/60 bg-[#FAF6EE]/50 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md cursor-pointer ${
                        isWide ? "col-span-2 aspect-[16/10]" : "col-span-1 aspect-[4/5]"
                      }`}
                    >
                      <img
                        src={photo.url}
                        alt={photo.caption || `Gallery ${idx + 1}`}
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                        loading="lazy"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                      />
                      {photo.caption ? (
                        <span className="pointer-events-none absolute bottom-3 left-3 right-3 truncate text-left text-xs font-medium text-[#FAF6EE] opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                          {photo.caption}
                        </span>
                      ) : null}
                    </motion.button>
                  );
                })}
              </div>
            </motion.section>
          ) : null}

          {/* 7. RSVP & WISHES */}
          {showRsvp ? (
            <motion.section
              id="trifold-rsvp"
              initial={prefersReduced ? false : { opacity: 0, y: 28, scale: 0.98 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              className="relative scroll-mt-16 rounded-2xl border border-[#C6A66B]/55 bg-[#FAF6EE]/30 p-7 sm:p-12 shadow-xs"
            >
              <FloralCorner position="top-left" />
              <FloralCorner position="bottom-right" />

              <div className="mx-auto max-w-xl">
                <div className="text-center">
                  <h2
                    className="text-2xl sm:text-3xl font-semibold text-[#9E7B3B]"
                    style={{
                      fontFamily: isKm
                        ? "'Moul', 'Noto Serif Khmer', serif"
                        : "'Cormorant Garamond', Georgia, serif",
                    }}
                  >
                    {t.rsvpHeading}
                  </h2>
                  <p className="mt-2 text-sm text-[#5A6158]">{t.rsvpSub}</p>
                  <GoldFoilDivider className="mt-3 mb-8" />
                </div>

                <form onSubmit={handleRsvpSubmit} className="space-y-4">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#5A6158]">
                      {t.nameLabel}
                    </label>
                    <input
                      type="text"
                      value={rsvpForm.guestName}
                      onChange={(e) =>
                        setRsvpForm((prev) => ({ ...prev, guestName: e.target.value }))
                      }
                      placeholder={t.namePlaceholder}
                      className="w-full rounded-xl border border-[#C6A66B]/55 bg-white/85 px-4 py-2.5 text-sm text-[#2F352E] outline-none focus:border-[#9E7B3B]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="sm:col-span-2">
                      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#5A6158]">
                        {t.statusLabel}
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setRsvpForm((prev) => ({ ...prev, status: "ATTENDING" }))
                          }
                          className={`rounded-xl border px-3 py-2.5 text-xs font-semibold transition-all cursor-pointer ${
                            rsvpForm.status === "ATTENDING"
                              ? "border-[#9E7B3B] bg-[#9E7B3B] text-[#FAF6EE] shadow-xs"
                              : "border-[#C6A66B]/55 bg-white/75 text-[#2F352E] hover:bg-[#FAF6EE]"
                          }`}
                        >
                          {t.attending}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setRsvpForm((prev) => ({ ...prev, status: "NOT_ATTENDING" }))
                          }
                          className={`rounded-xl border px-3 py-2.5 text-xs font-semibold transition-all cursor-pointer ${
                            rsvpForm.status === "NOT_ATTENDING"
                              ? "border-[#5A6158] bg-[#5A6158] text-[#FAF6EE] shadow-xs"
                              : "border-[#C6A66B]/55 bg-white/75 text-[#2F352E] hover:bg-[#FAF6EE]"
                          }`}
                        >
                          {t.notAttending}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#5A6158]">
                        {t.guestsLabel}
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={20}
                        value={rsvpForm.guestCount}
                        onChange={(e) =>
                          setRsvpForm((prev) => ({ ...prev, guestCount: e.target.value }))
                        }
                        className="w-full rounded-xl border border-[#C6A66B]/55 bg-white/85 px-4 py-2.5 text-sm text-[#2F352E] outline-none focus:border-[#9E7B3B]"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                      <label className="text-xs font-semibold uppercase tracking-wider text-[#5A6158]">
                        {t.wishLabel}
                      </label>
                      <div className="flex items-center gap-1.5" aria-label={t.stickerLabel}>
                        {["🌸", "💛", "🥂", "🎉"].map((emoji) => (
                          <button
                            key={emoji}
                            type="button"
                            onClick={() => setWishSticker(emoji)}
                            className={`flex h-7 w-7 items-center justify-center rounded-full border text-sm transition-transform cursor-pointer ${
                              wishSticker === emoji
                                ? "scale-110 border-[#9E7B3B] bg-[#FAF6EE] shadow-xs"
                                : "border-[#C6A66B]/40 bg-white/60 hover:scale-105"
                            }`}
                          >
                            {emoji}
                          </button>
                        ))}
                      </div>
                    </div>
                    <textarea
                      rows={3}
                      value={rsvpForm.message}
                      onChange={(e) =>
                        setRsvpForm((prev) => ({ ...prev, message: e.target.value }))
                      }
                      placeholder={t.wishPlaceholder}
                      className="w-full rounded-xl border border-[#C6A66B]/55 bg-white/85 px-4 py-2.5 text-sm text-[#2F352E] outline-none focus:border-[#9E7B3B]"
                    />
                  </div>

                  {rsvpError ? (
                    <p className="text-xs font-medium text-red-700">{rsvpError}</p>
                  ) : null}
                  {rsvpSuccess ? (
                    <p className="rounded-xl border border-emerald-700/20 bg-emerald-50/90 px-3.5 py-2 text-xs font-medium text-emerald-800">
                      {rsvpSuccess}
                    </p>
                  ) : null}

                  <button
                    type="submit"
                    disabled={rsvpSubmitting}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#9E7B3B] px-6 py-3 text-sm font-semibold text-[#FAF6EE] shadow-sm transition-colors hover:bg-[#876730] disabled:opacity-60 cursor-pointer"
                  >
                    <Send size={15} />
                    {rsvpSubmitting ? t.submitting : t.submitRsvp}
                  </button>
                </form>

                {localWishes.length > 0 ? (
                  <div className="mt-10 border-t border-[#C6A66B]/30 pt-7">
                    <h3 className="mb-4 flex items-center justify-center gap-2 text-sm font-semibold uppercase tracking-widest text-[#9E7B3B]">
                      <Heart size={14} /> {t.wishesTitle}
                    </h3>
                    <div className="space-y-3">
                      {localWishes.map((w, idx) => (
                        <div
                          key={w.id || idx}
                          className="rounded-xl border border-[#C6A66B]/35 bg-[#FAF6EE]/55 px-4 py-3"
                        >
                          <p className="text-xs font-semibold text-[#9E7B3B]">{w.guestName}</p>
                          <p className="mt-1 text-sm text-[#2F352E]">{w.message}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>
            </motion.section>
          ) : null}

          {/* 8. FUN COUPLE MINI-QUIZ */}
          <CoupleMiniQuiz
            title={t.quizTitle}
            subtitle={t.quizSub}
            scoreLabel={t.quizScore}
            correctText={t.quizCorrect}
            wrongText={t.quizWrong}
            items={t.quizItems}
            isKm={isKm}
          />

          {/* FOOTER */}
          <footer className="pb-20 sm:pb-16 text-center">
            <GoldFoilDivider className="mb-4" />
            <p className="text-sm text-[#5A6158]">{t.footerNote}</p>
            <p
              className="mt-2 text-xl font-semibold text-[#9E7B3B]"
              style={{
                fontFamily: isKm
                  ? "'Moul', 'Noto Serif Khmer', serif"
                  : "'Cormorant Garamond', Georgia, serif",
              }}
            >
              {coupleTitle}
            </p>
          </footer>
        </main>
      ) : null}

      {/* FLOATING ICON-ONLY QUICK-JUMP BAR */}
      {opened && !embedded ? (
        <nav
          aria-label="Quick navigation"
          className="fixed bottom-4 left-1/2 z-40 -translate-x-1/2 flex items-center gap-1.5 rounded-full border border-[#C6A66B]/65 bg-[#FAF6EE]/90 px-2.5 py-1.5 shadow-[0_8px_28px_rgba(47,53,46,0.16)] backdrop-blur-md"
        >
          <a
            href="#trifold-card"
            title={isKm ? "ធៀបការ" : "Card"}
            aria-label={isKm ? "ធៀបការ" : "Card"}
            className="flex h-9 w-9 items-center justify-center rounded-full text-[#2F352E] transition-colors hover:bg-[#9E7B3B]/15 hover:text-[#9E7B3B]"
          >
            <BookOpen size={17} />
          </a>
          {schedule.length > 0 ? (
            <a
              href="#trifold-programme"
              title={isKm ? "កម្មវិធី" : "Programme"}
              aria-label={isKm ? "កម្មវិធី" : "Programme"}
              className="flex h-9 w-9 items-center justify-center rounded-full text-[#2F352E] transition-colors hover:bg-[#9E7B3B]/15 hover:text-[#9E7B3B]"
            >
              <Clock size={17} />
            </a>
          ) : null}
          <a
            href="#trifold-venue"
            title={isKm ? "ទីតាំង" : "Venue"}
            aria-label={isKm ? "ទីតាំង" : "Venue"}
            className="flex h-9 w-9 items-center justify-center rounded-full text-[#2F352E] transition-colors hover:bg-[#9E7B3B]/15 hover:text-[#9E7B3B]"
          >
            <MapPin size={17} />
          </a>
          {showRsvp ? (
            <a
              href="#trifold-rsvp"
              title="RSVP"
              aria-label="RSVP"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[#9E7B3B] text-[#FAF6EE] transition-colors hover:bg-[#876730]"
            >
              <Send size={16} />
            </a>
          ) : null}
        </nav>
      ) : null}

      {/* GALLERY LIGHTBOX */}
      {lightboxIdx >= 0 && gallery[lightboxIdx] ? (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
          onClick={() => setLightboxIdx(-1)}
        >
          <button
            type="button"
            aria-label="Close"
            onClick={() => setLightboxIdx(-1)}
            className="absolute right-4 top-4 rounded-full bg-white/10 p-2 text-white hover:bg-white/20 cursor-pointer"
          >
            <X size={20} />
          </button>

          {gallery.length > 1 ? (
            <>
              <button
                type="button"
                aria-label="Previous photo"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIdx((lightboxIdx - 1 + gallery.length) % gallery.length);
                }}
                className="absolute left-3 sm:left-6 rounded-full bg-white/15 p-2.5 text-white hover:bg-white/25 cursor-pointer"
              >
                <ChevronLeft size={22} />
              </button>
              <button
                type="button"
                aria-label="Next photo"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIdx((lightboxIdx + 1) % gallery.length);
                }}
                className="absolute right-3 sm:right-6 rounded-full bg-white/15 p-2.5 text-white hover:bg-white/25 cursor-pointer"
              >
                <ChevronRight size={22} />
              </button>
            </>
          ) : null}

          <img
            src={gallery[lightboxIdx].url}
            alt={gallery[lightboxIdx].caption || "Photo"}
            className="max-h-[85vh] max-w-full rounded-xl border border-[#C6A66B]/60 object-contain shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      ) : null}
    </div>
  );
}

export default TrifoldCardTemplate;
