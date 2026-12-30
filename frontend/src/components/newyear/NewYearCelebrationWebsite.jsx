import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowDown, PartyPopper, RotateCcw, Star } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { getCategoryLabel, getNewYearTemplateById } from "../../config/newYear2027";
import FireworksCanvas from "./FireworksCanvas";
import Memories2026Section from "./Memories2026Section";
import SecretNewYearWish from "./SecretNewYearWish";

function NewYearCelebrationWebsite({
  templateId,
  greetingTitle = "",
  recipientName = "",
  senderName = "",
  wishesHeadline = "",
  message = "",
  language = "en",
  relationship = "everyone",
  textAlign = "center",
  photoUrl = "",
  customBackgroundUrl = "",
  memoriesEnabled = true,
  memories = [],
  memoryLayout = "",
  countdownEnabled = true,
  secretWishEnabled = true,
  secretWishMessage = "",
  onTriggerFireworks,
  compact = false,
}) {
  const prefersReduced = useReducedMotion();
  const template = getNewYearTemplateById(templateId);
  const { theme } = template;
  const isKm = language === "km";
  const isLight = template.id === "fresh-beginning";

  const displayFont = isKm
    ? template.fonts?.khmerDisplay || "'Moul', 'Noto Serif Khmer', serif"
    : "'Cormorant Garamond', 'Playfair Display', Georgia, serif";
  const bodyFont = isKm
    ? template.fonts?.khmerBody || "'Battambang', 'Kantumruy Pro', sans-serif"
    : undefined;

  const activeBg = customBackgroundUrl || template.backgroundImage;
  const displayTitle =
    greetingTitle.trim() || (isKm ? "សួស្តីឆ្នាំថ្មី" : "Happy New Year");
  const displayRecipient =
    recipientName.trim() || (isKm ? "មនុស្សពិសេស" : "Someone Special");
  const displaySender = senderName.trim() || (isKm ? "មិត្តរបស់អ្នក" : "Your Friend");
  const displayMessage =
    message.trim() ||
    (isKm
      ? "សូមឱ្យឆ្នាំថ្មី ២០២៧ នាំមកនូវសុភមង្គល សុខភាពល្អ ជោគជ័យ និងអនុស្សាវរីយ៍ដ៏ស្រស់ស្អាតជារៀងរហូត!"
      : "May 2027 bring you happiness, good health, success, and unforgettable memories. Thank you for being part of my journey.");
  const relLabel = getCategoryLabel(relationship, language);

  const [celebratingOpen, setCelebratingOpen] = useState(compact);
  const [transitionVeil, setTransitionVeil] = useState(false);
  const [btnSparkles, setBtnSparkles] = useState(0);
  const [countdownNum, setCountdownNum] = useState(null);
  const [resetKey, setResetKey] = useState(0);
  const countdownTimerRef = useRef(null);
  const showAllSections = compact || celebratingOpen;

  const handleResetToFirstVisit = () => {
    if (countdownTimerRef.current) {
      window.clearInterval(countdownTimerRef.current);
      countdownTimerRef.current = null;
    }
    setCountdownNum(null);
    setTransitionVeil(false);
    setCelebratingOpen(false);
    setResetKey((k) => k + 1);
    document.getElementById("ny-site-hero")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  useEffect(() => {
    return () => {
      if (countdownTimerRef.current) window.clearInterval(countdownTimerRef.current);
    };
  }, []);

  const finishCountdownAndReveal = () => {
    if (countdownTimerRef.current) {
      window.clearInterval(countdownTimerRef.current);
      countdownTimerRef.current = null;
    }
    setCountdownNum(null);
    if (!prefersReduced) {
      setTransitionVeil(true);
      window.setTimeout(() => setTransitionVeil(false), 750);
    }
    setCelebratingOpen(true);
    const targetId =
      memoriesEnabled && memories.length > 0
        ? "ny-site-memories"
        : "ny-site-final";
    window.setTimeout(() => {
      document.getElementById(targetId)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 240);
  };

  const handleStartCelebrate = () => {
    setBtnSparkles((k) => k + 1);
    if (onTriggerFireworks) {
      onTriggerFireworks();
    }

    if (prefersReduced || compact || celebratingOpen) {
      finishCountdownAndReveal();
      return;
    }

    let current = 5;
    setCountdownNum(current);
    if (countdownTimerRef.current) window.clearInterval(countdownTimerRef.current);
    countdownTimerRef.current = window.setInterval(() => {
      current -= 1;
      if (current <= 0) {
        finishCountdownAndReveal();
      } else {
        setCountdownNum(current);
      }
    }, 1000);
  };

  return (
    <div className="relative flex w-full flex-col gap-5 sm:gap-7">
      {/* 5-Second Cinematic Countdown Overlay (synced with 5s fireworks) */}
      <AnimatePresence>
        {countdownNum !== null && (
          <motion.div
            key="ny-5s-countdown-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-[54] flex flex-col items-center justify-center bg-black/58 px-6 text-center backdrop-blur-[4px]"
            role="status"
            aria-live="polite"
          >
            <div className="relative flex size-40 items-center justify-center sm:size-48">
              <svg className="absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 120 120">
                <circle
                  cx="60"
                  cy="60"
                  r="52"
                  fill="none"
                  stroke="rgba(255,255,255,0.16)"
                  strokeWidth="3.5"
                />
                <motion.circle
                  key={`ring-${countdownNum}`}
                  cx="60"
                  cy="60"
                  r="52"
                  fill="none"
                  stroke={theme.accent}
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeDasharray={326.7}
                  initial={{ strokeDashoffset: 0 }}
                  animate={{ strokeDashoffset: 326.7 }}
                  transition={{ duration: 1, ease: "linear" }}
                />
              </svg>

              <AnimatePresence mode="wait">
                <motion.span
                  key={countdownNum}
                  initial={{ scale: 0.45, opacity: 0, y: 12 }}
                  animate={{ scale: 1, opacity: 1, y: 0 }}
                  exit={{ scale: 1.5, opacity: 0 }}
                  transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                  className="font-display text-7xl font-extrabold leading-none drop-shadow-[0_0_28px_rgba(253,230,138,0.55)] sm:text-8xl"
                  style={{ color: theme.accent }}
                >
                  {countdownNum}
                </motion.span>
              </AnimatePresence>
            </div>

            <AnimatePresence mode="wait">
              <motion.p
                key={`msg-${countdownNum >= 4 ? "a" : countdownNum >= 2 ? "b" : "c"}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25 }}
                className={`mt-6 max-w-sm text-white/95 drop-shadow-sm ${
                  isKm ? "text-[17px] leading-[1.8]" : "text-base font-medium"
                }`}
                style={{ fontFamily: isKm ? bodyFont : undefined }}
              >
                {countdownNum >= 4
                  ? isKm
                    ? "ត្រៀមខ្លួនសម្រាប់អនុស្សាវរីយ៍ ២០២៦..."
                    : "Get ready for 2026 memories..."
                  : countdownNum >= 2
                    ? isKm
                      ? "គ្រប់ស្នាមញញឹម គ្រប់ពេលវេលា..."
                      : "Every smile, every moment..."
                    : isKm
                      ? "សួស្តីឆ្នាំថ្មី ២០២៧!"
                      : "Welcome 2027!"}
              </motion.p>
            </AnimatePresence>

            <button
              type="button"
              onClick={finishCountdownAndReveal}
              className="mt-7 rounded-full border border-white/25 bg-white/10 px-5 py-1.5 text-xs font-semibold text-white/85 backdrop-blur-sm transition hover:bg-white/20 hover:text-white"
            >
              {isKm ? "រំលង" : "Skip"}
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Subtle Golden Cinematic Transition Veil between Hero & 2026 Memories */}
      <AnimatePresence>
        {transitionVeil && !prefersReduced && (
          <motion.div
            key="golden-journey-veil"
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.52, 0] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.72, ease: "easeInOut" }}
            className="pointer-events-none fixed inset-0 z-[54]"
            style={{
              background:
                "radial-gradient(circle at 50% 55%, rgba(253,230,138,0.42), rgba(214,181,109,0.18) 45%, transparent 78%)",
            }}
          />
        )}
      </AnimatePresence>

      {/* SECTION 1: Welcome / Hero */}
      <motion.section
        id="ny-site-hero"
        initial={prefersReduced ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className={`relative flex w-full flex-col items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br text-center shadow-[0_24px_70px_rgba(0,0,0,0.28)] ${theme.gradient} ${
          compact
            ? "min-h-[460px] px-6 py-10 sm:px-9 sm:py-12"
            : "min-h-[540px] px-6 py-12 sm:min-h-[600px] sm:px-10 sm:py-14"
        }`}
        style={{ border: `1px solid ${theme.border}`, color: theme.text }}
      >
        {activeBg && (
          <img
            src={activeBg}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
          />
        )}
        {template.backgroundOverlay && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{ background: template.backgroundOverlay }}
          />
        )}
        <FireworksCanvas
          colors={theme.confettiColors}
          intensity="subtle"
          className="opacity-55"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-3 z-[5] rounded-xl sm:inset-5"
          style={{ border: `1px solid ${theme.border}`, opacity: 0.42 }}
        />

        <div className="relative z-10 mx-auto flex max-w-lg flex-col items-center">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 font-bold backdrop-blur-xs ${
              isKm ? "text-[13px]" : "text-[10px] uppercase tracking-[0.18em]"
            }`}
            style={{ backgroundColor: theme.badgeBg, color: theme.badgeText }}
          >
            <Star size={11} className="fill-current" />
            {relLabel}
          </span>

          <p
            className={`mt-5 drop-shadow-[0_2px_10px_rgba(0,0,0,0.3)] ${
              isKm ? "text-xl font-normal leading-[1.7] sm:text-3xl" : "text-2xl italic leading-tight sm:text-3xl"
            }`}
            style={{ fontFamily: displayFont, color: theme.accent }}
          >
            {displayTitle}
          </p>

          <h1
            className={`font-semibold leading-none tracking-[0.06em] drop-shadow-[0_2px_12px_rgba(0,0,0,0.26)] ${
              compact ? "text-5xl sm:text-6xl" : "text-6xl sm:text-7xl"
            }`}
            style={{
              fontFamily: "'Cormorant Garamond', 'Playfair Display', Georgia, serif",
              color: isLight ? theme.text : "#FFF9EF",
            }}
          >
            2027
          </h1>

          <div className="my-4 flex items-center justify-center gap-3">
            <span className="h-px w-12" style={{ background: theme.divider }} />
            <span className="size-1.5 rotate-45" style={{ backgroundColor: theme.accent }} />
            <span className="h-px w-12" style={{ background: theme.divider }} />
          </div>

          {photoUrl && (
            <div
              className="mb-4 overflow-hidden rounded-full p-1.5"
              style={{ border: `1px solid ${theme.border}`, backgroundColor: theme.accentSoft }}
            >
              <img
                src={photoUrl}
                alt={displayRecipient}
                className="h-28 w-28 rounded-full object-cover sm:h-32 sm:w-32"
              />
            </div>
          )}

          <p
            className={`font-semibold ${isKm ? "text-[13.5px]" : "text-[10.5px] uppercase tracking-[0.2em]"}`}
            style={{ color: theme.muted }}
          >
            {isKm ? "ជូនចំពោះ" : "Especially For"}
          </p>
          <p
            className={`mt-1 drop-shadow-[0_2px_8px_rgba(0,0,0,0.26)] ${
              isKm ? "text-xl font-normal leading-[1.65] sm:text-2xl" : "text-2xl font-semibold sm:text-3xl"
            }`}
            style={{ fontFamily: displayFont, color: theme.accent }}
          >
            {displayRecipient}
          </p>

          <p
            className={`mt-4 max-w-md whitespace-pre-line ${
              textAlign === "left"
                ? "text-left"
                : textAlign === "right"
                  ? "text-right"
                  : "text-center"
            } ${
              isKm
                ? "text-[15.5px] leading-[1.9] sm:text-[16.5px]"
                : "text-sm leading-relaxed sm:text-[15px]"
            }`}
            style={{ color: isLight ? theme.text : "#FFF9EF", opacity: 0.96, fontFamily: bodyFont }}
          >
            &ldquo;{displayMessage}&rdquo;
          </p>

          <div className="my-4 flex items-center justify-center gap-2">
            <span className="h-px w-10" style={{ background: theme.divider }} />
            <span className="size-1.5 rotate-45" style={{ backgroundColor: theme.accent }} />
            <span className="h-px w-10" style={{ background: theme.divider }} />
          </div>

          <p
            className={`font-semibold ${isKm ? "text-[13px]" : "text-[10px] uppercase tracking-[0.2em]"}`}
            style={{ color: theme.muted }}
          >
            {isKm ? "ដោយសេចក្តីស្រឡាញ់ពី" : "With love,"}
          </p>
          <p
            className={`mt-0.5 drop-shadow-[0_2px_8px_rgba(0,0,0,0.25)] ${
              isKm ? "text-lg font-normal leading-[1.6] sm:text-xl" : "text-xl font-semibold sm:text-2xl"
            }`}
            style={{ fontFamily: displayFont, color: theme.accent }}
          >
            {displaySender}
          </p>

          <div className="relative mt-5 inline-flex items-center justify-center">
            {/* Subtle Golden Sparkle Burst on Button Click */}
            {!prefersReduced && btnSparkles > 0 && (
              <span
                key={btnSparkles}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex items-center justify-center"
              >
                {[
                  { x: -46, y: -22 },
                  { x: 46, y: -22 },
                  { x: -58, y: 8 },
                  { x: 58, y: 8 },
                  { x: -24, y: -34 },
                  { x: 24, y: -34 },
                ].map((pt, i) => (
                  <motion.span
                    key={i}
                    className="absolute size-1.5 rounded-full bg-[#FDE68A] shadow-[0_0_8px_#FDE68A]"
                    initial={{ x: 0, y: 0, scale: 0.2, opacity: 1 }}
                    animate={{ x: pt.x, y: pt.y, scale: [0.6, 1.3, 0], opacity: [1, 0.9, 0] }}
                    transition={{ duration: 0.65, ease: "easeOut" }}
                  />
                ))}
              </span>
            )}

            <motion.button
              type="button"
              onClick={handleStartCelebrate}
              whileHover={prefersReduced ? undefined : { scale: 1.04, y: -1 }}
              whileTap={prefersReduced ? undefined : { scale: 0.94 }}
              className="relative inline-flex h-11 items-center gap-2 rounded-full px-6 text-xs font-bold shadow-[0_10px_28px_rgba(0,0,0,0.28)] transition sm:text-[13px]"
              style={{
                backgroundColor: theme.accent,
                color: isLight ? "#FFFFFF" : "#171412",
              }}
            >
              <span>{isKm ? "ចាប់ផ្តើមអបអរសាទរ" : "Let's Celebrate"}</span>
              <ArrowDown size={14} />
            </motion.button>
          </div>
        </div>
      </motion.section>

      <AnimatePresence>
        {showAllSections && (
          <motion.div
            key="ny-continuous-story"
            initial={prefersReduced || compact ? false : { opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="flex w-full flex-col gap-5 sm:gap-7"
          >

      {/* SECTION 2: 2026 Memories */}
      {memoriesEnabled && (
        <div id="ny-site-memories" className="scroll-mt-6">
          <Memories2026Section
            templateId={templateId}
            memories={memories}
            language={language}
            layoutOverride={memoryLayout}
            mode={compact ? "studio" : "fullscreen"}
          />
        </div>
      )}

      {/* SECTION 2.5: Interactive Secret New Year Wish */}
      {secretWishEnabled && (
        <SecretNewYearWish
          key={`secret-${resetKey}`}
          templateId={templateId}
          language={language}
          heroMessage={displayMessage}
          customMessage={secretWishMessage}
          onTriggerFireworks={onTriggerFireworks}
          mode={compact ? "studio" : "fullscreen"}
        />
      )}

      {/* SECTION 3: Final Celebration */}
      <motion.section
        id="ny-site-final"
        initial={prefersReduced ? false : { opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-40px" }}
        transition={{ duration: 0.45 }}
        className={`relative overflow-hidden rounded-2xl bg-gradient-to-br px-6 py-12 text-center shadow-[0_24px_60px_rgba(0,0,0,0.28)] sm:px-10 sm:py-16 ${theme.gradient}`}
        style={{ border: `1px solid ${theme.border}`, color: theme.text }}
      >
        <FireworksCanvas
          colors={theme.confettiColors}
          intensity="normal"
          className="opacity-70"
        />
        {activeBg && (
          <img
            src={activeBg}
            alt=""
            aria-hidden="true"
            loading="lazy"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-30"
          />
        )}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background: isLight
              ? "radial-gradient(circle at 50% 45%, rgba(255,252,245,0.82), rgba(236,245,240,0.92))"
              : "radial-gradient(circle at 50% 45%, rgba(12,10,16,0.42), rgba(8,6,12,0.72))",
          }}
        />

        <div className="relative z-10 mx-auto max-w-md">
          <h2
            className={`drop-shadow-[0_2px_10px_rgba(0,0,0,0.3)] ${
              isKm ? "text-2xl font-normal leading-[1.65] sm:text-3xl" : "text-3xl font-semibold sm:text-4xl"
            }`}
            style={{ fontFamily: displayFont, color: theme.accent }}
          >
            {isKm ? "សួស្តីឆ្នាំថ្មី ២០២៧!" : "Happy New Year 2027!"}
          </h2>
          <p
            className={`mt-2.5 opacity-90 ${isKm ? "text-[14.5px] leading-relaxed" : "text-sm"}`}
            style={{ color: theme.muted }}
          >
            {isKm
              ? "សូមអរគុណដែលបានក្លាយជាផ្នែកមួយនៃដំណើរដ៏ស្រស់ស្អាតក្នុងឆ្នាំ ២០២៦។"
              : "Wishing you peace, joy, and bright new beginnings every day of 2027."}
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
            {onTriggerFireworks && (
              <button
                type="button"
                onClick={onTriggerFireworks}
                className="inline-flex h-11 items-center gap-2 rounded-full px-6 text-xs font-bold shadow-lg transition hover:scale-105"
                style={{
                  backgroundColor: theme.accent,
                  color: isLight ? "#FFFFFF" : "#171412",
                }}
              >
                <PartyPopper size={16} />
                <span>{isKm ? "អបអរសាទរជាមួយកាំជ្រួច!" : "Celebrate with Fireworks!"}</span>
              </button>
            )}

            {!compact && (
              <button
                type="button"
                onClick={handleResetToFirstVisit}
                aria-label={isKm ? "ចាប់ផ្តើមមើលពីដំបូង" : "Replay from start"}
                title={isKm ? "ចាប់ផ្តើមមើលពីដំបូង" : "Replay from start"}
                className="inline-flex h-11 items-center gap-1.5 rounded-full border px-4 text-xs font-semibold backdrop-blur-xs transition hover:scale-105"
                style={{
                  borderColor: theme.border,
                  color: isLight ? theme.text : "#FFF9EF",
                  backgroundColor: isLight ? "rgba(255,255,255,0.65)" : "rgba(0,0,0,0.28)",
                }}
              >
                <RotateCcw size={14} />
                <span>{isKm ? "មើលពីដំបូង" : "Replay"}</span>
              </button>
            )}
          </div>

          <p
            className="mt-7 text-[9.5px] font-semibold uppercase tracking-[0.22em] opacity-65"
            style={{ color: theme.muted }}
          >
            Crafted with Likhit Digital · New Year 2027
          </p>
        </div>
      </motion.section>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default NewYearCelebrationWebsite;
