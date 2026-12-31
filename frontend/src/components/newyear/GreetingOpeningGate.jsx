import { motion, useReducedMotion } from "framer-motion";
import { useState } from "react";
import { getNewYearTemplateById } from "../../config/newYear2027";

function GreetingOpeningGate({
  templateId,
  recipientName,
  senderName,
  language = "km",
  customBgUrl = "",
  onOpen,
}) {
  const prefersReduced = useReducedMotion();
  const [openingGift, setOpeningGift] = useState(false);

  const template = getNewYearTemplateById(templateId);
  const { theme, animation = {} } = template;
  const isLight = template.id === "fresh-beginning";
  const isKm = language === "km";
  const giftColors = animation.giftColors || {
    primary: "#991B1B",
    primaryLid: "#B91C1C",
    secondary: "#D6B56D",
    secondaryLid: "#E5C982",
    ribbon: "#D6B56D",
  };
  const confettiPalette =
    Array.isArray(theme.confettiColors) && theme.confettiColors.length > 0
      ? theme.confettiColors
      : ["#D6B56D", "#F4E2B0", "#FFFFFF", "#C69C47"];

  const displayFont = isKm
    ? template.fonts?.khmerDisplay || "'Moul', 'Noto Serif Khmer', serif"
    : "'Cormorant Garamond', 'Playfair Display', Georgia, serif";
  const bodyFont = isKm
    ? template.fonts?.khmerBody || "'Battambang', 'Kantumruy Pro', sans-serif"
    : undefined;
  const ctaTextColor = isLight ? "#FFFFFF" : "#1F1418";

  const handleClickOpen = () => {
    if (openingGift) return;
    setOpeningGift(true);
    window.setTimeout(() => {
      onOpen?.();
    }, prefersReduced ? 50 : 520);
  };

  return (
    <div className="relative flex min-h-[calc(100vh-4rem)] w-full flex-col items-center justify-center px-4 py-10">
      {/* Background artwork & template-matched atmosphere */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 bg-gradient-to-br ${theme.gradient}`}
      />
      {(customBgUrl || template.backgroundImage) && (
        <img
          src={customBgUrl || template.backgroundImage}
          alt=""
          aria-hidden="true"
          className={`pointer-events-none fixed inset-0 h-full w-full object-cover object-center ${
            isLight ? "opacity-55" : "opacity-45"
          }`}
        />
      )}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            template.backgroundOverlay ||
            (isLight
              ? "radial-gradient(circle at 50% 45%, rgba(255,252,245,0.45), rgba(236,245,240,0.72))"
              : "radial-gradient(circle at 50% 35%, rgba(16,14,18,0.42), rgba(10,10,14,0.82))"),
        }}
      />

      {/* Gift Card */}
      <div className="relative z-10 flex w-full max-w-[400px] flex-col items-center">
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 18, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className={`relative w-full overflow-hidden rounded-3xl bg-gradient-to-br px-7 py-9 text-center shadow-[0_28px_72px_rgba(0,0,0,0.38)] backdrop-blur-md sm:px-9 sm:py-11 ${theme.gradient}`}
          style={{ border: `1px solid ${theme.border}`, color: theme.text }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-2.5 rounded-2xl"
            style={{ border: `1px solid ${theme.border}`, opacity: 0.55 }}
          />

          {/* Animated Template-Matched Gift Box */}
          <div className="relative mx-auto flex h-28 w-32 items-center justify-center">
            {!prefersReduced && (
              <motion.span
                aria-hidden="true"
                animate={{ scale: [0.92, 1.24, 0.92], opacity: [0.42, 0.12, 0.42] }}
                transition={{ duration: 2.3, repeat: Infinity, ease: "easeInOut" }}
                className="pointer-events-none absolute size-24 rounded-full blur-md"
                style={{ backgroundColor: theme.accentSoft }}
              />
            )}

            {!prefersReduced && openingGift && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex items-center justify-center"
              >
                {[
                  { x: -46, y: -30 },
                  { x: 46, y: -30 },
                  { x: -58, y: 0 },
                  { x: 58, y: 0 },
                  { x: 0, y: -46 },
                  { x: -24, y: -38 },
                  { x: 24, y: -38 },
                ].map((pt, i) => (
                  <motion.span
                    key={i}
                    className="absolute size-2 rounded-full"
                    style={{
                      backgroundColor: confettiPalette[i % confettiPalette.length],
                      boxShadow: `0 0 10px ${theme.accent}`,
                    }}
                    initial={{ x: 0, y: 0, scale: 0.3, opacity: 1 }}
                    animate={{ x: pt.x, y: pt.y, scale: [0.6, 1.35, 0], opacity: [1, 0.95, 0] }}
                    transition={{ duration: 0.52, ease: "easeOut" }}
                  />
                ))}
              </span>
            )}

            <motion.button
              type="button"
              onClick={handleClickOpen}
              aria-label={isKm ? "បើកកាតជូនពរ" : "Open greeting"}
              animate={
                prefersReduced
                  ? undefined
                  : openingGift
                    ? { scale: [1, 1.12, 0.96] }
                    : { y: [0, -5, 0], rotate: [0, -4, 4, -3, 3, 0] }
              }
              transition={
                prefersReduced
                  ? undefined
                  : openingGift
                    ? { duration: 0.45 }
                    : { duration: 2.8, repeat: Infinity, repeatDelay: 0.5, ease: "easeInOut" }
              }
              whileHover={prefersReduced ? undefined : { scale: 1.08 }}
              whileTap={prefersReduced ? undefined : { scale: 0.94 }}
              className="relative cursor-pointer focus:outline-none"
            >
              <svg viewBox="0 0 120 120" className="h-24 w-24 drop-shadow-[0_14px_24px_rgba(0,0,0,0.34)]">
                <rect x="20" y="52" width="80" height="54" rx="8" fill="#FFF8EE" />
                <rect x="20" y="52" width="80" height="54" rx="8" fill="none" stroke={giftColors.ribbon} strokeWidth="2.5" />
                <rect x="53" y="52" width="14" height="54" fill={giftColors.primary} />
                <rect x="20" y="74" width="80" height="9" fill={giftColors.ribbon} fillOpacity="0.9" />
                <motion.g
                  animate={
                    prefersReduced
                      ? undefined
                      : openingGift
                        ? { y: -28, rotate: -14, opacity: 0.2 }
                        : { y: 0, rotate: 0, opacity: 1 }
                  }
                  style={{ originX: "60px", originY: "42px" }}
                  transition={{ duration: 0.48, ease: "easeOut" }}
                >
                  <rect x="14" y="34" width="92" height="20" rx="6" fill={giftColors.primaryLid} stroke={giftColors.ribbon} strokeWidth="2" />
                  <rect x="53" y="34" width="14" height="20" fill={giftColors.secondary} />
                  <path
                    d="M60 34 C44 12, 26 18, 34 32 C39 38, 52 36, 60 34 Z"
                    fill={giftColors.secondaryLid}
                    stroke={giftColors.ribbon}
                    strokeWidth="1.5"
                  />
                  <path
                    d="M60 34 C76 12, 94 18, 86 32 C81 38, 68 36, 60 34 Z"
                    fill={giftColors.secondaryLid}
                    stroke={giftColors.ribbon}
                    strokeWidth="1.5"
                  />
                  <circle cx="60" cy="34" r="5.5" fill={giftColors.primary} stroke={giftColors.secondaryLid} strokeWidth="1.5" />
                </motion.g>
              </svg>
            </motion.button>
          </div>

          <h1
            className={`mt-3 drop-shadow-[0_2px_10px_rgba(0,0,0,0.22)] ${
              isKm ? "text-2xl font-normal leading-[1.65] sm:text-[28px]" : "text-3xl font-semibold sm:text-4xl"
            }`}
            style={{ fontFamily: displayFont, color: theme.accent }}
          >
            {isKm ? "សួស្តីឆ្នាំថ្មី ២០២៧" : "Happy New Year 2027"}
          </h1>

          <div className="my-3.5 flex items-center justify-center gap-2">
            <span className="h-px w-10" style={{ background: theme.divider }} />
            <span className="size-1.5 rotate-45" style={{ backgroundColor: theme.accent }} />
            <span className="h-px w-10" style={{ background: theme.divider }} />
          </div>

          <p
            className="font-display text-2xl font-bold tracking-tight sm:text-[26px]"
            style={{ color: theme.text }}
          >
            {recipientName || (isKm ? "មនុស្សពិសេស" : "Special Someone")}
          </p>

          <p
            className={`mt-1.5 ${isKm ? "text-[14.5px]" : "text-sm"}`}
            style={{ fontFamily: bodyFont, color: theme.muted }}
          >
            {isKm
              ? `សារពិសេសពី ${senderName || "Likhit Digital"}`
              : `A special message from ${senderName || "Likhit Digital"}`}
          </p>

          <p
            className={`mx-auto mt-3 max-w-xs opacity-85 ${
              isKm ? "text-[13.5px] leading-[1.8]" : "text-xs leading-relaxed"
            }`}
            style={{ fontFamily: bodyFont, color: theme.muted }}
          >
            {isKm
              ? "មានកាដូ និងអនុស្សាវរីយ៍ដ៏ស្រស់ស្អាតកំពុងរង់ចាំអ្នក បើកមើលឥឡូវនេះ។"
              : "A warm surprise and beautiful memories are waiting inside for you."}
          </p>

          <motion.button
            type="button"
            onClick={handleClickOpen}
            whileHover={prefersReduced ? undefined : { scale: 1.04, y: -1 }}
            whileTap={prefersReduced ? undefined : { scale: 0.95 }}
            className="mt-7 inline-flex h-12 items-center justify-center gap-2 rounded-full px-8 text-sm font-bold shadow-[0_12px_30px_rgba(0,0,0,0.28)] transition hover:brightness-105"
            style={{
              backgroundColor: theme.accent,
              color: ctaTextColor,
              border: `1px solid ${theme.border}`,
            }}
          >
            <span aria-hidden="true">🎁</span>
            <span>{isKm ? "បើកកាតជូនពរ" : "Open Greeting"}</span>
          </motion.button>
        </motion.div>

        <p
          className="mt-6 text-[10px] font-semibold uppercase tracking-[0.24em] opacity-75"
          style={{ color: theme.muted }}
        >
          Likhit Digital
        </p>
      </div>
    </div>
  );
}

export default GreetingOpeningGate;
