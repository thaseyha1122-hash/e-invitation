import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Heart, Star } from "lucide-react";
import { getCategoryLabel, getNewYearTemplateById } from "../../config/newYear2027";

/**
 * Illustrated luxury gift box with silk ribbon & bow
 */
function GiftBoxSvg({ boxColor = "#991B1B", ribbonColor = "#D6B56D", lidColor = "#B91C1C", className = "" }) {
  return (
    <svg
      viewBox="0 0 80 86"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none drop-shadow-[0_8px_16px_rgba(0,0,0,0.28)] ${className}`}
    >
      <path d="M40 24C30 8 14 10 18 22C21 29 33 27 40 24Z" fill={ribbonColor} fillOpacity="0.95" />
      <path d="M40 24C50 8 66 10 62 22C59 29 47 27 40 24Z" fill={ribbonColor} fillOpacity="0.95" />
      <circle cx="40" cy="24" r="4.5" fill="#FFF3CE" />
      <rect x="12" y="36" width="56" height="44" rx="5" fill={boxColor} />
      <rect x="12" y="36" width="20" height="44" rx="5" fill="#FFFFFF" fillOpacity="0.08" />
      <rect x="7" y="25" width="66" height="14" rx="4" fill={lidColor} />
      <rect x="34" y="25" width="12" height="55" fill={ribbonColor} />
      <rect x="12" y="54" width="56" height="7" fill={ribbonColor} fillOpacity="0.72" />
      <rect x="37.5" y="25" width="3" height="55" fill="#FFFFFF" fillOpacity="0.28" />
    </svg>
  );
}

/**
 * Crisp geometric firework starburst accent
 */
function FireworkBurstSvg({ color = "#D6B56D", className = "" }) {
  const rays = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330];
  return (
    <svg viewBox="0 0 120 120" fill="none" aria-hidden="true" className={`pointer-events-none ${className}`}>
      {rays.map((deg) => (
        <g key={deg} transform={`rotate(${deg} 60 60)`}>
          <line x1="60" y1="22" x2="60" y2="46" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeOpacity="0.82" />
          <circle cx="60" cy="14" r="2.2" fill={color} fillOpacity="0.9" />
        </g>
      ))}
      <circle cx="60" cy="60" r="3" fill="#FFF9EF" fillOpacity="0.8" />
    </svg>
  );
}

function CardSparkle({ color, size = 14, className = "" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" style={{ width: size, height: size }} className={`pointer-events-none ${className}`}>
      <path d="M12 1L14.4 9.6L23 12L14.4 14.4L12 23L9.6 14.4L1 12L9.6 9.6L12 1Z" fill={color} />
    </svg>
  );
}

/**
 * Hybrid Artwork Layer:
 * Lazy-loaded AI-generated background image + CSS readability overlay.
 * Gracefully falls back to the template's CSS gradient if the image fails to load.
 */
function CardArtworkLayer({ template, customBackgroundUrl = "", imgFailed, onError }) {
  const activeBg = customBackgroundUrl || template.backgroundImage;
  return (
    <>
      {activeBg && !imgFailed && (
        <img
          src={activeBg}
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          onError={onError}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
        />
      )}
      {template.backgroundOverlay && !imgFailed && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{ background: template.backgroundOverlay }}
        />
      )}
    </>
  );
}

const SPARKLE_POSITIONS = [
  { pos: "left-[14%] top-[22%]", size: 12, delay: 0 },
  { pos: "right-[14%] top-[28%]", size: 10, delay: 0.8 },
  { pos: "left-[18%] bottom-[22%]", size: 11, delay: 1.4 },
  { pos: "right-[16%] bottom-[26%]", size: 13, delay: 0.4 },
  { pos: "left-[50%] top-[12%]", size: 9, delay: 1.9 },
];

const CONFETTI_POSITIONS = [
  { left: "10%", top: "24%", s: 6, r: 22 },
  { left: "22%", top: "14%", s: 5, r: -14 },
  { left: "78%", top: "16%", s: 6, r: 35 },
  { left: "89%", top: "30%", s: 5, r: -28 },
  { left: "12%", top: "64%", s: 5, r: 45 },
  { left: "86%", top: "62%", s: 6, r: -18 },
  { left: "28%", top: "84%", s: 4, r: 15 },
  { left: "72%", top: "82%", s: 5, r: -32 },
];

function CardDecorLayer({ template, compact = false, reduced = false }) {
  const { theme, animation = {} } = template;
  const confettiPalette = theme.confettiColors || ["#D6B56D", "#FFFFFF", "#DC2626"];
  const giftColors = animation.giftColors || {
    primary: "#991B1B",
    primaryLid: "#B91C1C",
    secondary: "#D6B56D",
    secondaryLid: "#E5C982",
    ribbon: theme.accent,
  };

  const sparkleLimit = compact ? Math.min(2, animation.sparkleCount || 0) : animation.sparkleCount || 0;
  const confettiLimit = compact ? Math.min(3, animation.confettiCount || 0) : animation.confettiCount || 0;

  return (
    <>
      {animation.ambientGlow && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 left-1/2 h-48 w-64 -translate-x-1/2 rounded-full blur-3xl"
          style={{ backgroundColor: theme.accentSoft }}
        />
      )}

      {animation.fireworks && (
        <>
          <motion.div
            aria-hidden="true"
            animate={reduced ? undefined : { scale: [0.85, 1.06, 0.85], opacity: [0.18, 0.52, 0.18] }}
            transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
            className={`pointer-events-none absolute ${compact ? "-right-6 -top-5 h-20 w-20" : "right-2 top-3 h-32 w-32 sm:right-6 sm:top-6 sm:h-40 sm:w-40"}`}
          >
            <FireworkBurstSvg color={theme.accent} className="h-full w-full" />
          </motion.div>
          {!compact && (
            <motion.div
              aria-hidden="true"
              animate={reduced ? undefined : { scale: [0.82, 1.05, 0.82], opacity: [0.14, 0.42, 0.14] }}
              transition={{ duration: 4.8, delay: 1.4, repeat: Infinity, ease: "easeInOut" }}
              className="pointer-events-none absolute left-3 top-14 h-24 w-24 sm:left-6 sm:h-32 sm:w-32"
            >
              <FireworkBurstSvg color={confettiPalette[1] || theme.accent} className="h-full w-full" />
            </motion.div>
          )}
        </>
      )}

      {animation.hearts && (
        <>
          <motion.div
            aria-hidden="true"
            animate={reduced ? undefined : { y: [0, -6, 0], opacity: [0.28, 0.58, 0.28] }}
            transition={{ duration: 3.8, repeat: Infinity, ease: "easeInOut" }}
            className={`pointer-events-none absolute ${compact ? "left-4 top-6" : "left-7 top-9 sm:left-12 sm:top-12"}`}
          >
            <Heart size={compact ? 12 : 18} style={{ color: theme.accent, fill: theme.accent }} />
          </motion.div>
          <motion.div
            aria-hidden="true"
            animate={reduced ? undefined : { y: [0, -5, 0], opacity: [0.22, 0.5, 0.22] }}
            transition={{ duration: 4.4, delay: 1.1, repeat: Infinity, ease: "easeInOut" }}
            className={`pointer-events-none absolute ${compact ? "right-5 top-10" : "right-8 top-14 sm:right-14 sm:top-16"}`}
          >
            <Heart size={compact ? 9 : 14} style={{ color: theme.accent, fill: theme.accent }} />
          </motion.div>
        </>
      )}

      {animation.sparkles &&
        SPARKLE_POSITIONS.slice(0, sparkleLimit).map((sp, idx) => (
          <motion.div
            key={`sp-${idx}`}
            aria-hidden="true"
            animate={reduced ? undefined : { opacity: [0.2, 0.95, 0.2], scale: [0.8, 1.15, 0.8] }}
            transition={{ duration: 2.8 + idx * 0.35, delay: sp.delay, repeat: Infinity, ease: "easeInOut" }}
            className={`pointer-events-none absolute ${sp.pos}`}
          >
            <CardSparkle color={idx % 2 === 0 ? theme.accent : "#FFFFFF"} size={compact ? Math.max(9, sp.size - 2) : sp.size + 4} />
          </motion.div>
        ))}

      {animation.confetti &&
        CONFETTI_POSITIONS.slice(0, confettiLimit).map((item, idx) => (
          <motion.span
            key={`cf-${idx}`}
            aria-hidden="true"
            className="pointer-events-none absolute rounded-[1px]"
            style={{
              left: item.left,
              top: item.top,
              width: compact ? item.s - 1 : item.s,
              height: (compact ? item.s - 1 : item.s) * 0.55,
              backgroundColor: confettiPalette[idx % confettiPalette.length],
              rotate: item.r,
              opacity: 0.62,
            }}
            animate={reduced ? undefined : { y: [0, -6, 0], rotate: [item.r, item.r + 18, item.r] }}
            transition={{ duration: 3.6 + idx * 0.4, repeat: Infinity, ease: "easeInOut" }}
          />
        ))}

      {animation.giftBoxes && !compact && (
        <>
          <motion.div
            aria-hidden="true"
            animate={reduced ? undefined : { y: [0, -5, 0], rotate: [-4, -1, -4] }}
            transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-none absolute bottom-3 left-3 h-14 w-14 sm:bottom-5 sm:left-6 sm:h-18 sm:w-18"
          >
            <GiftBoxSvg
              boxColor={giftColors.primary}
              lidColor={giftColors.primaryLid}
              ribbonColor={giftColors.ribbon}
              className="h-full w-full"
            />
          </motion.div>
          <motion.div
            aria-hidden="true"
            animate={reduced ? undefined : { y: [0, -6, 0], rotate: [5, 2, 5] }}
            transition={{ duration: 4.8, delay: 0.6, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-none absolute bottom-3 right-3 h-12 w-12 sm:bottom-5 sm:right-6 sm:h-16 sm:w-16"
          >
            <GiftBoxSvg
              boxColor={giftColors.secondary}
              lidColor={giftColors.secondaryLid}
              ribbonColor={giftColors.primary}
              className="h-full w-full"
            />
          </motion.div>
        </>
      )}
    </>
  );
}

function GreetingCardPreview({
  templateId,
  recipientName = "",
  senderName = "",
  message = "",
  language = "en",
  relationship = "everyone",
  photoUrl = "",
  customBackgroundUrl = "",
  mode = "studio", // "compact" | "studio" | "fullscreen"
}) {
  const prefersReduced = useReducedMotion();
  const [failedImageUrl, setFailedImageUrl] = useState(null);
  const template = getNewYearTemplateById(templateId);
  const { theme } = template;
  const isKm = language === "km";
  const resolvedBgUrl = customBackgroundUrl || template.backgroundImage;
  const imgFailed = Boolean(resolvedBgUrl && failedImageUrl === resolvedBgUrl);

  const displayRecipient =
    recipientName.trim() || (isKm ? "មនុស្សពិសេស" : "Someone Special");
  const displaySender = senderName.trim() || (isKm ? "មិត្តរបស់អ្នក" : "Your Friend");
  const displayMessage =
    message.trim() ||
    (isKm
      ? "សូមឱ្យឆ្នាំថ្មីនេះនាំមកនូវសុភមង្គល សុខភាពល្អ ជោគជ័យ និងអនុស្សាវរីយ៍ដ៏ស្រស់ស្អាតជារៀងរហូត!"
      : "May this New Year bring you happiness, good health, success, and countless beautiful moments. Wishing you a wonderful year ahead!");
  const relLabel = getCategoryLabel(relationship, language);
  const displayFont = isKm
    ? template.fonts?.khmerDisplay || "'Moul', 'Noto Serif Khmer', serif"
    : "'Cormorant Garamond', 'Playfair Display', Georgia, serif";
  const bodyFont = isKm
    ? template.fonts?.khmerBody || "'Battambang', 'Kantumruy Pro', sans-serif"
    : undefined;

  if (mode === "compact") {
    return (
      <div
        className={`relative flex aspect-[4/5] w-full flex-col items-center justify-center overflow-hidden rounded-lg bg-gradient-to-br p-3.5 text-center shadow-[0_8px_22px_rgba(16,16,20,0.14)] transition duration-500 sm:rounded-xl sm:p-4 ${theme.gradient}`}
        style={{
          color: theme.text,
          border: `1px solid ${theme.border}`,
        }}
      >
        <CardArtworkLayer
          template={template}
          customBackgroundUrl={customBackgroundUrl}
          imgFailed={imgFailed}
          onError={() => setFailedImageUrl(resolvedBgUrl)}
        />
        <CardDecorLayer template={template} compact reduced={prefersReduced} />

        {/* Subtle Inner Frame */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2 z-[5] rounded-md sm:inset-2.5 sm:rounded-lg"
          style={{ border: `1px solid ${theme.border}`, opacity: 0.42 }}
        />

        <div className="relative z-10 flex flex-col items-center justify-center space-y-1 px-1 py-4">
          <p
            className={`drop-shadow-[0_2px_8px_rgba(0,0,0,0.34)] ${
              isKm ? "leading-[1.65] font-normal tracking-normal" : "leading-snug italic"
            }`}
            style={{
              fontFamily: displayFont,
              color: theme.accent,
              fontSize: isKm ? "13.5px" : "17px",
            }}
          >
            {isKm ? "សួស្តីឆ្នាំថ្មី" : "Happy New Year"}
          </p>
          <p
            className="font-semibold leading-none tracking-[0.05em] drop-shadow-[0_2px_10px_rgba(0,0,0,0.25)]"
            style={{
              fontFamily: "'Cormorant Garamond', 'Playfair Display', Georgia, serif",
              fontSize: "clamp(2.45rem, 7vw, 3.45rem)",
              color: theme.text,
            }}
          >
            2027
          </p>
          <div className="mx-auto flex items-center justify-center gap-1.5 pt-1">
            <span className="h-px w-6 sm:w-8" style={{ background: theme.divider }} />
            <span className="size-1.5 rotate-45" style={{ backgroundColor: theme.accent }} />
            <span className="h-px w-6 sm:w-8" style={{ background: theme.divider }} />
          </div>
          <p
            className={`hidden pt-1 leading-relaxed sm:block ${isKm ? "text-[12.5px]" : "text-[11px]"}`}
            style={{ color: theme.muted }}
          >
            {isKm ? "ជូនពរសុភមង្គល និងសុខភាពល្អ" : "Joy, peace & bright beginnings"}
          </p>
        </div>

        <p
          className="absolute bottom-2.5 z-10 text-[8px] font-semibold uppercase tracking-[0.2em] opacity-70 sm:text-[9px]"
          style={{ color: theme.muted }}
        >
          Likhit Digital
        </p>
      </div>
    );
  }

  const isFullscreen = mode === "fullscreen";

  return (
    <motion.div
      initial={prefersReduced ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: "easeOut" }}
      className={`group relative flex w-full flex-col items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br text-center shadow-[0_24px_70px_rgba(0,0,0,0.28)] ${theme.gradient} ${
        isFullscreen
          ? "min-h-[540px] px-6 py-9 sm:min-h-[600px] sm:px-10 sm:py-11"
          : "min-h-[480px] px-6 py-9 sm:px-10 sm:py-10"
      }`}
      style={{
        color: theme.text,
        border: `1px solid ${theme.border}`,
      }}
    >
      <CardArtworkLayer
        template={template}
        customBackgroundUrl={customBackgroundUrl}
        imgFailed={imgFailed}
        onError={() => setFailedImageUrl(resolvedBgUrl)}
      />
      <CardDecorLayer template={template} compact={false} reduced={prefersReduced} />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-3 z-[5] rounded-xl sm:inset-5"
        style={{ border: `1px solid ${theme.border}`, opacity: 0.45 }}
      />

      <div className="relative z-10 mx-auto flex w-full max-w-lg flex-col items-center">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 font-bold backdrop-blur-[2px] ${
            isKm ? "text-[13px]" : "text-[10px] uppercase tracking-[0.18em]"
          }`}
          style={{ backgroundColor: theme.badgeBg, color: theme.badgeText }}
        >
          <Star size={11} className="fill-current" />
          {relLabel}
        </span>

        <p
          className={`mt-5 drop-shadow-[0_2px_10px_rgba(0,0,0,0.3)] ${
            isKm ? "leading-[1.7] font-normal" : "leading-tight italic"
          } ${isFullscreen ? "text-xl sm:text-3xl" : "text-lg sm:text-2xl"}`}
          style={{ fontFamily: displayFont, color: theme.accent }}
        >
          {isKm ? "សួស្តីឆ្នាំថ្មី" : "Happy New Year"}
        </p>

        <motion.h1
          initial={prefersReduced ? false : { opacity: 0, scale: 0.9, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          className={`font-semibold leading-none tracking-[0.06em] drop-shadow-[0_2px_12px_rgba(0,0,0,0.22)] ${
            isFullscreen ? "text-5xl sm:text-7xl" : "text-5xl sm:text-6xl"
          }`}
          style={{
            fontFamily: "'Cormorant Garamond', 'Playfair Display', Georgia, serif",
            color: theme.text,
          }}
        >
          2027
        </motion.h1>

        <div className="my-3.5 flex items-center justify-center gap-3 sm:my-4">
          <span className="h-px w-12" style={{ background: theme.divider }} />
          <span className="size-1.5 rotate-45" style={{ backgroundColor: theme.accent }} />
          <span className="h-px w-12" style={{ background: theme.divider }} />
        </div>

        {photoUrl && (
          <div
            className="mb-5 overflow-hidden rounded-full p-1.5"
            style={{
              border: `1px solid ${theme.border}`,
              backgroundColor: theme.accentSoft,
            }}
          >
            <img
              src={photoUrl}
              alt={displayRecipient}
              className={`rounded-full object-cover ${
                isFullscreen ? "h-40 w-40 sm:h-48 sm:w-48" : "h-28 w-28 sm:h-32 sm:w-32"
              }`}
            />
          </div>
        )}

        <p
          className={`font-semibold ${isKm ? "text-[13.5px]" : "text-[10px] uppercase tracking-[0.22em]"}`}
          style={{ color: theme.muted }}
        >
          {isKm ? "ជូនចំពោះ" : "To:"}
        </p>
        <p
          className={`mt-1 drop-shadow-[0_2px_8px_rgba(0,0,0,0.25)] ${
            isKm ? "leading-[1.65] font-normal" : "font-semibold"
          } ${isFullscreen ? "text-2xl sm:text-3xl" : "text-xl sm:text-2xl"}`}
          style={{ fontFamily: displayFont, color: theme.accent }}
        >
          {displayRecipient}
        </p>

        <p
          className={`mt-5 max-w-md whitespace-pre-line ${
            isFullscreen
              ? isKm
                ? "text-[17px] leading-[1.95] sm:text-[19px]"
                : "text-base leading-relaxed sm:text-lg"
              : isKm
                ? "text-[15.5px] leading-[1.9]"
                : "text-sm leading-relaxed"
          }`}
          style={{ color: theme.text, opacity: 0.96, fontFamily: bodyFont }}
        >
          &ldquo;{displayMessage}&rdquo;
        </p>

        <div className="my-4 flex items-center justify-center gap-2 sm:my-5">
          <span className="h-px w-10" style={{ background: theme.divider }} />
          <span className="size-1 rotate-45" style={{ backgroundColor: theme.accent }} />
          <span className="h-px w-10" style={{ background: theme.divider }} />
        </div>

        <p
          className={`font-semibold ${isKm ? "text-[13.5px]" : "text-[10px] uppercase tracking-[0.22em]"}`}
          style={{ color: theme.muted }}
        >
          {isKm ? "ដោយសេចក្តីស្រឡាញ់ពី" : "With love,"}
        </p>
        <p
          className={`mt-1 drop-shadow-[0_2px_8px_rgba(0,0,0,0.25)] ${
            isKm ? "text-lg leading-[1.65] font-normal sm:text-xl" : "text-xl font-semibold sm:text-2xl"
          }`}
          style={{ fontFamily: displayFont, color: theme.accent }}
        >
          {displaySender}
        </p>

        <p
          className="mt-6 text-[9px] font-semibold uppercase tracking-[0.22em] opacity-65"
          style={{ color: theme.muted }}
        >
          Likhit Digital · New Year 2027
        </p>
      </div>
    </motion.div>
  );
}

export default GreetingCardPreview;
